"""UI setup for Semper Sentinel."""
from homeassistant import config_entries


class SemperSentinelConfigFlow(config_entries.ConfigFlow, domain="semper_sentinel"):
    """Create one local camera viewing panel."""

    VERSION = 1

    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id("semper_sentinel")
        self._abort_if_unique_id_configured()
        if user_input is not None:
            return self.async_create_entry(title="Semper Sentinel", data={})
        return self.async_show_form(step_id="user")
