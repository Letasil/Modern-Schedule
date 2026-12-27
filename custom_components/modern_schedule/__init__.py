"""Modern-Schedule: native schedules and server-side setpoint control."""
import asyncio
import logging
from math import isfinite
from pathlib import Path

try:
    import probatio as vol
except ImportError:  # Older Home Assistant Core versions
    import voluptuous as vol
from homeassistant.components import frontend, panel_custom, websocket_api as ws
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv, device_registry as dr, entity_registry as er


from .heating import resolve_targets, signature, visible_targets
from .profiles import add_unique, blocks, import_value, initial, migrate, reference, room_id, validate


DOMAIN = "modern_schedule"
LOG = logging.getLogger(__name__)
MISSING = {"unavailable", "unknown"}
TARGETS_CHANGED = DOMAIN + "_targets_changed"


def schedule_entities(hass):
    return {entry.unique_id: entry.entity_id for entry in er.async_get(hass).entities.values()
            if entry.platform == "schedule" and entry.domain == "schedule"}


def bounded(value, attrs, low, high):
    number = float(value)
    if not isfinite(number) or not float(attrs[low]) <= number <= float(attrs[high]):
        raise ValueError("Wert außerhalb des zulässigen Bereichs")
    return number



class Controller:
    def __init__(self, hass, entry):
        self.hass = hass
        self.entry = entry
        self.listeners = []
        self.lock = asyncio.Lock()
        self._topology = None
        self._visible = None
        self._schedule_entities = schedule_entities(hass)
        self.active = True

    @property
    def profiles(self):
        return self.entry.options.get("profiles", {})

    @property
    def topology(self):
        if self._topology is None:
            self._topology = resolve_targets(self.hass.states.async_all(("climate", "group")), self.profiles)
        return self._topology

    @property
    def visible(self):
        if self._visible is None:
            entities = er.async_get(self.hass).entities
            relevant = {
                entity_id: entity for entity_id, entity in entities.items()
                if entity_id.startswith(("climate.", "group."))
            }
            devices = dr.async_get(self.hass).devices
            configs = {entry.entry_id: entry for entry in self.hass.config_entries.async_entries()}
            self._visible = visible_targets(
                self.hass.states.async_all(("climate", "group")), self.profiles,
                relevant, devices, configs,
            )
        return self._visible

    @callback
    def update_targets(self):
        self._topology = None
        self._visible = None
        self.hass.bus.async_fire(TARGETS_CHANGED)

    def schedule_entity(self, helper):
        return er.async_get(self.hass).async_get_entity_id("schedule", "schedule", helper) if helper else None

    def holiday_active(self, profile):
        return self.hass.states.is_state(profile.get("holiday", ""), "on")

    def holiday_state(self, entity_id):
        state = self.hass.states.get(entity_id) if entity_id else None
        return state if state and state.state in ("on", "off") and state.attributes.get("editable") else None

    def holiday_helper(self, profile):
        if self.holiday_active(profile) and not self.hass.states.is_state(profile.get("vacation", ""), "on"):
            return profile.get("holiday_helper")
        return None

    def follows_schedule_event(self, profile, entity_id):
        holiday_entity = self.schedule_entity(self.holiday_helper(profile))
        return entity_id == holiday_entity or (
            entity_id == self.schedule_entity(profile["helper"]) and not self.holiday_state(holiday_entity)
        )

    def presets(self, room):
        return self.entry.options["room_presets"].get(room) or initial(self.hass)

    def archived(self, room):
        return self.entry.options["archived_imports"].get(room, {})

    def store(self, room, items, **changes):
        options = self.entry.options
        rooms = {**options["room_presets"], room: items}
        archives = dict(options["archived_imports"])
        if room in archives:
            archives[room] = {k: v for k, v in archives[room].items() if k not in items}
        self.hass.config_entries.async_update_entry(self.entry, options={
            **options, **changes, "room_presets": rooms, "archived_imports": archives,
        })

    def visible_presets(self, room):
        items = self.presets(room)
        archived = self.archived(room)
        if not archived:
            return items
        # A newly assigned native helper can still reference an archived local copy.
        visible = dict(items)
        for key in sorted(archived.keys() & self.used(room)):
            add_unique(visible, key, **archived[key])
        return visible

    def used(self, room, *, include_defaults=True):
        keys = {"comfort", "eco"}
        helpers = set()
        for climate, profile in self.profiles.items():
            if room_id(self.hass, climate) == room:
                if include_defaults:
                    keys.update(self.entry.options["defaults"].get(climate, {}).values())
                keys.add(profile.get("vacation_profile"))
                helpers.update((profile["helper"], profile.get("holiday_helper")))
        for helper, entity in schedule_entities(self.hass).items():
            for data in blocks(self.hass, entity):
                if helper in helpers or "ms_room_" + room in data:
                    keys.add(reference(data, room))
        return keys

    def watch(self):
        self.stop_watching()
        # Wildcard also catches schedule entity renames and late-loaded entities.
        self.listeners.extend((
            self.hass.bus.async_listen("state_changed", self.changed),
            self.hass.bus.async_listen(er.EVENT_ENTITY_REGISTRY_UPDATED, self.registry_changed),
            self.hass.bus.async_listen(dr.EVENT_DEVICE_REGISTRY_UPDATED, self.registry_changed),
        ))

    def stop_watching(self):
        for remove in self.listeners:
            remove()
        self.listeners.clear()

    @callback
    def registry_changed(self, event):
        entity_ids = (event.data.get("entity_id", ""), event.data.get("old_entity_id", ""))
        if event.event_type == dr.EVENT_DEVICE_REGISTRY_UPDATED or any(
            (entity or "").startswith(("climate.", "group.")) for entity in entity_ids
        ):
            self._visible = None
            self.hass.bus.async_fire(TARGETS_CHANGED)
        if any((entity or "").startswith("schedule.") for entity in entity_ids):
            previous, self._schedule_entities = self._schedule_entities, schedule_entities(self.hass)
            changed = {helper for helper in previous.keys() | self._schedule_entities.keys()
                       if previous.get(helper) != self._schedule_entities.get(helper)}
            for climate, profile in self.profiles.items():
                holiday = self.holiday_helper(profile)
                if holiday in changed or (profile["helper"] in changed and not self.holiday_state(self.schedule_entity(holiday))):
                    self.hass.async_create_task(self.apply(climate))

    def controls_for(self, entity_id):
        visible, _owners = self.visible
        established, _former_owners = self.topology
        target = visible.get(entity_id) or established.get(entity_id, {})
        return target.get("controls") or ((entity_id,) if entity_id.startswith("climate.") else ())

    @callback
    def changed(self, event):
        eid = event.data["entity_id"]
        old, new = event.data.get("old_state"), event.data.get("new_state")
        if eid.startswith(("climate.", "group.")) and signature(old) != signature(new):
            self.update_targets()
        if not self.profiles:
            return
        recovered = new is not None and new.state not in MISSING and (not old or old.state in MISSING)
        _targets, owners = self.topology
        _visible, visible_owners = self.visible
        for climate, profile in self.profiles.items():
            if eid.startswith("schedule.") and self.follows_schedule_event(profile, eid):
                self.hass.async_create_task(self.apply(climate, eid))
            elif eid in (profile.get("holiday"), profile.get("vacation")) or (
                recovered and (eid == climate or
                               climate in (owners.get(eid), visible_owners.get(eid)))
            ):
                self.hass.async_create_task(self.apply(climate))

    def effective(self, climate, profile):
        established, owners = self.topology
        visible, visible_owners = self.visible
        owner = visible_owners.get(climate, climate)
        if owner != climate and owner in self.profiles:
            return
        # Keep an existing controller active until an overlapping verified group is assigned.
        former_owner = owners.get(climate, climate)
        if former_owner != climate and former_owner in self.profiles and not visible.get(climate, {}).get("group"):
            return
        if climate not in visible and any(
            target["group"] and entity in self.profiles
            and set(target["members"]).intersection(established.get(climate, {}).get("members", ()))
            for entity, target in visible.items()
        ):
            return
        vacation = self.hass.states.is_state(profile.get("vacation", ""), "on")
        if not vacation:
            holiday_helper = profile.get("holiday_helper") if self.holiday_active(profile) else None
            schedule = self.holiday_state(self.schedule_entity(holiday_helper))
            if schedule is None:
                normal = self.schedule_entity(profile["helper"])
                schedule = self.hass.states.get(normal) if normal else None
            if schedule is None or schedule.state not in ("on", "off"):
                return

        room = room_id(self.hass, climate)
        items = dict(self.presets(room))
        defaults = self.entry.options["defaults"].get(climate, {})
        if vacation:
            key = profile.get("vacation_profile")
        elif schedule.state == "on":
            attrs = schedule.attributes
            try:
                key = reference(attrs, room, defaults.get("comfort", "comfort"))
                if key not in items and "ms_temperature" in attrs:
                    import_value(items, attrs, room)
                    self.store(room, items)
            except (TypeError, ValueError, AttributeError):
                LOG.warning("Invalid block for %s", climate)
                return
        else:
            key = defaults.get("eco", "eco")
        if isinstance(key, str) and key not in items and key in self.archived(room):
            return self.archived(room)[key]["temperature"]
        if not isinstance(key, str) or key not in items:
            LOG.warning("Unknown profile %s for %s", key, climate)
            return
        return items[key]["temperature"]

    async def apply_temperature(self, climate, setpoint):
        for entity_id in self.controls_for(climate):
            state = self.hass.states.get(entity_id)
            if state and state.state not in MISSING and state.attributes.get("supported_features", 0) & 1:
                try:
                    value = bounded(setpoint, state.attributes, "min_temp", "max_temp")
                    if state.attributes.get("temperature") != value:
                        await self.hass.services.async_call("climate", "set_temperature", {"entity_id":entity_id, "temperature":value}, blocking=True)
                except (HomeAssistantError, ValueError, TypeError, KeyError) as exc:
                    LOG.warning("Temperatur für %s: %s", entity_id, exc)

    async def apply(self, climate, source=""):
        async with self.lock:
            profile = self.profiles.get(climate)
            if not self.active or not profile:
                return
            if source.startswith("schedule.") and not self.follows_schedule_event(profile, source):
                return
            setpoint = self.effective(climate, profile)
            if setpoint is not None:
                await self.apply_temperature(climate, setpoint)


@ws.websocket_command({vol.Required("type"): DOMAIN + "/profiles"})
@ws.require_admin
@callback
def profiles(hass, connection, msg):
    controller = hass.data.get(DOMAIN)
    connection.send_result(msg["id"], dict(controller.profiles) if controller else {})


@ws.websocket_command({
    vol.Required("type"): DOMAIN + "/configure",
    vol.Required("climate"): cv.entity_id,
    vol.Required("previous"): vol.Any(None, dict),
    vol.Required("profile"): vol.Any(None, {
        vol.Required("helper"): str,
        vol.Optional("holiday"): cv.entity_id,
        vol.Optional("holiday_helper"): str,
        vol.Optional("vacation"): cv.entity_id,
        vol.Optional("vacation_profile"): str,
        vol.Optional("category"): str,
    }),
})
@ws.require_admin
@ws.async_response
async def configure(hass, connection, msg):
    ctl = hass.data.get(DOMAIN)
    if not ctl:
        connection.send_error(msg["id"], "not_loaded", "Integration nicht geladen")
        return
    climate, p = msg["climate"], msg["profile"]
    values = dict(ctl.profiles)
    room = room_id(hass, climate)
    items = dict(ctl.visible_presets(room))
    try:
        if values.get(climate) != msg["previous"]:
            raise ValueError("Raum wurde inzwischen geändert. Ansicht aktualisieren.")
        if p is None:
            values.pop(climate, None)
        else:
            controls = ctl.controls_for(climate)
            states = [state for entity_id in controls if (state := hass.states.get(entity_id)) and state.attributes.get("supported_features", 0) & 1]
            if not states:
                raise ValueError("Thermostat mit einzelnem Sollwert erforderlich")
            if p.get("vacation") and p.get("vacation_profile") not in items:
                raise ValueError("Urlaubsprofil fehlt")
            helper = ctl.schedule_entity(p["helper"])
            schedule = hass.states.get(helper) if helper else None
            if not schedule or not schedule.attributes.get("editable"):
                raise ValueError("Editierbarer Zeitplanhelfer erforderlich")
            holiday_helper = p.get("holiday_helper")
            if holiday_helper and holiday_helper != (msg["previous"] or {}).get("holiday_helper"):
                if not p.get("holiday") or not ctl.holiday_state(ctl.schedule_entity(holiday_helper)):
                    raise ValueError("Gültiger Feiertags-Zeitplan erforderlich")
            for key, domains in (("holiday", ("binary_sensor.",)), ("vacation", ("binary_sensor.", "input_boolean."))):
                if key in p and not p[key].startswith(domains):
                    raise ValueError("Unzulässiger Sensor")
            for plan in (helper, ctl.schedule_entity(holiday_helper)):
                for data in blocks(hass, plan):
                    key = import_value(items, data, room)
                    if key not in items and key in ctl.archived(room):
                        add_unique(items, key, **ctl.archived(room)[key])
                    if key not in items:
                        raise ValueError("Fehlendes Raumprofil / Missing room profile")
            values[climate] = p
    except (ValueError, KeyError, TypeError) as exc:
        connection.send_error(msg["id"], "invalid_profile", str(exc))
        return
    ctl.store(room, items, profiles=values)
    ctl.update_targets()
    if p is not None:
        await ctl.apply(climate)
    connection.send_result(msg["id"])


@ws.websocket_command({vol.Required("type"): DOMAIN + "/settings",
    vol.Optional("room"): str, vol.Optional("presets"): dict, vol.Optional("previous"): dict,
    vol.Optional("reset_default"): str})
@ws.require_admin
@ws.async_response
async def settings(hass, connection, msg):
    ctl = hass.data.get(DOMAIN)
    if not ctl:
        connection.send_error(msg["id"], "not_loaded", "Modern-Schedule ist nicht geladen")
        return
    targets = set(ctl.visible[0]) | set(ctl.profiles)
    rooms = {room_id(hass, climate) for climate in targets}
    if "presets" in msg:
        room = msg.get("room")
        if room not in rooms or msg.get("previous") != ctl.visible_presets(room):
            connection.send_error(msg["id"], "conflict", "Profile neu laden / Reload profiles")
            return
        proposed = msg["presets"]
        affected = [c for c in targets if room_id(hass, c) == room]
        try:
            validate(proposed)
            previous = msg["previous"]
            removed = set(previous) - proposed.keys()
            defaults = dict(ctl.entry.options["defaults"])
            reset = msg.get("reset_default")
            if reset is not None:
                # A confirmed deletion may redirect implicit defaults only. Never
                # change a native block, vacation override, or another room.
                if (not reset.startswith(("default:comfort:", "default:eco:"))
                        or removed != {reset} or proposed != {k: v for k, v in previous.items() if k != reset}):
                    raise ValueError
            if removed and removed & ctl.used(room, include_defaults=reset is None):
                raise ValueError
            for climate, roles in defaults.items():
                if room_id(hass, climate) != room:
                    continue
                updated = dict(roles)
                for role, key in roles.items():
                    if key in removed:
                        if role not in ("comfort", "eco") or role not in proposed:
                            raise ValueError
                        updated[role] = role
                        for entity in ctl.controls_for(climate):
                            state = hass.states.get(entity)
                            if state and state.state not in MISSING:
                                bounded(proposed[role]["temperature"], state.attributes, "min_temp", "max_temp")
                defaults[climate] = updated
            if ctl.archived(room).keys() & (proposed.keys() - previous.keys()):
                raise ValueError
            for key, item in proposed.items():
                if item["temperature"] == msg["previous"].get(key, {}).get("temperature"):
                    continue
                for climate in affected:
                    for entity in ctl.controls_for(climate):
                        state = hass.states.get(entity)
                        if state and state.state not in MISSING:
                            bounded(item["temperature"], state.attributes, "min_temp", "max_temp")
        except (ValueError, KeyError, TypeError, OverflowError):
            connection.send_error(msg["id"], "invalid", "Profil ungültig oder in Verwendung / Invalid profile or in use")
            return
        ctl.store(room, proposed, defaults=defaults)
        # A slow or offline thermostat must not delay the save acknowledgement.
        for climate in affected:
            if climate in ctl.profiles:
                hass.async_create_task(ctl.apply(climate))
    connection.send_result(msg["id"], {
        "room_presets": {room: ctl.visible_presets(room) for room in rooms},
        "defaults": ctl.entry.options["defaults"], "entities": schedule_entities(hass),
        "targets": ctl.visible[0]})


@ws.websocket_command({vol.Required("type"): DOMAIN + "/subscribe_targets"})
@ws.require_admin
@callback
def subscribe_targets(hass, connection, msg):
    @callback
    def publish(_event=None):
        ctl = hass.data.get(DOMAIN)
        if ctl:
            connection.send_message(ws.event_message(msg["id"], ctl.visible[0]))

    connection.subscriptions[msg["id"]] = hass.bus.async_listen(TARGETS_CHANGED, publish)
    connection.send_result(msg["id"])
    publish()


async def async_setup(hass, config):
    await hass.http.async_register_static_paths([StaticPathConfig("/modern_schedule_assets", str(Path(__file__).parent / "frontend"), False)])
    ws.async_register_command(hass, settings)
    async def apply_room(call):
        ctl = hass.data.get(DOMAIN)
        if ctl:
            await ctl.apply(call.data["climate"], call.data.get("source", ""))
    hass.services.async_register(DOMAIN, "apply_room", apply_room, schema=vol.Schema({
        vol.Required("climate"): cv.entity_id, vol.Optional("source"): str,
    }))
    ws.async_register_command(hass, profiles)
    ws.async_register_command(hass, configure)
    ws.async_register_command(hass, subscribe_targets)
    return True


async def async_setup_entry(hass, entry):
    await migrate(hass, entry)
    ctl = Controller(hass, entry)
    await panel_custom.async_register_panel(hass, frontend_url_path="modern-schedule", webcomponent_name="modern-schedule-panel", sidebar_title="Modern-Schedule", sidebar_icon="mdi:calendar-clock", module_url="/modern_schedule_assets/panel.js?v=3.0.5", require_admin=True)
    hass.data[DOMAIN] = ctl
    ctl.watch()

    async def restore(event=None):
        for climate in ctl.profiles:
            await ctl.apply(climate)
    if hass.is_running:
        hass.async_create_task(restore())
    else:
        entry.async_on_unload(hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, restore))
    return True


async def async_unload_entry(hass, entry):
    ctl = hass.data.pop(DOMAIN)
    ctl.active = False
    ctl.stop_watching()
    frontend.async_remove_panel(hass, "modern-schedule")
    return True
