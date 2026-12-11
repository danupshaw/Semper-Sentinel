"""Shared camera labels stored with the integration's config entry."""
import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import callback

DOMAIN = "semper_sentinel"


@websocket_api.websocket_command({vol.Required("type"): DOMAIN + "/catalog"})
@callback
def read_catalog(hass, connection, msg):
    entries = hass.config_entries.async_entries(DOMAIN)
    connection.send_result(msg["id"], entries[0].options.get("labels", {}) if entries else {})


@websocket_api.websocket_command({
    vol.Required("type"): DOMAIN + "/label",
    vol.Required("camera"): vol.All(str, vol.Length(min=1, max=255)),
    vol.Optional("if_missing", default=False): bool,
    vol.Required("field"): vol.In(("name", "category", "parent", "zones", "categories")),
    vol.Required("value"): vol.All(str, vol.Length(max=255)),
})
@websocket_api.require_admin
@callback
def write_label(hass, connection, msg):
    entries = hass.config_entries.async_entries(DOMAIN)
    if not entries:
        connection.send_error(msg["id"], "not_found", "Integration is not configured")
        return
    entry = entries[0]
    labels = dict(entry.options.get("labels", {}))
    key = msg["camera"]
    if msg["if_missing"] and msg["field"] in labels.get(key, {}):
        connection.send_result(msg["id"], labels)
        return
    labels[key] = {**labels.get(key, {}), msg["field"]: msg["value"].strip()}
    hass.config_entries.async_update_entry(entry, options={**entry.options, "labels": labels})
    connection.send_result(msg["id"], labels)
    hass.bus.async_fire("semper_sentinel_labels_updated")


def register(hass):
    websocket_api.async_register_command(hass, read_catalog)
    websocket_api.async_register_command(hass, write_label)
