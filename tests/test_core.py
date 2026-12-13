"""Run directly inside a Home Assistant Core 2025.1 environment."""
import asyncio
import shutil
import tempfile
from pathlib import Path
from aiohttp import ClientSession
from homeassistant import bootstrap, loader
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

async def run(folder):
    root = Path(__file__).resolve().parents[1]
    shutil.copytree(root / "custom_components", folder / "custom_components")
    hass = HomeAssistant(str(folder))
    loader.async_setup(hass)
    port = 18484
    conf = {"homeassistant":{"latitude":52,"longitude":13,"elevation":30,"time_zone":"Europe/Berlin","unit_system":"metric","country":"DE"},
            "http":{"server_host":"127.0.0.1","server_port":port},"frontend":{},
            "input_select":{"prioritaet":{"name":"Priorität","options":["Normal","Hoch"]}}}
    assert await bootstrap.async_from_config_dict(conf,hass)
    await hass.async_start()
    try:
        result=await hass.config_entries.flow.async_init("modern_schedule",context={"source":"user"})
        entry=(await hass.config_entries.flow.async_configure(result["flow_id"],{}))["result"]
        await hass.async_block_till_done()
        assert entry.state.value=="loaded"
        attrs={"temperature":20,"hvac_modes":["heat","off"],"min_temp":5,"max_temp":30,"supported_features":1}
        eid="climate.buero"
        hass.states.async_set(eid,"heat",attrs)
        async def change(call):
            hass.states.async_set(eid,"heat",{**attrs,"temperature":call.data["temperature"]})
        hass.services.async_register("climate","set_temperature",change)
        user=await hass.auth.async_create_user("Local Test", group_ids=["system-admin"])
        refresh=await hass.auth.async_create_refresh_token(user,client_id="http://localhost/")
        async with ClientSession() as session:
            for file in ("panel.js","week.js","style.css"):
                async with session.get(f"http://127.0.0.1:{port}/modern_schedule_assets/{file}") as res:
                    assert res.status==200 and len(await res.read())>200
            async with session.ws_connect(f"http://127.0.0.1:{port}/api/websocket") as sock:
                await sock.receive_json()
                await sock.send_json({"type":"auth","access_token":hass.auth.async_create_access_token(refresh)})
                assert (await sock.receive_json())["type"]=="auth_ok"
                seq=0
                async def ws(command,ok=True,**args):
                    nonlocal seq
                    seq+=1
                    await sock.send_json({"type":command,"id":seq,**args})
                    r=await sock.receive_json()
                    assert r["success"] is ok,r
                    return r.get("result")
                helper=(await ws("schedule/create",name="Heizung Büro"))["id"]
                assert any(h["id"]==helper for h in await ws("schedule/list"))
                p={"helper":helper,"comfort":22,"eco":18,"priority_entity":"input_select.prioritaet","priority":"Normal"}
                await ws("modern_schedule/configure",climate=eid,profile=p,previous=None)
                def state(temp,priority):
                    assert hass.states.get(eid).attributes["temperature"]==temp
                    assert hass.states.get("input_select.prioritaet").state==priority
                state(18,"Normal")
                day=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"][dt_util.now().weekday()]
                async def block(data):
                    await ws("schedule/update",name="Heizung Büro",schedule_id=helper,**{day:[{"from":"00:00","to":"24:00","data":data}]})
                    await hass.async_block_till_done()
                await block({});state(22,"Normal")
                await block({"ms_temperature":23.5,"ms_priority":"Hoch"});state(23.5,"Hoch")
                await block({});state(22,"Normal")
                await ws("modern_schedule/configure",False,climate=eid,profile=p,previous=None)
                await ws("modern_schedule/configure",False,climate=eid,profile={**p,"priority":"Ungültig"},previous=p)
                await ws("modern_schedule/configure",False,climate=eid,profile={**p,"eco":100},previous=p)
                await ws("schedule/update",False,name="Heizung Büro",schedule_id=helper,**{day:[{"from":"01:00","to":"07:00"},{"from":"06:00","to":"08:00"}]})
                assert await hass.config_entries.async_reload(entry.entry_id)
                assert (await ws("modern_schedule/profiles"))[eid]==p
                await ws("schedule/update",name="Heizung Büro",schedule_id=helper,**{day:[]})
                await hass.async_block_till_done();state(18,"Normal")
                await ws("modern_schedule/configure",climate=eid,profile=None,previous=p)
                assert not await ws("modern_schedule/profiles")
                assert len(await ws("schedule/list"))==1
                await block({"ms_temperature":25});state(18,"Normal")
        print("PASS: native helper, WebSocket CRUD, active block, Eco, comfort, priority, validation, reload, deactivation")
    finally:
        await hass.async_stop()

if __name__=="__main__":
    with tempfile.TemporaryDirectory() as folder:
        asyncio.run(run(Path(folder)))
