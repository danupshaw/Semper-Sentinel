"""Isolated integration lifecycle test with minimal HA API doubles."""
import asyncio
import importlib.util
import pathlib
import sys
import types
import unittest
from unittest.mock import AsyncMock, Mock

ROOT = pathlib.Path(__file__).resolve().parents[1] / "custom_components" / "semper_sentinel"


class ConfigFlow:
    def __init_subclass__(cls, domain=None, **kwargs):
        super().__init_subclass__(**kwargs)
        cls.domain = domain

    async def async_set_unique_id(self, unique_id):
        self.unique_id = unique_id

    def _abort_if_unique_id_configured(self):
        pass

    def async_show_form(self, **kwargs):
        return {"type": "form", **kwargs}

    def async_create_entry(self, **kwargs):
        return {"type": "create_entry", **kwargs}


def module(name, **attrs):
    mod = types.ModuleType(name)
    mod.__dict__.update(attrs)
    sys.modules[name] = mod
    return mod


frontend = types.SimpleNamespace(async_remove_panel=Mock())
panel_custom = types.SimpleNamespace(async_register_panel=AsyncMock())
module("homeassistant", config_entries=types.SimpleNamespace(ConfigFlow=ConfigFlow))
module("homeassistant.components", frontend=frontend, panel_custom=panel_custom)
module("homeassistant.components.http", StaticPathConfig=lambda *args, **kwargs: (args, kwargs))
module("homeassistant.config_entries", ConfigEntry=object)
module("homeassistant.core", HomeAssistant=object)


def load(filename):
    spec = importlib.util.spec_from_file_location(filename, ROOT / (filename + ".py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class Lifecycle(unittest.IsolatedAsyncioTestCase):
    async def test_setup_unload_reload(self):
        integration = load("__init__")
        hass = types.SimpleNamespace(data={}, http=types.SimpleNamespace(async_register_static_paths=AsyncMock()))
        entry = object()
        from unittest.mock import patch
        integration.__package__ = "test_sentinel"
        with patch.dict(sys.modules, {"test_sentinel.catalog": types.SimpleNamespace(register=Mock())}):
            self.assertTrue(await integration.async_setup(hass, {}))
        self.assertTrue(await integration.async_setup_entry(hass, entry))
        self.assertTrue(await integration.async_setup_entry(hass, entry))
        self.assertEqual(hass.http.async_register_static_paths.await_count, 1)
        self.assertEqual(panel_custom.async_register_panel.await_count, 1)
        args = panel_custom.async_register_panel.await_args.kwargs
        self.assertEqual(args["webcomponent_name"], "semper-sentinel-panel")
        self.assertEqual(args["frontend_url_path"], "semper-sentinel")
        self.assertTrue(args["require_admin"])
        self.assertTrue(await integration.async_unload_entry(hass, entry))
        frontend.async_remove_panel.assert_called_once_with(hass, "semper-sentinel")
        self.assertTrue(await integration.async_setup_entry(hass, entry))
        self.assertEqual(hass.http.async_register_static_paths.await_count, 1)
        self.assertEqual(panel_custom.async_register_panel.await_count, 2)

    async def test_config_flow(self):
        flow = load("config_flow").SemperSentinelConfigFlow()
        self.assertEqual((await flow.async_step_user())["type"], "form")
        self.assertEqual((await flow.async_step_user({}))["title"], "Semper Sentinel")
        self.assertEqual(flow.unique_id, "semper_sentinel")


if __name__ == "__main__":
    unittest.main()
