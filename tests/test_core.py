"""Run directly inside a Home Assistant Core 2025.1 environment."""
import asyncio
import shutil
import tempfile
from datetime import datetime
from pathlib import Path
from unittest.mock import patch
from zoneinfo import ZoneInfo
from aiohttp import ClientSession
from homeassistant import bootstrap, loader
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.util import dt as dt_util

HEAT = {"temperature":20,"hvac_modes":["heat","off"],"min_temp":5,"max_temp":30,"supported_features":1}


def thermostat(hass, config, target, platform, manufacturer, model, *, device=None, area=None, **attrs):
    """Publish a thermostat state with native Home Assistant registry records."""
    object_id = target.split(".", 1)[1]
    device = device or dr.async_get(hass).async_get_or_create(
        config_entry_id=config.entry_id, identifiers={(platform, object_id)},
        manufacturer=manufacturer, model=model,
    )
    registry = er.async_get(hass)
    record = registry.async_get_or_create("climate", platform, object_id,
        config_entry=config, device_id=device.id, suggested_object_id=object_id)
    assert record.entity_id == target
    if area:
        dr.async_get(hass).async_update_device(device.id, area_id=area)
    hass.states.async_set(target, "heat", {**HEAT, **attrs})
    return device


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
            "input_select":{"heizprofil":{"name":"Heizprofil","options":["Komfort","Eco","Nacht","Urlaub"]},"prioritaet":{"name":"Priorität","options":["Normal","Hoch"]}}}
    assert await bootstrap.async_from_config_dict(conf,hass)
    await hass.async_start()
    try:
        result=await hass.config_entries.flow.async_init("modern_schedule",context={"source":"user"})
        entry=(await hass.config_entries.flow.async_configure(result["flow_id"],{}))["result"]
        await hass.async_block_till_done()
        assert entry.state.value=="loaded"
        attrs=HEAT
        eid="climate.buero"
        primary_device=thermostat(hass, entry, eid, "homematicip_cloud", "eQ-3", "HmIP-WTH-2")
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
                assert list((await ws("modern_schedule/settings"))["targets"]) == [eid]
                await ws("config/device_registry/update",device_id=primary_device.id,area_id=area["area_id"])
                assert dr.async_get(hass).async_get(primary_device.id).area_id==area["area_id"]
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
                    assert hass.states.get(eid).attributes["temperature"] == temp, hass.states.get(eid)
                    assert hass.states.get("input_select.prioritaet").state == priority, hass.states.get("input_select.prioritaet")
                state(18,"Normal")
                day=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"][dt_util.now().weekday()]
                async def block(data):
                    await ws("schedule/update",name="Heizung Büro",schedule_id=helper,**{day:[{"from":"00:00","to":"24:00","data":data}]})
                    await hass.async_block_till_done()
                await block({});state(22,"Normal")
                # Changing a room priority must preserve a manual thermostat setpoint.
                await hass.services.async_call("climate", "set_temperature", {"entity_id": eid, "temperature": 20.5}, blocking=True)
                priority_only = {**p, "priority": "Hoch"}
                await ws("modern_schedule/configure", climate=eid, profile=priority_only, previous=p)
                state(20.5, "Hoch")
                await ws("modern_schedule/configure", climate=eid, profile=p, previous=priority_only)
                state(20.5, "Normal")
                await block({"ms_temperature":23.5,"ms_priority":"Hoch"});state(23.5,"Hoch")
                await block({"ms_profile":"comfort","ms_temperature":21.5,"ms_priority":"Normal"});state(21.5,"Normal")
                await block({"ms_profile":"comfort","ms_temperature":21.5,"ms_priority":"Hoch"});state(21.5,"Hoch")
                await block({"ms_profile":"night","ms_temperature":21.5,"ms_priority":"Hoch"});state(21.5,"Hoch")
                await block({"ms_profile":"night","ms_priority":"Hoch"});state(19,"Hoch")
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
                current = (await ws("modern_schedule/settings"))["presets"]
                await ws("modern_schedule/settings",previous=current,presets={**current,"custom":{"name":"Test neu","temperature":20.5},"other":{"name":"Zweites Profil","temperature":19.7}})
                state(20.5,"Normal")
                current = (await ws("modern_schedule/settings"))["presets"]
                assert current["custom"]["name"] == "Test neu"
                assert current["other"]["temperature"] == 19.7
                await ws("modern_schedule/settings",previous=current,presets={key: item for key, item in current.items() if key != "other"})
                assert "other" not in (await ws("modern_schedule/settings"))["presets"]

                created = await ws("input_select/create",name="Heizvorrang",options=["Standard", "Frostschutz"])
                priority_id = created["id"]
                await ws("input_select/update",input_select_id=priority_id,name="Heizvorrang",options=["Standard", "Frostschutz", "Gäste"])
                assert next(item["options"] for item in await ws("input_select/list") if item["id"] == priority_id) == ["Standard", "Frostschutz", "Gäste"]
                second="climate.lager"
                thermostat(hass, entry, second, "shelly", "Shelly", "BLU TRV", area=area["area_id"])
                assert set((await ws("modern_schedule/settings"))["targets"]) == {eid, second}
                other={"helper":helper,"comfort":21,"eco":16}
                await ws("modern_schedule/configure",climate=second,previous=None,profile=other)
                await block({"ms_temperature":24});state(24,"Normal")
                assert hass.states.get(second).attributes["temperature"]==24
                selector="input_select.heizprofil"
                original=(await ws("modern_schedule/settings"))["presets"]
                linked={**original,**{k:{**original[k],"selector":selector} for k in ("night","eco")}}
                for wrong in ("input_select.fehlt","input_select.prioritaet","binary_sensor.invalid",selector):
                    await ws("modern_schedule/settings",False,previous=original,presets={**original,"away":{**original["away"],"selector":wrong}})
                await ws("modern_schedule/settings",previous=original,presets=linked)
                assert await hass.config_entries.async_reload(entry.entry_id)
                assert (await ws("modern_schedule/settings"))["presets"]==linked
                await block({"ms_profile":"night"})
                assert hass.states.get(selector).state=="Nacht"
                await block({"ms_profile":"night","ms_temperature":21.5,"ms_priority":"Hoch"});state(21.5,"Hoch")
                assert hass.states.get(selector).state=="Nacht"
                await block({"ms_profile":"eco"})
                assert hass.states.get(selector).state=="Eco"
                await ws("modern_schedule/configure",False,climate=second,previous=other,profile={**other,"priority_entity":selector,"priority":"Eco"})
                conflict={**other,"holiday":"binary_sensor.test","holiday_profile":"night"}
                hass.states.async_set("binary_sensor.test","on")
                await ws("modern_schedule/configure",climate=second,previous=other,profile=conflict)
                assert hass.states.get(selector).state=="Eco"
                await ws("modern_schedule/configure",climate=second,previous=conflict,profile=other)
                await ws("modern_schedule/settings",previous=linked,presets=original)
                await block({"ms_profile":"night"})
                assert hass.states.get(selector).state=="Eco"
                await block({"ms_temperature":24})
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
                await block({"ms_profile":"comfort","ms_temperature":23.5,"ms_priority":"Hoch"});state(23.5,"Hoch")
                hass.states.async_set("binary_sensor.arbeitstag","off")
                await hass.async_block_till_done();state(19,"Hoch")
                hass.states.async_set("binary_sensor.arbeitstag","on")
                await hass.async_block_till_done();state(23.5,"Hoch")
                await ws("modern_schedule/configure",False,climate=eid,
                         profile={**inverted,"holiday_inverted":"false"},previous=inverted)

                async def holiday_plan(name, temperature):
                    result = await ws("schedule/create", name=name, **{day: [
                        {"from": "00:00", "to": "24:00", "data": {"ms_temperature": temperature, "ms_priority": "Hoch"}}
                    ]})
                    return result["id"]

                holiday = "binary_sensor.feiertag"
                office_plan = await holiday_plan("Feiertag Büro", 20.5)
                storage_plan = await holiday_plan("Feiertag Lager", 17.5)
                holiday_ids = (await ws("modern_schedule/settings"))["entities"]
                office_schedule = holiday_ids[office_plan]
                office = {**p, "holiday": holiday, "holiday_helper": office_plan}
                storage = {**other, "holiday": holiday, "holiday_helper": storage_plan}
                await ws("modern_schedule/configure", climate=eid, profile=office, previous=inverted)
                await ws("modern_schedule/configure", climate=second, profile=storage, previous=other)
                holiday_policy = {**policy, "triggers": [
                    {"trigger": "state", "entity_id": [holiday_ids[helper], holiday, office_schedule]},
                    policy["triggers"][1],
                ], "actions": [{"action": "modern_schedule.apply_room", "data": {
                    "climate": eid, "source": "{{ trigger.entity_id if trigger is defined and trigger.entity_id is defined else '' }}",
                }}]}
                async with session.post(url, headers=auth, json=holiday_policy) as result:
                    assert result.status == 200, await result.text()
                await hass.async_block_till_done()

                state(23.5, "Hoch")
                hass.states.async_set(holiday, "on")
                await hass.async_block_till_done()
                state(20.5, "Hoch")
                assert hass.states.get(second).attributes["temperature"] == 17.5

                # Changes to the regular schedule stay dormant during the holiday, including native triggers.
                hass.states.async_set(eid, "heat", {**attrs, "temperature": 22.5})
                await block({"ms_temperature": 24, "ms_priority": "Normal"})
                state(22.5, "Hoch")
                await ws("schedule/update", schedule_id=office_plan, name="Feiertag Büro neu", **{day: [
                    {"from": "00:00", "to": "24:00", "data": {"ms_temperature": 20, "ms_priority": "Hoch"}}
                ]})
                await hass.async_block_till_done()
                state(20, "Hoch")

                overrides = {**office, "holiday_profile": "night", "holiday_priority": "Normal",
                             "vacation": "input_boolean.urlaub", "vacation_profile": "away", "vacation_priority": "Hoch"}
                await ws("modern_schedule/configure", climate=eid, profile=overrides, previous=office)
                state(19, "Normal")
                hass.states.async_set("input_boolean.urlaub", "on")
                await hass.async_block_till_done();state(16, "Hoch")
                hass.states.async_set("input_boolean.urlaub", "off")
                await hass.async_block_till_done();state(19, "Normal")
                for missing in ("unavailable", "unknown", None):
                    if missing is None:
                        hass.states.async_remove(holiday)
                    else:
                        hass.states.async_set(holiday, missing)
                    await hass.async_block_till_done();state(24, "Normal")
                    assert hass.states.get(second).attributes["temperature"] == 24
                    hass.states.async_set(holiday, "on")
                    await hass.async_block_till_done();state(19, "Normal")

                inverted_plan = {**overrides, "holiday_inverted": True}
                await ws("modern_schedule/configure", climate=eid, profile=inverted_plan, previous=overrides)
                state(24, "Normal")
                hass.states.async_set(holiday, "off")
                await hass.async_block_till_done();state(19, "Normal")
                hass.states.async_set(holiday, "on")
                await hass.async_block_till_done();state(24, "Normal")
                await ws("modern_schedule/configure", climate=eid, profile=overrides, previous=inverted_plan)

                await ws("schedule/update", schedule_id=office_plan, name="Feiertag Büro neu", **{day: []})
                await hass.async_block_till_done();state(18, "Normal")
                await ws("schedule/update", schedule_id=office_plan, name="Feiertag Büro neu", **{day: [
                    {"from": "00:00", "to": "24:00", "data": {"ms_temperature": 20}}
                ]})
                await hass.async_block_till_done();state(19, "Normal")
                renamed = "schedule.feiertag_buero_neu"
                await ws("config/entity_registry/update", entity_id=office_schedule, new_entity_id=renamed)
                await hass.async_block_till_done();state(19, "Normal")
                assert (await ws("modern_schedule/settings"))["entities"][office_plan] == renamed
                await ws("schedule/delete", schedule_id=office_plan)
                await hass.async_block_till_done();state(24, "Normal")
                assert hass.states.get(second).attributes["temperature"] == 17.5
                assert (await ws("modern_schedule/profiles"))[eid]["holiday_helper"] == office_plan
                await ws("modern_schedule/configure", climate=eid, profile=overrides, previous=overrides)
                state(24, "Normal")
                assert await hass.config_entries.async_reload(entry.entry_id)
                await hass.async_block_till_done();state(24, "Normal")
                hass.states.async_set(holiday, "off")
                await hass.async_block_till_done();state(24, "Normal")
                assert hass.states.get(second).attributes["temperature"] == 24
                await ws("modern_schedule/configure", climate=second, profile=None, previous=storage)
                await ws("modern_schedule/configure", climate=eid, profile=p, previous=overrides)
                await ws("schedule/delete", schedule_id=storage_plan)

                # The Sunday blocks run at Wednesday's local clock times.
                from custom_components import modern_schedule
                from custom_components.modern_schedule import holiday as holiday_day

                zone = ZoneInfo("Europe/Berlin")
                clock = datetime(2026, 12, 16, 8, 55, tzinfo=zone)
                pending = {}

                def track_boundary(_hass, action, when):
                    pending[when] = action
                    return lambda: pending.pop(when, None)

                def sunday(temperature):
                    return [{"from": "09:00", "to": "11:00", "data": {"ms_temperature": temperature, "ms_priority": "Hoch"}}]

                week_plan = (await ws("schedule/create", name="Sonntagsblöcke", sunday=sunday(20.5)))["id"]
                mapped = {**p, "holiday": holiday, "holiday_helper": week_plan, "holiday_weekday": "sunday"}
                with patch.object(holiday_day, "now", lambda: clock), patch.object(modern_schedule, "async_track_point_in_utc_time", track_boundary):
                    await ws("modern_schedule/configure", climate=eid, profile=mapped, previous=p)
                    state(24, "Normal")
                    hass.states.async_set(holiday, "on")
                    await hass.async_block_till_done();state(18, "Normal")
                    projected = (await ws("modern_schedule/settings"))["holiday_days"][eid]
                    assert projected["weekday"] == "sunday" and projected["state"] == "off"
                    day_subscription = seq + 1
                    await ws("modern_schedule/subscribe_holiday_days")
                    snapshot = await asyncio.wait_for(sock.receive_json(), timeout=10)
                    assert snapshot["id"] == day_subscription and snapshot["event"][eid] == projected
                    clock = clock.replace(hour=9, minute=0)
                    pending.pop(clock)(clock)
                    await hass.async_block_till_done();state(20.5, "Hoch")
                    snapshot = await asyncio.wait_for(sock.receive_json(), timeout=10)
                    assert snapshot["id"] == day_subscription and snapshot["event"][eid]["state"] == "on"
                    await ws("unsubscribe_events", subscription=day_subscription)
                    await ws("schedule/update", schedule_id=week_plan, name="Sonntagsblöcke", sunday=sunday(21.5))
                    await hass.async_block_till_done();state(21.5, "Hoch")

                    regular = {**p, "helper": week_plan, "holiday": holiday, "holiday_weekday": "sunday"}
                    await ws("modern_schedule/configure", climate=eid, profile=regular, previous=mapped)
                    state(21.5, "Hoch")
                    clock = clock.replace(hour=11)
                    pending.pop(clock)(clock)
                    await hass.async_block_till_done();state(18, "Normal")
                    await ws("modern_schedule/configure", climate=eid, profile=mapped, previous=regular)
                    hass.states.async_set(holiday, "off")
                    await hass.async_block_till_done();state(24, "Normal")
                    assert not pending and not (await ws("modern_schedule/settings"))["holiday_days"]
                    await ws("modern_schedule/configure", False, climate=eid, profile={**mapped,"holiday_weekday":"weekend"}, previous=mapped)
                    await ws("modern_schedule/configure", climate=eid, profile=p, previous=mapped)
                await ws("schedule/delete", schedule_id=week_plan)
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

                main, radiators = "climate.haupt", ["climate.links", "climate.rechts", "climate.wand", "climate.aqara", "climate.danfoss"]
                virtual, underneath = "climate.virtuell", "climate.einzeln"
                legacy, legacy_members = "group.flur", ["climate.flur_a", "climate.flur_b"]
                hardware = [("zwave_js", "Eurotronic", "Spirit"), ("shelly", "Shelly", "TRV"),
                            ("homematicip_cloud", "eQ-3", "HmIP-WTH"), ("zha", "Aqara", "E1"),
                            ("zwave_js", "Danfoss", "LC-13")]
                for target, metadata in zip(radiators, hardware, strict=True):
                    device = thermostat(hass, entry, target, *metadata, area=area["area_id"])
                    if target == radiators[2]:
                        synonym = "climate.zweiter_wand_eintrag"
                        thermostat(hass, entry, synonym, *metadata, device=device, area=area["area_id"])
                for target in [*legacy_members, underneath, "climate.buero_zwei"]:
                    thermostat(hass, entry, target, "test_vendor", "Test Vendor", "Heating Model")
                hass.states.async_set(main, "heat", {**attrs, "entity_id": [*radiators[:2], synonym, *radiators[3:], radiators[0]]})
                thermostat(hass, entry, virtual, "versatile_thermostat", "Virtual", "Proxy",
                           vtherm_over_climate={"underlying_entities": [underneath]})
                thermostat(hass, entry, "climate.normaler_name", "template", "Looks Physical", "Model T")
                thermostat(hass, entry, "climate.hilfsskript", "script", "Looks Physical", "Model S")
                thermostat(hass, entry, "climate.helper", "modern_thermostat", "Looks Physical", "Model M")
                thermostat(hass, entry, "climate.roommind_eintrag_override", "roommind", "RoomMind", "Override",
                           entity_type="group", entity_id=[underneath])
                # The registry, rather than a name suffix, supplies the evidence of a physical device.
                hass.states.async_set("climate.shelly_trv_bad", "heat", attrs)
                hass.states.async_set(legacy, "heat", {"entity_id": legacy_members})
                hass.states.async_set("group.overlap","on",{"entity_id":[radiators[0],"climate.buero_zwei"]})
                hass.states.async_set("group.mixed","on",{"entity_id":[underneath,"input_select.prioritaet"]})
                hass.states.async_set("group.cycle","on",{"entity_id":["group.cycle", virtual]})
                targets=(await ws("modern_schedule/settings"))["targets"]
                assert set(targets)=={eid,main,underneath,legacy,"climate.lager","climate.buero_zwei"},targets
                assert list(targets)[:2] == [main, legacy]
                assert targets[main]=={"members":sorted([*radiators, synonym]),"controls":[main],"group":True}
                assert targets[underneath]=={"members":[],"controls":[underneath],"group":False}
                assert targets[legacy]=={"members":legacy_members,"controls":legacy_members,"group":True}
                native_group = "climate.homematic_gruppe"
                thermostat(hass, entry, native_group, "homematicip_cloud", "eQ-3", "HmIP-Heating-Group")
                await hass.async_block_till_done()
                targets = (await ws("modern_schedule/settings"))["targets"]
                assert list(targets)[:3] == [main, legacy, native_group]
                assert targets[native_group] == {"members": [], "controls": [native_group], "group": True}

                watch_id=seq+1
                await ws("modern_schedule/subscribe_targets")
                notice=await sock.receive_json()
                assert notice["id"]==watch_id and notice["event"]==targets
                registry = er.async_get(hass)
                registry.async_update_entity(second, hidden_by=er.RegistryEntryHider.USER)
                notice=await asyncio.wait_for(sock.receive_json(), timeout=10)
                assert notice["id"]==watch_id and second not in notice["event"]
                registry.async_update_entity(second, hidden_by=None)
                notice=await asyncio.wait_for(sock.receive_json(), timeout=10)
                assert notice["id"]==watch_id and notice["event"]==targets
                await ws("unsubscribe_events",subscription=watch_id)

                # A future RoomMind group must expose explicit group metadata and real member devices.
                roommind_group = "climate.roommind_heizkreis_climate"
                thermostat(hass, entry, roommind_group, "roommind", "RoomMind", "Group",
                           entity_type="group", entity_id=[underneath, "climate.buero_zwei"])
                await hass.async_block_till_done()
                detected = (await ws("modern_schedule/settings"))["targets"]
                assert detected[roommind_group] == {"members": ["climate.buero_zwei", underneath],
                                                    "controls": [roommind_group], "group": True}
                assert underneath not in detected and "climate.buero_zwei" not in detected
                hass.states.async_remove(roommind_group)

                # A profile saved by an earlier release remains functional and editable after reload.
                await ws("modern_schedule/configure",climate=virtual,profile=other,previous=None)
                assert await hass.config_entries.async_reload(entry.entry_id)
                assert (await ws("modern_schedule/profiles"))[virtual] == other
                assert virtual not in (await ws("modern_schedule/settings"))["targets"]
                await block({"ms_temperature":24.5})
                assert hass.states.get(virtual).attributes["temperature"] == 24.5
                await ws("modern_schedule/configure",climate=virtual,profile=None,previous=other)

                group_helper=(await ws("schedule/create",name="Gruppenplan"))["id"]
                group_profile={"helper":group_helper,"comfort":22.5,"eco":18.5}
                await ws("modern_schedule/configure",climate=radiators[0],profile=other,previous=None)
                assert hass.states.get(radiators[0]).attributes["temperature"]==24.5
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
        print("PASS: helpers, profiles, priorities, overrides, automations, reload; native registries, 2/5-device groups, duplicate device aliases, virtual filtering and subscription updates")
    finally:
        await hass.async_stop()

if __name__=="__main__":
    with tempfile.TemporaryDirectory() as folder:
        asyncio.run(run(Path(folder)))
