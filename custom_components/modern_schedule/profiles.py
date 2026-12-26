"""Room-local profile IDs. Native helpers may be shared or edited outside the card."""
from copy import deepcopy
from math import isfinite

from homeassistant.components.schedule import WEEKDAY_TO_CONF
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.helpers.entity_component import DATA_INSTANCES
from homeassistant.helpers.storage import Store


def room_id(hass, climate):
    entry = er.async_get(hass).async_get(climate)
    device = dr.async_get(hass).async_get(entry.device_id) if entry and entry.device_id else None
    return (entry and entry.area_id) or (device and device.area_id) or climate


def initial(hass):
    values = {"comfort": ("Komfort", 22), "eco": ("Eco", 18), "night": ("Nacht", 19),
              "away": ("Abwesend", 16), "frost": ("Frostschutz", 7)}
    fahrenheit = hass.config.units.temperature_unit == "°F"
    return {k: {"name": name, "temperature": round(temp*1.8+32) if fahrenheit else temp}
            for k, (name, temp) in values.items()}


def blocks(hass, entity):
    component = hass.data.get(DATA_INSTANCES, {}).get("schedule")
    helper = component.get_entity(entity) if component and entity else None
    if not helper:
        return
    config = helper.get_schedule() if hasattr(helper, "get_schedule") else helper._config
    for day in WEEKDAY_TO_CONF.values():
        for period in config.get(day, ()):
            yield period.get("data") or {}


def reference(data, room, default="comfort"):
    # Keep old helper metadata intact. Interpret its keys in the room namespace.
    local = "ms_room_" + room
    if local in data:
        return data[local]
    if data.get("ms_temperature") is not None:
        return "legacy:" + str(float(data["ms_temperature"])).removesuffix(".0")
    return data.get("ms_profile") or default


def add_unique(items, key, name, temperature):
    names = {item["name"] for item in items.values()}
    while name in names:
        name += " ·"
    items[key] = {"name": name, "temperature": temperature}


def import_value(items, data, room):
    key = reference(data, room)
    if not isinstance(key, str):
        raise ValueError("Invalid profile reference")
    if key not in items and key.startswith("legacy:") and "ms_temperature" in data:
        value = float(data["ms_temperature"])
        if not isfinite(value):
            raise ValueError("Invalid legacy temperature")
        add_unique(items, key, f"Block · {value:.1f}".replace(".", ","), value)
    return key


def validate(items):
    names = set()
    for key, item in items.items():
        if not key or not isinstance(item, dict) or set(item) != {"name", "temperature"}:
            raise ValueError("Invalid profile")
        name = item["name"]
        if not isinstance(name, str) or not name.strip() or name in names:
            raise ValueError("Invalid profile name")
        names.add(name)
        if type(item["temperature"]) not in (int, float) or not isfinite(item["temperature"]):
            raise ValueError("Invalid temperature")


async def migrate(hass, entry):
    old = dict(entry.options)
    if "room_presets" in old:
        if "presets" in old or "defaults" not in old:
            raise ValueError("Incomplete room migration")
        for items in old["room_presets"].values():
            validate(items)
            if not {"comfort", "eco"} <= items.keys():
                raise ValueError("Missing default profiles")
        for climate, assignment in old["profiles"].items():
            if not assignment.get("helper") or "comfort" in assignment or "eco" in assignment:
                raise ValueError(f"Incomplete migration for {climate}")
        return
    if old:
        backup = Store(hass, 1, "modern_schedule.pre_room." + entry.entry_id)
        if await backup.async_load() is None:
            await backup.async_save(old)
            if await backup.async_load() != old:
                raise ValueError("Unable to verify Modern-Schedule backup")
    template = deepcopy(old.get("presets", initial(hass)))
    for item in template.values():
        item.pop("selector", None)
    validate(template)
    assignments, rooms, defaults = {}, {}, {}
    obsolete = {"priority_entity", "priority", "holiday_priority", "vacation_priority",
                "holiday_inverted", "holiday_weekday", "holiday_profile", "comfort", "eco"}
    for climate, assignment in old.get("profiles", {}).items():
        room = room_id(hass, climate)
        items = rooms.setdefault(room, deepcopy(template))
        defaults[climate] = {}
        for role, name in (("comfort", "Komfort"), ("eco", "Eco")):
            value = assignment[role]
            key = role
            if role in items and items[role]["temperature"] != value:
                key = f"default:{role}:{value}"
                name += " · " + climate
            if key not in items:
                add_unique(items, key, name, value)
            defaults[climate][role] = key
        for field in ("helper", "holiday_helper"):
            if helper := assignment.get(field):
                entity = er.async_get(hass).async_get_entity_id("schedule", "schedule", helper)
                for data in blocks(hass, entity):
                    if import_value(items, data, room) not in items:
                        raise ValueError(f"Unknown profile in {helper} for {climate}")
        if assignment.get("vacation_profile", "comfort") not in items or not assignment.get("helper"):
            raise ValueError(f"Incomplete assignment for {climate}")
        validate(items)
        assignments[climate] = {k: v for k, v in assignment.items() if k not in obsolete}
    # Include rooms without a current assignment, e.g. after unlinking a helper.
    if "presets" in old:
        for record in er.async_get(hass).entities.values():
            if record.domain in ("climate", "group"):
                room = room_id(hass, record.entity_id)
                if room not in rooms:
                    items = deepcopy(template)
                    for key in ("comfort", "eco"):
                        if key not in items:
                            item = initial(hass)[key]
                            add_unique(items, key, item["name"], item["temperature"])
                    rooms[room] = items
    options = {**old, "profiles": assignments, "room_presets": rooms, "defaults": defaults}
    options.pop("presets", None)
    hass.config_entries.async_update_entry(entry, options=options)
