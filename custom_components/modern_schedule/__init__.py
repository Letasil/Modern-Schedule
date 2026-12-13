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
        if not new or new.state in MISSING:
            return
        recovered = not old or old.state in MISSING
        for climate, profile in self.profiles.items():
            if eid == self.schedule_entity(profile) or (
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
                    value = priority_value(target, attrs.get("ms_priority", profile["priority"]))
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
            values[climate] = p
    except (ValueError, KeyError, TypeError) as exc:
        connection.send_error(msg["id"], "invalid_profile", str(exc))
        return
    hass.config_entries.async_update_entry(ctl.entry, options={"profiles": values})
    await ctl.apply(climate)
    connection.send_result(msg["id"])


async def async_setup(hass, config):
    await hass.http.async_register_static_paths([StaticPathConfig("/modern_schedule_assets", str(Path(__file__).parent / "frontend"), False)])
    ws.async_register_command(hass, profiles)
    ws.async_register_command(hass, configure)
    return True


async def async_setup_entry(hass, entry):
    ctl = Controller(hass, entry)
    await panel_custom.async_register_panel(hass, frontend_url_path="modern-schedule", webcomponent_name="modern-schedule-panel", sidebar_title="Modern-Schedule", sidebar_icon="mdi:calendar-clock", module_url="/modern_schedule_assets/panel.js?v=1.0.0", require_admin=True)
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
