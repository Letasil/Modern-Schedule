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
from homeassistant.const import EVENT_CORE_CONFIG_UPDATE, EVENT_HOMEASSISTANT_STARTED, EVENT_STATE_REPORTED
from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv, device_registry as dr, entity_registry as er
from homeassistant.helpers.event import async_track_point_in_utc_time

from .heating import resolve_targets, signature, visible_targets
from .holiday import WEEKDAYS, project_day


DOMAIN = "modern_schedule"
LOG = logging.getLogger(__name__)
MISSING = {"unavailable", "unknown"}
TARGETS_CHANGED = DOMAIN + "_targets_changed"
HOLIDAY_DAYS_CHANGED = DOMAIN + "_holiday_days_changed"
PRIORITY_FIELDS = {"priority_entity", "priority", "holiday_priority", "vacation_priority"}


def schedule_entities(hass):
    return {entry.unique_id: entry.entity_id for entry in er.async_get(hass).entities.values()
            if entry.platform == "schedule" and entry.domain == "schedule"}


def bounded(value, attrs, low, high):
    number = float(value)
    if not isfinite(number) or not float(attrs[low]) <= number <= float(attrs[high]):
        raise ValueError("Wert außerhalb des zulässigen Bereichs")
    return number


def priority_value(state, value):
    if state.domain == "input_select" and value in state.attributes.get("options", []):
        return value
    raise ValueError("Ungültige Priorität")


class Controller:
    def __init__(self, hass, entry):
        self.hass = hass
        self.entry = entry
        self.listeners = []
        self.lock = asyncio.Lock()
        self.selector_lock = asyncio.Lock()
        self._topology = None
        self._visible = None
        self._schedule_entities = schedule_entities(hass)
        self._holiday_days = {}
        self._holiday_timers = {}
        self._projected_entities = set()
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
        return self.hass.states.is_state(profile.get("holiday", ""),
                                         "off" if profile.get("holiday_inverted") else "on")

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

    def holiday_status(self):
        return {climate: day.status() for climate, day in self._holiday_days.items()}

    @callback
    def update_holiday_timer(self, climate, day):
        previous = self._holiday_days.get(climate)
        if day == previous and (day is None or climate in self._holiday_timers):
            return
        if cancel := self._holiday_timers.pop(climate, None):
            cancel()
        if day is None:
            self._holiday_days.pop(climate, None)
        else:
            self._holiday_days[climate] = day

            @callback
            def at_boundary(_time):
                self._holiday_timers.pop(climate, None)
                self.hass.async_create_task(self.apply(climate, day.entity_id))

            self._holiday_timers[climate] = async_track_point_in_utc_time(self.hass, at_boundary, day.next_event)
        if day != previous:
            self._projected_entities = {projected.entity_id for projected in self._holiday_days.values()}
            self.hass.bus.async_fire(HOLIDAY_DAYS_CHANGED)

    @callback
    def is_projected_schedule(self, data):
        # An edit to the selected weekday may leave the native entity's current state unchanged.
        return data["entity_id"] in self._projected_entities

    @callback
    def schedule_reported(self, event):
        source = event.data["entity_id"]
        for climate, day in self._holiday_days.items():
            if day.entity_id == source:
                self.hass.async_create_task(self.apply(climate, source))

    @callback
    def timezone_changed(self, event):
        if "time_zone" in event.data:
            for climate in self._holiday_days:
                self.hass.async_create_task(self.apply(climate))

    def watch(self):
        self.stop_watching()
        # Wildcard also catches schedule entity renames and late-loaded entities.
        self.listeners.extend((
            self.hass.bus.async_listen("state_changed", self.changed),
            self.hass.bus.async_listen(er.EVENT_ENTITY_REGISTRY_UPDATED, self.registry_changed),
            self.hass.bus.async_listen(dr.EVENT_DEVICE_REGISTRY_UPDATED, self.registry_changed),
            self.hass.bus.async_listen(EVENT_STATE_REPORTED, self.schedule_reported, event_filter=self.is_projected_schedule),
            self.hass.bus.async_listen(EVENT_CORE_CONFIG_UPDATE, self.timezone_changed),
        ))

    def stop_watching(self):
        for remove in self.listeners:
            remove()
        self.listeners.clear()
        for cancel in self._holiday_timers.values():
            cancel()
        self._holiday_timers.clear()
        self._holiday_days.clear()
        self._projected_entities.clear()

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
        if recovered and any(p.get("selector") == eid for p in self.entry.options.get("presets", {}).values()):
            self.hass.async_create_task(self.sync_selectors())
        for climate, profile in self.profiles.items():
            if eid.startswith("schedule.") and self.follows_schedule_event(profile, eid):
                self.hass.async_create_task(self.apply(climate, eid))
            elif eid in (profile.get("holiday"), profile.get("vacation")) or (
                recovered and (eid in (climate, profile.get("priority_entity")) or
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
        holiday = not vacation and self.holiday_active(profile)
        holiday_helper = profile.get("holiday_helper") if holiday else None
        alternate = self.holiday_state(self.schedule_entity(holiday_helper))
        normal = self.schedule_entity(profile["helper"])
        schedule = alternate or (self.hass.states.get(normal) if normal else None)
        if schedule is None or schedule.state not in ("on", "off"):
            return
        day = None
        if holiday and (alternate or not holiday_helper) and (weekday := profile.get("holiday_weekday")):
            day = project_day(self.hass, schedule.entity_id, weekday)
        active = bool(day.block) if day else schedule.state == "on"
        attrs = dict(day.data if day else schedule.attributes) if active else {}
        if vacation:
            attrs = {"ms_profile": profile.get("vacation_profile"),
                     "ms_priority": profile.get("vacation_priority") or attrs.get("ms_priority")}
        elif holiday and (alternate or not holiday_helper):
            if (active or not (alternate or day)) and (preset_id := profile.get("holiday_profile")):
                attrs.pop("ms_temperature", None)
                attrs["ms_profile"] = preset_id
            if priority := profile.get("holiday_priority"):
                attrs["ms_priority"] = priority
        preset = self.entry.options.get("presets", {}).get(attrs.get("ms_profile"))
        return active, attrs, preset, day

    async def sync_selectors(self):
        # Shared helpers can express one value only. Leave conflicts untouched.
        if not any(p.get("selector") for p in self.entry.options.get("presets", {}).values()):
            return
        async with self.selector_lock:
            desired = {}
            for climate, profile in self.profiles.items():
                current = self.effective(climate, profile)
                preset = current and current[2]
                if preset and (eid := preset.get("selector")):
                    desired.setdefault(eid, set()).add(preset["name"])
            for eid, names in desired.items():
                target = self.hass.states.get(eid)
                if not self.active or len(names) != 1 or not target or target.state in MISSING:
                    continue
                value = next(iter(names))
                if value != target.state and value in target.attributes.get("options", []):
                    try:
                        await self.hass.services.async_call("input_select", "select_option", {"entity_id": eid, "option": value}, blocking=True)
                    except (HomeAssistantError, ValueError, TypeError) as exc:
                        LOG.warning("Profil für %s: %s", eid, exc)

    async def apply_temperature(self, climate, profile, active, attrs, preset):
        default = preset["temperature"] if preset else profile["comfort"] if active else profile["eco"]
        setpoint = attrs.get("ms_temperature", default)
        for entity_id in self.controls_for(climate):
            state = self.hass.states.get(entity_id)
            if state and state.state not in MISSING and state.attributes.get("supported_features", 0) & 1:
                try:
                    value = bounded(setpoint, state.attributes, "min_temp", "max_temp")
                    if state.attributes.get("temperature") != value:
                        await self.hass.services.async_call("climate", "set_temperature", {"entity_id":entity_id, "temperature":value}, blocking=True)
                except (HomeAssistantError, ValueError, TypeError, KeyError) as exc:
                    LOG.warning("Temperatur für %s: %s", entity_id, exc)

    async def apply(self, climate, source="", *, priority_only=False):
        async with self.lock:
            profile = self.profiles.get(climate)
            if not self.active or not profile:
                return
            if source.startswith("schedule.") and not self.follows_schedule_event(profile, source):
                return
            current = self.effective(climate, profile)
            if not priority_only:
                day = current[3] if current else None
                previous = self._holiday_days.get(climate)
                self.update_holiday_timer(climate, day)
                if source.startswith("schedule.") and day and day.same_block(previous):
                    return
                await self.sync_selectors()
            if not current:
                return
            active, attrs, preset, _day = current
            if not priority_only:
                await self.apply_temperature(climate, profile, active, attrs, preset)
            option = attrs.get("ms_priority")
            eid = profile.get("priority_entity")
            target = self.hass.states.get(eid) if eid else None
            if target and target.state not in MISSING:
                try:
                    if option not in target.attributes.get("options", []):
                        option = profile["priority"]
                    value = priority_value(target, option)
                    if target.state != value:
                        await self.hass.services.async_call("input_select", "select_option", {"entity_id":eid, "option":value}, blocking=True)
                except (HomeAssistantError, KeyError, ValueError, TypeError) as exc:
                    LOG.warning("Priorität für %s: %s", eid, exc)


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
        vol.Required("helper"): str, vol.Required("comfort"): vol.Coerce(float),
        vol.Required("eco"): vol.Coerce(float), vol.Optional("priority_entity"): cv.entity_id,
        vol.Optional("priority"): vol.Any(str, int, float),
        vol.Optional("holiday"): cv.entity_id,
        vol.Optional("holiday_inverted"): bool,
        vol.Optional("holiday_helper"): str,
        vol.Optional("holiday_weekday"): vol.In(WEEKDAYS),
        vol.Optional("holiday_profile"): str,
        vol.Optional("holiday_priority"): str,
        vol.Optional("vacation"): cv.entity_id,
        vol.Optional("vacation_profile"): str,
        vol.Optional("vacation_priority"): str,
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
            for state in states:
                for key in ("comfort", "eco"):
                    bounded(p[key], state.attributes, "min_temp", "max_temp")
            helper = ctl.schedule_entity(p["helper"])
            schedule = hass.states.get(helper) if helper else None
            if not schedule or not schedule.attributes.get("editable"):
                raise ValueError("Editierbarer Zeitplanhelfer erforderlich")
            if "priority_entity" in p:
                if any(v.get("selector") == p["priority_entity"] for v in ctl.entry.options.get("presets", {}).values()):
                    raise ValueError("Der Helfer ist bereits mit Temperaturprofilen verknüpft.")
                target = hass.states.get(p["priority_entity"])
                if not target:
                    raise ValueError("Prioritätsentität fehlt")
                p["priority"] = priority_value(target, p.get("priority"))
                if "holiday_priority" in p:
                    priority_value(target, p["holiday_priority"])
            elif "holiday_priority" in p:
                raise ValueError("Prioritätsentität fehlt")
            holiday_helper = p.get("holiday_helper")
            if p.get("holiday_weekday") and not p.get("holiday"):
                raise ValueError("Feiertagssensor für die Wochentagswahl erforderlich")
            if holiday_helper and holiday_helper != (msg["previous"] or {}).get("holiday_helper"):
                if not p.get("holiday") or not ctl.holiday_state(ctl.schedule_entity(holiday_helper)):
                    raise ValueError("Gültiger Feiertags-Zeitplan erforderlich")
            for key, domains in (("holiday", ("binary_sensor.",)), ("vacation", ("binary_sensor.", "input_boolean."))):
                if key in p and not p[key].startswith(domains):
                    raise ValueError("Unzulässiger Sensor")
            values[climate] = p
    except (ValueError, KeyError, TypeError) as exc:
        connection.send_error(msg["id"], "invalid_profile", str(exc))
        return
    hass.config_entries.async_update_entry(ctl.entry, options={**ctl.entry.options,"profiles": values})
    ctl.update_targets()
    if p is None:
        ctl.update_holiday_timer(climate, None)
        await ctl.sync_selectors()
    else:
        previous = msg["previous"] or {}
        changed = {key for key in p.keys() | previous.keys() if p.get(key) != previous.get(key)}
        await ctl.apply(climate, priority_only=bool(changed) and changed <= PRIORITY_FIELDS)
    connection.send_result(msg["id"])


@ws.websocket_command({vol.Required("type"): DOMAIN + "/settings",
    vol.Optional("presets"): dict, vol.Optional("previous"): dict})
@ws.require_admin
@ws.async_response
async def settings(hass, connection, msg):
    ctl = hass.data.get(DOMAIN)
    if not ctl:
        connection.send_error(msg["id"], "not_loaded", "Modern-Schedule ist nicht geladen")
        return
    presets = ctl.entry.options.get("presets", {})
    if "presets" in msg:
        if msg.get("previous") != presets:
            connection.send_error(msg["id"], "conflict", "Profile neu laden")
            return
        try:
            proposed = msg["presets"]
            names = set()
            for key, item in proposed.items():
                if not isinstance(item, dict) or set(item) - {"name", "temperature", "selector"}:
                    raise ValueError
                if not isinstance(item["name"], str) or not item["name"].strip() or not isfinite(float(item["temperature"])):
                    raise ValueError
                if item["name"] in names:
                    raise ValueError
                item["temperature"] = float(item["temperature"])
                names.add(item["name"])
                if "selector" in item:
                    eid = item["selector"]
                    old = presets.get(key, {})
                    if not isinstance(eid, str) or not eid.startswith("input_select.") or any(p.get("priority_entity") == eid for p in ctl.profiles.values()):
                        raise ValueError
                    if old.get("selector") != eid or old.get("name") != item["name"]:
                        state = hass.states.get(eid)
                        if not state or state.state in MISSING or item["name"] not in state.attributes.get("options", []):
                            connection.send_error(msg["id"], "invalid", "Der Profilhelfer fehlt oder die Option stimmt nicht mit dem Profilnamen überein.")
                            return
            for profile in ctl.profiles.values():
                for field in ("vacation_profile", "holiday_profile"):
                    if field in profile and profile[field] not in proposed:
                        raise ValueError
        except (ValueError, KeyError, TypeError):
            connection.send_error(msg["id"], "invalid", "Profil ungültig oder in Verwendung")
            return
        presets = proposed
        hass.config_entries.async_update_entry(ctl.entry, options={**ctl.entry.options,"presets": presets})
        for climate in ctl.profiles:
            await ctl.apply(climate)
    connection.send_result(msg["id"], {"presets":presets,"entities":schedule_entities(hass),
                                      "targets":ctl.visible[0], "holiday_days":ctl.holiday_status()})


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


@ws.websocket_command({vol.Required("type"): DOMAIN + "/subscribe_holiday_days"})
@ws.require_admin
@callback
def subscribe_holiday_days(hass, connection, msg):
    @callback
    def publish(_event=None):
        if ctl := hass.data.get(DOMAIN):
            connection.send_message(ws.event_message(msg["id"], ctl.holiday_status()))

    connection.subscriptions[msg["id"]] = hass.bus.async_listen(HOLIDAY_DAYS_CHANGED, publish)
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
    ws.async_register_command(hass, subscribe_holiday_days)
    return True


async def async_setup_entry(hass, entry):
    if "presets" not in entry.options:
        values = {"comfort": ("Komfort", 22), "eco": ("Eco", 18), "night": ("Nacht", 19),
                  "away": ("Abwesend", 16), "frost": ("Frostschutz", 7)}
        fahrenheit = hass.config.units.temperature_unit == "°F"
        presets = {k: {"name": name, "temperature": round(temp*1.8+32) if fahrenheit else temp}
                   for k, (name,temp) in values.items()}
        hass.config_entries.async_update_entry(entry, options={**entry.options, "presets": presets})
    ctl = Controller(hass, entry)
    await panel_custom.async_register_panel(hass, frontend_url_path="modern-schedule", webcomponent_name="modern-schedule-panel", sidebar_title="Modern-Schedule", sidebar_icon="mdi:calendar-clock", module_url="/modern_schedule_assets/panel.js?v=1.7.2", require_admin=True)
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
