"""Semper Sentinel — local camera viewing panel."""
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

DOMAIN = "semper_sentinel"
VERSION = "0.1.10"
PANEL_PATH = "semper-sentinel"
STATIC_URL = f"/semper_sentinel_static/{VERSION}/semper-sentinel.js"


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    """Initialize registration state without creating devices or entities."""
    from .catalog import register

    register(hass)
    hass.data.setdefault(DOMAIN, {"static_registered": False, "panel_registered": False})
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Register the bundled sidebar panel for the single config entry."""
    runtime = hass.data.setdefault(DOMAIN, {"static_registered": False, "panel_registered": False})
    if not runtime["static_registered"]:
        path = Path(__file__).parent / "frontend" / "semper-sentinel.js"
        await hass.http.async_register_static_paths(
            [
                StaticPathConfig(STATIC_URL, str(path), cache_headers=False),
                StaticPathConfig(
                    "/semper_sentinel_static/icon.png",
                    str(Path(__file__).parent / "brand" / "icon.png"),
                    cache_headers=False,
                ),
            ]
        )
        runtime["static_registered"] = True
    if not runtime["panel_registered"]:
        await panel_custom.async_register_panel(
            hass=hass,
            frontend_url_path=PANEL_PATH,
            webcomponent_name="semper-sentinel-panel",
            module_url=STATIC_URL,
            sidebar_title="Semper Sentinel",
            sidebar_icon="mdi:cctv",
            require_admin=True,
            embed_iframe=False,
        )
        runtime["panel_registered"] = True
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Remove the panel without affecting cameras or browser preferences."""
    runtime = hass.data.get(DOMAIN, {})
    if runtime.get("panel_registered"):
        frontend.async_remove_panel(hass, PANEL_PATH)
        runtime["panel_registered"] = False
    return True
