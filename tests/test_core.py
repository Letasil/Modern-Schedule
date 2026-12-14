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
    (folder/"configuration.yaml").write_text("automation: !include automations.yaml\n")
    (folder/"automations.yaml").write_text("[]\n")
    hass = HomeAssistant(str(folder))
    loader.async_setup(hass)
    port = 18484
    conf = {"homeassistant":{"latitude":52,"longitude":13,"elevation":30,"time_zone":"Europe/Berlin","unit_system":"metric","country":"DE"},
            "http":{"server_host":"127.0.0.1","server_port":port},"frontend":{},"automation":[],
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
        calls = []
        async def change(call):
            entity_id = call.data["entity_id"]
            calls.append(entity_id)
            current = hass.states.get(entity_id)
            hass.states.async_set(entity_id,"heat",{**current.attributes,"temperature":call.data["temperature"]})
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
                    while r.get("type") == "event":
                        r=await sock.receive_json()
                    assert r["success"] is ok,r
                    return r.get("result")
                category=await ws("config/category_registry/create",scope="automation",name="Heizung")
                assert category in await ws("config/category_registry/list",scope="automation")
                area=await ws("config/area_registry/create",name="Büro")
                auth={"Authorization":"Bearer "+hass.auth.async_create_access_token(refresh)}
                url=f"http://127.0.0.1:{port}/api/config/automation/config/modern_schedule_buero"
                policy={"alias":"Modern-Schedule · Büro · climate.buero","mode":"restart",
                    "variables":{"ms_owner":eid,"ms_schema":1},
                    "triggers":[{"trigger":"state","entity_id":["schedule.heizung_buero"]},{"trigger":"homeassistant","event":"start"}],
                    "conditions":[],"actions":[{"action":"modern_schedule.apply_room","data":{"climate":eid}}]}
                for _ in range(2):
                    async with session.post(url,headers=auth,json=policy) as result:
                        assert result.status==200,await result.text()
                    await hass.async_block_till_done()
                    found=[x for x in await ws("config/entity_registry/list") if x["unique_id"]=="modern_schedule_buero"]
                    assert len(found)==1,found
                    await ws("config/entity_registry/update",entity_id=found[0]["entity_id"],area_id=area["area_id"],categories={"automation":category["category_id"]})
                    check=await ws("config/entity_registry/get",entity_id=found[0]["entity_id"])
                    assert check["area_id"]==area["area_id"] and check["categories"]["automation"]==category["category_id"]
                    policy["alias"]="Modern-Schedule · Büro neu"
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
                settings=await ws("modern_schedule/settings")
                assert settings["entities"][helper].startswith("schedule.")
                assert "night" in settings["presets"]
                await ws("modern_schedule/settings",previous=settings["presets"],presets={**settings["presets"],"custom":{"name":"Test","temperature":20}})
                await block({"ms_profile":"custom"});state(20,"Normal")
                second="climate.lager"
                hass.states.async_set(second,"heat",attrs)
                other={"helper":helper,"comfort":21,"eco":16}
                await ws("modern_schedule/configure",climate=second,previous=None,profile=other)
                await block({"ms_temperature":24});state(24,"Normal")
                assert hass.states.get(second).attributes["temperature"]==24
                extended={**p,"holiday":"binary_sensor.feiertag","holiday_profile":"night","vacation":"input_boolean.urlaub","vacation_profile":"away","vacation_priority":"Hoch"}
                await ws("modern_schedule/configure",climate=eid,profile=extended,previous=p)
                for sensor,value,temp,priority in [
                    ("binary_sensor.feiertag","on",19,"Normal"),("input_boolean.urlaub","on",16,"Hoch"),
                    ("input_boolean.urlaub","off",19,"Normal"),("binary_sensor.feiertag","off",24,"Normal")]:
                    hass.states.async_set(sensor,value)
                    await hass.async_block_till_done();state(temp,priority)
                inverted={**extended,"holiday":"binary_sensor.arbeitstag","holiday_inverted":True}
                hass.states.async_set("binary_sensor.arbeitstag","on")
                await ws("modern_schedule/configure",climate=eid,profile=inverted,previous=extended)
                state(24,"Normal")
                for sensor,value,temp,priority in [
                    ("binary_sensor.arbeitstag","off",19,"Normal"),
                    ("input_boolean.urlaub","on",16,"Hoch"),
                    ("input_boolean.urlaub","off",19,"Normal"),
                    ("binary_sensor.arbeitstag","unavailable",24,"Normal"),
                    ("binary_sensor.arbeitstag","unknown",24,"Normal"),
                    ("binary_sensor.arbeitstag","on",24,"Normal")]:
                    hass.states.async_set(sensor,value)
                    await hass.async_block_till_done();state(temp,priority)
                assert (await ws("modern_schedule/profiles"))[eid]["holiday_inverted"] is True
                await ws("modern_schedule/configure",False,climate=eid,
                         profile={**inverted,"holiday_inverted":"false"},previous=inverted)
                await ws("modern_schedule/configure",climate=second,profile=None,previous=other)
                await ws("modern_schedule/configure",climate=eid,profile=p,previous=inverted)
                assert await hass.config_entries.async_reload(entry.entry_id)
                assert (await ws("modern_schedule/profiles"))[eid]==p
                await ws("schedule/update",name="Heizung Büro",schedule_id=helper,**{day:[]})
                await hass.async_block_till_done();state(18,"Normal")
                await ws("modern_schedule/configure",climate=eid,profile=None,previous=p)
                assert not await ws("modern_schedule/profiles")
                assert len(await ws("schedule/list"))==1
                clone=(await ws("schedule/create",name="Kopie",monday=[{"from":"04:00","to":"08:00"}]))["id"]
                await ws("schedule/update",schedule_id=clone,name="Kopie 2",monday=[{"from":"05:00","to":"08:00"}])
                await ws("schedule/delete",schedule_id=clone)
                assert len(await ws("schedule/list"))==1
                await block({"ms_temperature":25});state(18,"Normal")

                main, radiators = "climate.haupt", ["climate.links", "climate.rechts"]
                virtual, underneath = "climate.virtuell", "climate.einzeln"
                legacy, legacy_members = "group.flur", ["climate.flur_a", "climate.flur_b"]
                for target in radiators + legacy_members + [underneath, "climate.buero_zwei"]:
                    hass.states.async_set(target, "heat", attrs)
                hass.states.async_set(main, "heat", {**attrs, "entity_id": [*radiators, radiators[0]]})
                hass.states.async_set(virtual, "heat", {**attrs, "vtherm_over_climate": {"underlying_entities": [underneath]}})
                hass.states.async_set(legacy, "heat", {"entity_id": legacy_members})
                hass.states.async_set("group.overlap","on",{"entity_id":[radiators[0],"climate.buero_zwei"]})
                hass.states.async_set("group.mixed","on",{"entity_id":[underneath,"input_select.prioritaet"]})
                hass.states.async_set("group.cycle","on",{"entity_id":["group.cycle", virtual]})
                targets=(await ws("modern_schedule/settings"))["targets"]
                assert set(targets)=={eid,main,virtual,legacy,"climate.lager","climate.buero_zwei"},targets
                assert targets[main]=={"members":radiators,"controls":[main],"group":True}
                assert targets[virtual]=={"members":[underneath],"controls":[virtual],"group":False}
                assert targets[legacy]=={"members":legacy_members,"controls":legacy_members,"group":True}

                watch_id=seq+1
                await ws("modern_schedule/subscribe_targets")
                notice=await sock.receive_json()
                assert notice["id"]==watch_id and notice["event"]==targets
                await ws("unsubscribe_events",subscription=watch_id)

                group_helper=(await ws("schedule/create",name="Gruppenplan"))["id"]
                group_profile={"helper":group_helper,"comfort":22.5,"eco":18.5}
                await ws("modern_schedule/configure",climate=radiators[0],profile=other,previous=None)
                assert hass.states.get(radiators[0]).attributes["temperature"]==25
                await ws("modern_schedule/configure",climate=main,profile=group_profile,previous=None)
                await ws("modern_schedule/configure",climate=legacy,profile=group_profile,previous=None)
                legacy_policy = {"alias":"Modern-Schedule · Flur","mode":"restart",
                    "variables":{"ms_owner":legacy,"ms_schema":1},
                    "triggers":[{"trigger":"state","entity_id":[(await ws("modern_schedule/settings"))["entities"][group_helper]]},
                                {"trigger":"homeassistant","event":"start"}],
                    "conditions":[],"actions":[{"action":"modern_schedule.apply_room","data":{"climate":legacy}}]}
                async with session.post(url.rsplit("/", 1)[0]+"/modern_schedule_group.flur",headers=auth,json=legacy_policy) as result:
                    assert result.status==200,await result.text()
                await hass.async_block_till_done()
                assert any(x["unique_id"]=="modern_schedule_group.flur" for x in await ws("config/entity_registry/list"))
                assert (await ws("modern_schedule/profiles"))[radiators[0]]==other
                assert all(hass.states.get(x).attributes["temperature"]==18.5 for x in [main,*legacy_members])
                calls.clear()
                await block({"ms_temperature":24.5})
                assert radiators[0] not in calls
                await ws("schedule/update",name="Gruppenplan",schedule_id=group_helper,
                         **{day:[{"from":"00:00","to":"24:00","data":{"ms_temperature":21.5}}]})
                await hass.async_block_till_done()
                assert set(calls)=={main,*legacy_members},calls
                assert all(hass.states.get(x).attributes["temperature"]==21.5 for x in [main,*legacy_members])
                await ws("modern_schedule/configure",climate=main,profile=None,previous=group_profile)
                await block({"ms_temperature":20.5})
                assert hass.states.get(radiators[0]).attributes["temperature"]==20.5
                assert (await ws("modern_schedule/profiles"))[legacy]==group_profile
        print("PASS: native helper, WebSocket CRUD, active block, Eco, comfort, priority, validation, reload, deactivation")
    finally:
        await hass.async_stop()

if __name__=="__main__":
    with tempfile.TemporaryDirectory() as folder:
        asyncio.run(run(Path(folder)))
