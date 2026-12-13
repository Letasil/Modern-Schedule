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
from homeassistant.helpers import config_validation as cv, entity_registry as er


DOMAIN = "modern_schedule"
LOG = logging.getLogger(__name__)
MISSING = {"unavailable", "unknown"}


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
        self.unlisten = None
        self.locks = {}
        self.active = True

    @property
    def profiles(self):
        return self.entry.options.get("profiles", {})

    def schedule_entity(self, profile):
        return er.async_get(self.hass).async_get_entity_id("schedule", "schedule", profile["helper"])

    def watch(self):
        if self.unlisten:
            self.unlisten()
        # Wildcard also catches schedule entity renames and late-loaded entities.
        self.unlisten = self.hass.bus.async_listen("state_changed", self.changed)

    @callback
    def changed(self, event):
        eid = event.data["entity_id"]
        old, new = event.data.get("old_state"), event.data.get("new_state")
        recovered = new is not None and new.state not in MISSING and (not old or old.state in MISSING)
        for climate, profile in self.profiles.items():
            if eid in (self.schedule_entity(profile),profile.get("holiday"),profile.get("vacation")) or (
                recovered and eid in (climate, profile.get("priority_entity"))
            ):
                self.hass.async_create_task(self.apply(climate))

    async def apply(self, climate):
        async with self.locks.setdefault(climate, asyncio.Lock()):
            profile = self.profiles.get(climate)
            if not self.active or not profile:
                return
            helper = self.schedule_entity(profile)
            schedule = self.hass.states.get(helper) if helper else None
            if schedule is None or schedule.state not in ("on", "off"):
                return
            active = schedule.state == "on"
            attrs = schedule.attributes if active else {}
            # A vacation overrides a holiday. Missing sensors do not override the schedule.
            attrs = dict(attrs)
            for key in ("vacation", "holiday"):
                sensor = profile.get(key)
                if sensor and self.hass.states.is_state(sensor, "on"):
                    attrs = {"ms_profile": profile.get(key + "_profile")}
                    if key == "vacation" and profile.get("vacation_priority"):
                        attrs["ms_priority"] = profile["vacation_priority"]
                    break
            preset = self.entry.options.get("presets", {}).get(attrs.get("ms_profile"))
            if preset:
                attrs["ms_temperature"] = preset["temperature"]
            state = self.hass.states.get(climate)
            if state and state.state not in MISSING and state.attributes.get("supported_features", 0) & 1:
                try:
                    value = bounded(attrs.get("ms_temperature", profile["comfort"] if active else profile["eco"]), state.attributes, "min_temp", "max_temp")
                    if state.attributes.get("temperature") != value:
                        await self.hass.services.async_call("climate", "set_temperature", {"entity_id":climate, "temperature":value}, blocking=True)
                except (HomeAssistantError, ValueError, TypeError, KeyError) as exc:
                    LOG.warning("Temperatur für %s: %s", climate, exc)
            eid = profile.get("priority_entity")
            target = self.hass.states.get(eid) if eid else None
            if target and target.state not in MISSING:
                try:
                    option = attrs.get("ms_priority")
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
        vol.Optional("holiday_profile"): str,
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
            state = hass.states.get(climate)
            if not state or state.domain != "climate" or not state.attributes.get("supported_features", 0) & 1:
                raise ValueError("Thermostat mit einzelnem Sollwert erforderlich")
            for key in ("comfort", "eco"):
                bounded(p[key], state.attributes, "min_temp", "max_temp")
            helper = ctl.schedule_entity(p)
            schedule = hass.states.get(helper) if helper else None
            if not schedule or not schedule.attributes.get("editable"):
                raise ValueError("Editierbarer Zeitplanhelfer erforderlich")
            if "priority_entity" in p:
                target = hass.states.get(p["priority_entity"])
                if not target:
                    raise ValueError("Prioritätsentität fehlt")
                p["priority"] = priority_value(target, p.get("priority"))
            for key, domains in (("holiday", ("binary_sensor.",)), ("vacation", ("binary_sensor.", "input_boolean."))):
                if key in p and not p[key].startswith(domains):
                    raise ValueError("Unzulässiger Sensor")
            values[climate] = p
    except (ValueError, KeyError, TypeError) as exc:
        connection.send_error(msg["id"], "invalid_profile", str(exc))
        return
    hass.config_entries.async_update_entry(ctl.entry, options={**ctl.entry.options,"profiles": values})
    await ctl.apply(climate)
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
            for key, item in proposed.items():
                if not isinstance(item["name"], str) or not item["name"].strip() or not isfinite(float(item["temperature"])):
                    raise ValueError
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
    registry = er.async_get(hass)
    mapping = {e.unique_id:e.entity_id for e in registry.entities.values() if e.platform=="schedule" and e.domain=="schedule"}
    connection.send_result(msg["id"], {"presets":presets,"entities":mapping})


async def async_setup(hass, config):
    await hass.http.async_register_static_paths([StaticPathConfig("/modern_schedule_assets", str(Path(__file__).parent / "frontend"), False)])
    ws.async_register_command(hass, settings)
    async def apply_room(call):
        ctl = hass.data.get(DOMAIN)
        if ctl:
            await ctl.apply(call.data["climate"])
    hass.services.async_register(DOMAIN, "apply_room", apply_room, schema=vol.Schema({vol.Required("climate"): cv.entity_id}))
    ws.async_register_command(hass, profiles)
    ws.async_register_command(hass, configure)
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
    await panel_custom.async_register_panel(hass, frontend_url_path="modern-schedule", webcomponent_name="modern-schedule-panel", sidebar_title="Modern-Schedule", sidebar_icon="mdi:calendar-clock", module_url="/modern_schedule_assets/panel.js?v=1.1.0", require_admin=True)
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
    ctl.unlisten()
    frontend.async_remove_panel(hass, "modern-schedule")
    return True
