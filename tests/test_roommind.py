"""Run against Home Assistant Core 2026.12 and the released RoomMind 2.2 integration."""

import asyncio
import json
from pathlib import Path
import shutil
import sys
import tempfile
from datetime import datetime, time
from unittest.mock import patch
from zoneinfo import ZoneInfo

from homeassistant import bootstrap, loader
from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar, entity_registry as er

from test_core import thermostat


async def setup_integration(hass, domain):
    result = await hass.config_entries.flow.async_init(domain, context={"source": "user"})
    entry = (await hass.config_entries.flow.async_configure(result["flow_id"], {}))["result"]
    await hass.async_block_till_done()
    assert entry.state.value == "loaded", entry
    return entry


async def run(folder, roommind):
    root = Path(__file__).resolve().parents[1]
    components = folder / "custom_components"
    shutil.copytree(root / "custom_components", components)
    shutil.copytree(roommind, components / "roommind")
    (folder / "configuration.yaml").write_text("{}\n")
    hass = HomeAssistant(str(folder))
    loader.async_setup(hass)
    assert await bootstrap.async_from_config_dict({
        "homeassistant": {"latitude": 52, "longitude": 13, "elevation": 30,
                          "time_zone": "Europe/Berlin", "unit_system": "metric", "country": "DE"},
        "http": {"server_host": "127.0.0.1", "server_port": 18584},
        "frontend": {}, "group": {},
        "schedule": {"qa_sonntag": {"name": "Sonntagsblöcke", "sunday": [
            {"from": "09:00", "to": "11:00", "data": {"ms_temperature": 21.5}},
        ]}},
    }, hass)
    await hass.async_start()
    try:
        schedule = await setup_integration(hass, "modern_schedule")
        from custom_components.roommind.store import RoomMindStore

        living = ar.async_get(hass).async_create("Wohnzimmer")
        bath = ar.async_get(hass).async_create("Badezimmer")
        wall, trv, bath_trv = "climate.wand", "climate.ventil", "climate.bad_ventil"
        thermostat(hass, schedule, wall, "homematicip_cloud", "eQ-3", "HmIP-WTH-2", area=living.id)
        thermostat(hass, schedule, trv, "shelly", "Shelly", "BLU TRV", area=living.id)
        thermostat(hass, schedule, bath_trv, "zha", "Aqara", "E1", area=bath.id)
        store = RoomMindStore(hass)
        await store.async_load()
        await store.async_save_room(living.id, {"thermostats": [wall, trv], "climate_mode": "heat"})
        await store.async_save_room(bath.id, {"thermostats": [bath_trv], "climate_mode": "heat"})
        roommind_entry = await setup_integration(hass, "roommind")
        registry = er.async_get(hass)
        climate_ids, overrides = set(), set()
        for area in (living, bath):
            climate = registry.async_get_entity_id("climate", "roommind", f"roommind_{area.id}_climate")
            override = registry.async_get_entity_id("climate", "roommind", f"roommind_{area.id}_override")
            assert climate and override
            climate_ids.add(climate)
            overrides.add(override)
            # An enabled override is representative of RoomMind installations upgraded from 1.x.
            registry.async_update_entity(override, disabled_by=None)
        assert await hass.config_entries.async_reload(roommind_entry.entry_id)
        await hass.async_block_till_done()
        assert all(hass.states.get(entity) for entity in climate_ids | overrides)
        assert all(registry.async_get(entity).config_entry_id == roommind_entry.entry_id
                   for entity in climate_ids | overrides)
        controller = hass.data["modern_schedule"]
        assert set(controller.visible[0]) == {wall, trv, bath_trv}, controller.visible[0]

        # RoomMind 2.2 provides rooms and overrides. Create a real HA heating group
        # with two thermostats managed by RoomMind in the same room.
        await hass.services.async_call("group", "set", {
            "object_id": "wohnzimmer_heizgruppe", "name": "Wohnzimmer Heizgruppe", "entities": [wall, trv],
        }, blocking=True)
        await hass.async_block_till_done()
        targets, owners = controller.visible
        group = "group.wohnzimmer_heizgruppe"
        assert list(targets) == [group, bath_trv], targets
        assert targets[group] == {"members": sorted([wall, trv]), "controls": sorted([wall, trv]), "group": True}
        assert owners[wall] == owners[trv] == group
        from custom_components.modern_schedule import holiday

        zone = ZoneInfo("Europe/Berlin")
        with patch.object(holiday, "now", return_value=datetime(2026, 12, 16, 10, tzinfo=zone)):
            day = holiday.project_day(hass, "schedule.qa_sonntag", "sunday")
        assert day.block and day.data["ms_temperature"] == 21.5
        assert day.next_event == datetime(2026, 12, 16, 11, tzinfo=zone)
        # A skipped or repeated wall-clock hour also gets a reevaluation boundary.
        for current, boundary in (
            (datetime(2026, 3, 29, 1, 55, tzinfo=zone), datetime(2026, 3, 29, 3, tzinfo=zone)),
            (datetime(2026, 10, 25, 2, 45, tzinfo=zone), datetime(2026, 10, 25, 2, tzinfo=zone, fold=1)),
        ):
            assert holiday._next_event(current, {time(2, 30)}).timestamp() == boundary.timestamp()
        print("PASS: RoomMind 2.2.0 rooms and enabled overrides, physical wall thermostat and TRVs, native heating group")
    finally:
        await hass.async_stop()


if __name__ == "__main__":
    roommind = Path(sys.argv[1]).resolve()
    assert json.loads((roommind / "manifest.json").read_text())["version"] == "2.2.0"
    with tempfile.TemporaryDirectory() as folder:
        asyncio.run(run(Path(folder), roommind))
