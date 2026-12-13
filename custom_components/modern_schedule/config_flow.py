"""Set up the heating schedule panel."""
try:
    import probatio as vol
except ImportError:  # Older Home Assistant Core versions
    import voluptuous as vol
from homeassistant import config_entries


class ScheduleFlow(config_entries.ConfigFlow, domain="modern_schedule"):
    VERSION = 1

    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id("modern_schedule")
        self._abort_if_unique_id_configured()
        if user_input is not None:
            return self.async_create_entry(title="Modern-Schedule", data={})
        return self.async_show_form(step_id="user", data_schema=vol.Schema({}))
