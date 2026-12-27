"""Run directly inside a Home Assistant Core 2025.1 environment."""
import asyncio
import os
import shutil
import tempfile
from pathlib import Path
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
    port = int(os.environ.get("MS_TEST_PORT", "18485"))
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
                room=area["area_id"]
                p={"helper":helper}
                await ws("modern_schedule/configure",climate=eid,profile=p,previous=None)
                def state(temp):
                    assert hass.states.get(eid).attributes["temperature"] == temp, hass.states.get(eid)
                    assert hass.states.get("input_select.prioritaet").state == "Normal"
                    assert hass.states.get("input_select.heizprofil").state == "Komfort"
                state(18)
                day=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"][dt_util.now().weekday()]
                async def block(data):
                    await ws("schedule/update",name="Heizung Büro",schedule_id=helper,**{day:[{"from":"00:00","to":"24:00","data":data}]})
                    await hass.async_block_till_done()
                await block({});state(22)
                await block({"ms_temperature":23.5,"ms_priority":"Hoch"});state(23.5)
                await block({"ms_profile":"comfort","ms_temperature":21.5,"ms_priority":"Normal"});state(21.5)
                await block({"ms_profile":"comfort","ms_temperature":21.5,"ms_priority":"Hoch"});state(21.5)
                await block({"ms_profile":"night","ms_temperature":21.5,"ms_priority":"Hoch"});state(21.5)
                await block({"ms_profile":"night","ms_priority":"Hoch"});state(19)
                await block({});state(22)
                await ws("modern_schedule/configure",False,climate=eid,profile=p,previous=None)
                await ws("modern_schedule/configure",False,climate=eid,profile={**p,"priority":"Ungültig"},previous=p)
                await ws("modern_schedule/configure",False,climate=eid,profile={**p,"eco":100},previous=p)
                await ws("schedule/update",False,name="Heizung Büro",schedule_id=helper,**{day:[{"from":"01:00","to":"07:00"},{"from":"06:00","to":"08:00"}]})
                settings=await ws("modern_schedule/settings")
                assert settings["entities"][helper].startswith("schedule.")
                assert "night" in settings["room_presets"][room]
                await ws("modern_schedule/settings",room=room,previous=settings["room_presets"][room],presets={**settings["room_presets"][room],"custom":{"name":"Test","temperature":20}})
                await block({"ms_profile":"custom"});state(20)
                current = (await ws("modern_schedule/settings"))["room_presets"][room]
                await ws("modern_schedule/settings",room=room,previous=current,presets={**current,"custom":{"name":"Test neu","temperature":20.5},"other":{"name":"Zweites Profil","temperature":19.7}})
                await hass.async_block_till_done()
                state(20.5)
                current = (await ws("modern_schedule/settings"))["room_presets"][room]
                assert current["custom"]["name"] == "Test neu"
                assert current["other"]["temperature"] == 19.7
                await ws("modern_schedule/settings",room=room,previous=current,presets={key: item for key, item in current.items() if key != "other"})
                assert "other" not in (await ws("modern_schedule/settings"))["room_presets"][room]

                second="climate.lager"
                room2=(await ws("config/area_registry/create",name="Lager"))["area_id"]
                await block({"ms_profile":"night"})
                thermostat(hass, entry, second, "shelly", "Shelly", "BLU TRV", area=room2)
                assert set((await ws("modern_schedule/settings"))["targets"]) == {eid, second}
                other={"helper":helper}
                await ws("modern_schedule/configure",climate=second,previous=None,profile=other)
                await block({"ms_temperature":24});state(24)
                assert hass.states.get(second).attributes["temperature"]==24
                selector="input_select.heizprofil"
                original=(await ws("modern_schedule/settings"))["room_presets"][room]
                linked={**original,**{k:{**original[k],"selector":selector} for k in ("night","eco")}}
                for wrong in ("input_select.fehlt","input_select.prioritaet","binary_sensor.invalid",selector):
                    await ws("modern_schedule/settings",False,room=room,previous=original,presets={**original,"away":{**original["away"],"selector":wrong}})
                await ws("modern_schedule/settings",False,room=room,previous=original,presets=linked)
                legacy = {**p, "priority_entity": "input_select.prioritaet", "priority": "Hoch",
                          "holiday_priority": "Hoch", "vacation_priority": "Hoch"}
                linked["officeOnly"] = {"name":"Normal Büro", "temperature":20}
                old = {"profiles": {eid: {**legacy, "comfort":22, "eco":18, "holiday_inverted":True,
                                           "holiday_weekday":"sunday", "holiday_profile":"night"},
                                    second: {**other, "comfort":21, "eco":16}}, "presets": linked}
                hass.config_entries.async_update_entry(entry, options=old)
                assert await hass.config_entries.async_reload(entry.entry_id)
                from homeassistant.helpers.storage import Store
                backup = Store(hass, 1, "modern_schedule.pre_room." + entry.entry_id)
                assert await backup.async_load() == old
                assert "presets" not in entry.options
                assert "legacy:24" in entry.options["room_presets"][room2]
                books = (await ws("modern_schedule/settings"))["room_presets"]
                assert books[room] == {**original, "officeOnly":linked["officeOnly"]}
                assert "officeOnly" not in books[room2]
                assert await ws("modern_schedule/profiles") == {eid:p, second:other}
                for key, value in ((room, 22.5), (room2, 19.0)):
                    items = books[key]
                    await ws("modern_schedule/settings", room=key, previous=items,
                             presets={**items, "comfort":{"name":"Komfort","temperature":value}})
                await block({"ms_profile":"comfort"})
                state(22.5)
                assert hass.states.get(second).attributes["temperature"] == 19
                await block({"ms_room_"+room:"comfort", "ms_room_"+room2:"night"})
                state(22.5)
                assert hass.states.get(second).attributes["temperature"] == 19
                items = (await ws("modern_schedule/settings"))["room_presets"][room2]
                await ws("modern_schedule/settings",False,room=room2,previous=items,
                         presets={k:v for k,v in items.items() if k != "night"})
                await ws("modern_schedule/settings",False,room=room,previous=original,presets=original)
                assert await hass.config_entries.async_reload(entry.entry_id)
                await hass.async_block_till_done()
                state(22.5)
                assert (await ws("modern_schedule/settings"))["room_presets"][room2] == items
                await block({})
                state(22.5)
                assert hass.states.get(second).attributes["temperature"] == 21
                # Reproduce an existing 3.0.2 installation, including the previous
                # generated device labels and unmodified copies of global profiles.
                from copy import deepcopy
                old_rooms = deepcopy(dict(entry.options))
                old_rooms.pop("archived_imports")
                for book in old_rooms["room_presets"].values():
                    book["officeOnly"] = {"name":"Normal Büro", "temperature":20}
                    book["storage"] = {"name":"Normal Lager", "temperature":20.5}
                    book["common"] = {"name":"Normal", "temperature":22.5}
                    book["referenced"] = {"name":"Spezial", "temperature":20}
                local = old_rooms["room_presets"][room2]
                local["local"] = {"name":"Mein Büro", "temperature":21}
                for role, name in (("comfort","Komfort"), ("eco","Eco")):
                    key = f"default:{role}:{22.5 if role == 'comfort' else 18.0}"
                    local.pop(old_rooms["defaults"][second][role])
                    old_rooms["defaults"][second][role] = key
                    local[key] = {"name":name+" · "+second, "temperature":22.5 if role=="comfort" else 18}
                local["eco"]["temperature"] = 20
                await block({"ms_room_"+room:"referenced", "ms_room_"+room2:"common"})
                hass.config_entries.async_update_entry(entry, options=old_rooms)
                assert await hass.config_entries.async_reload(entry.entry_id)
                assert await Store(hass, 1, "modern_schedule.pre_cleanup."+entry.entry_id).async_load() == old_rooms
                cleaned = (await ws("modern_schedule/settings"))["room_presets"]
                assert "storage" not in cleaned[room] and "officeOnly" not in cleaned[room2]
                assert "referenced" in cleaned[room] and "referenced" not in cleaned[room2]
                assert {"storage", "common", "local"} <= cleaned[room2].keys()
                assert all("climate." not in item["name"] for item in cleaned[room2].values())
                assert entry.options["archived_imports"][room2]["officeOnly"]["temperature"] == 20
                assert await hass.config_entries.async_reload(entry.entry_id)
                assert (await ws("modern_schedule/settings"))["room_presets"] == cleaned
                current = cleaned[room2]
                # Vacation bindings cannot be discarded by resetting an implicit default.
                vac_key = old_rooms["defaults"][second]["eco"]
                vac = {**other, "vacation":"input_boolean.urlaub", "vacation_profile":vac_key}
                await ws("modern_schedule/configure",climate=second,previous=other,profile=vac)
                await ws("modern_schedule/settings",False,room=room2,previous=current,reset_default=vac_key,
                         presets={k:v for k,v in current.items() if k != vac_key})
                await ws("modern_schedule/configure",climate=second,previous=vac,profile=other)
                for role in ("comfort", "eco"):
                    key = old_rooms["defaults"][second][role]
                    remaining = {k:v for k,v in current.items() if k != key}
                    params = dict(room=room2,previous=current,presets=remaining)
                    await ws("modern_schedule/settings",False,**params)
                    await block({"ms_room_"+room2:key})
                    await ws("modern_schedule/settings",False,reset_default=key,**params)
                    if role == "comfort":
                        await block({})
                    else:
                        await ws("schedule/update",name="Heizung Büro",schedule_id=helper,**{day:[]})
                        await hass.async_block_till_done()
                    assert hass.states.get(second).attributes["temperature"] == current[key]["temperature"]
                    result = await ws("modern_schedule/settings",reset_default=key,**params)
                    await hass.async_block_till_done()
                    assert hass.states.get(second).attributes["temperature"] == remaining[role]["temperature"]
                    assert result["defaults"][second][role] == role
                    assert result["room_presets"][room] == cleaned[room]
                    assert result["room_presets"][room2] == remaining
                    current = remaining
                assert await hass.config_entries.async_reload(entry.entry_id)
                assert (await ws("modern_schedule/settings"))["room_presets"][room2] == current
                print("PASS: 3.0.2 cleanup, scoped imports, backup, explicit references and confirmed default removal")
                await block({"ms_profile":"night","ms_priority":"Hoch"})
                state(19)
                await ws("modern_schedule/configure",False,climate=second,previous=other,profile={**other,"priority_entity":selector,"priority":"Eco"})
                await block({"ms_temperature":24})
                for field, value in (("holiday_inverted",True), ("holiday_weekday","sunday"), ("holiday_profile","night")):
                    await ws("modern_schedule/configure",False,climate=eid,profile={**p,field:value},previous=p)
                await block({"ms_temperature":23.5})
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
                await ws("modern_schedule/configure", climate=eid, profile=office, previous=p)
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

                state(23.5)
                hass.states.async_set(holiday, "on")
                await hass.async_block_till_done()
                state(20.5)
                assert hass.states.get(second).attributes["temperature"] == 17.5

                # Changes to the regular schedule stay dormant during the holiday, including native triggers.
                hass.states.async_set(eid, "heat", {**attrs, "temperature": 22.5})
                await block({"ms_temperature": 24, "ms_priority": "Normal"})
                state(22.5)
                await ws("schedule/update", schedule_id=office_plan, name="Feiertag Büro neu", **{day: [
                    {"from": "00:00", "to": "24:00", "data": {"ms_temperature": 20, "ms_priority": "Hoch"}}
                ]})
                await hass.async_block_till_done()
                state(20)

                overrides = {**office,
                             "vacation": "input_boolean.urlaub", "vacation_profile": "away"}
                await ws("modern_schedule/configure", climate=eid, profile=overrides, previous=office)
                state(20)
                normal_id = holiday_ids[helper]
                normal = hass.states.get(normal_id)
                for missing in ("unavailable", "unknown", None):
                    if missing is None:
                        hass.states.async_remove(normal_id)
                    else:
                        hass.states.async_set(normal_id, missing)
                    await hass.async_block_till_done();state(20)
                    hass.states.async_set("input_boolean.urlaub", "on")
                    await hass.async_block_till_done();state(16)
                    hass.states.async_set(normal_id, normal.state, dict(normal.attributes))
                    await hass.async_block_till_done();state(16)
                    hass.states.async_set("input_boolean.urlaub", "off")
                    await hass.async_block_till_done();state(20)

                hass.states.async_set("input_boolean.urlaub", "on")
                await hass.async_block_till_done();state(16)
                hass.states.async_set("input_boolean.urlaub", "off")
                await hass.async_block_till_done();state(20)
                for missing in ("unavailable", "unknown", None):
                    if missing is None:
                        hass.states.async_remove(holiday)
                    else:
                        hass.states.async_set(holiday, missing)
                    await hass.async_block_till_done();state(24)
                    assert hass.states.get(second).attributes["temperature"] == 24
                    hass.states.async_set(holiday, "on")
                    await hass.async_block_till_done();state(20)

                await ws("schedule/update", schedule_id=office_plan, name="Feiertag Büro neu", **{day: []})
                await hass.async_block_till_done();state(18)
                await ws("schedule/update", schedule_id=office_plan, name="Feiertag Büro neu", **{day: [
                    {"from": "00:00", "to": "24:00", "data": {"ms_temperature": 20}}
                ]})
                await hass.async_block_till_done();state(20)
                renamed = "schedule.feiertag_buero_neu"
                await ws("config/entity_registry/update", entity_id=office_schedule, new_entity_id=renamed)
                await hass.async_block_till_done();state(20)
                assert (await ws("modern_schedule/settings"))["entities"][office_plan] == renamed
                await ws("schedule/delete", schedule_id=office_plan)
                await hass.async_block_till_done();state(24)
                assert hass.states.get(second).attributes["temperature"] == 17.5
                assert (await ws("modern_schedule/profiles"))[eid]["holiday_helper"] == office_plan
                await ws("modern_schedule/configure", climate=eid, profile=overrides, previous=overrides)
                state(24)
                assert await hass.config_entries.async_reload(entry.entry_id)
                await hass.async_block_till_done();state(24)
                hass.states.async_set(holiday, "off")
                await hass.async_block_till_done();state(24)
                assert hass.states.get(second).attributes["temperature"] == 24
                await ws("modern_schedule/configure", climate=second, profile=None, previous=storage)
                await ws("modern_schedule/configure", climate=eid, profile=p, previous=overrides)
                await ws("schedule/delete", schedule_id=storage_plan)

                assert await hass.config_entries.async_reload(entry.entry_id)
                assert (await ws("modern_schedule/profiles"))[eid]==p
                await ws("schedule/update",name="Heizung Büro",schedule_id=helper,**{day:[]})
                await hass.async_block_till_done();state(18)
                await ws("modern_schedule/configure",climate=eid,profile=None,previous=p)
                assert not await ws("modern_schedule/profiles")
                assert len(await ws("schedule/list"))==1
                clone=(await ws("schedule/create",name="Kopie",monday=[{"from":"04:00","to":"08:00"}]))["id"]
                await ws("schedule/update",schedule_id=clone,name="Kopie 2",monday=[{"from":"05:00","to":"08:00"}])
                await ws("schedule/delete",schedule_id=clone)
                assert len(await ws("schedule/list"))==1
                await block({"ms_temperature":25});state(18)

                main, radiators = "climate.haupt", ["climate.links", "climate.rechts", "climate.wand", "climate.aqara", "climate.danfoss"]
                virtual, underneath = "climate.virtuell", "climate.einzeln"
                legacy, legacy_members = "group.flur", ["climate.flur_a", "climate.flur_b"]
                hardware = [("zwave_js", "Eurotronic", "Spirit"), ("shelly", "Shelly", "TRV"),
                            ("homematicip_cloud", "eQ-3", "HmIP-WTH"), ("zha", "Aqara", "E1"),
                            ("zwave_js", "Danfoss", "LC-13")]
                for target, metadata in zip(radiators, hardware, strict=True):
                    device = thermostat(hass, entry, target, *metadata, area=room2)
                    if target == radiators[2]:
                        synonym = "climate.zweiter_wand_eintrag"
                        thermostat(hass, entry, synonym, *metadata, device=device, area=room2)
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
                group_profile={"helper":group_helper}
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
                assert all(hass.states.get(x).attributes["temperature"]==18 for x in [main,*legacy_members])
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
                saved = dict(entry.options)
        print("PASS: helpers, profiles, legacy migration, overrides, automations, reload; native registries, 2/5-device groups, duplicate device aliases, virtual filtering and subscription updates")
        return saved
    finally:
        await hass.async_stop()


async def restart(folder, expected):
    hass = HomeAssistant(str(folder))
    loader.async_setup(hass)
    assert await bootstrap.async_from_config_dict({
        "homeassistant": {"latitude":52,"longitude":13,"elevation":30,"time_zone":"Europe/Berlin",
                          "unit_system":"metric","country":"DE"},
        "http":{"server_host":"127.0.0.1","server_port":int(os.environ.get("MS_TEST_PORT", "18485"))},"frontend":{},
    }, hass)
    await hass.async_start()
    try:
        await hass.async_block_till_done()
        controller = hass.data["modern_schedule"]
        assert dict(controller.entry.options) == expected
        assert all(controller.schedule_entity(p["helper"]) for p in controller.profiles.values())
        print("PASS: persisted room profiles and native helpers after Home Assistant restart")
    finally:
        await hass.async_stop()

if __name__=="__main__":
    with tempfile.TemporaryDirectory() as folder:
        saved = asyncio.run(run(Path(folder)))
        asyncio.run(restart(Path(folder), saved))
