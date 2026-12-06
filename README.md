# Semper Sentinel

**Version 0.1.2 · Early integration release**

A snapshot-first, local camera viewing dashboard for Home Assistant. No NVR, recording, external service, helpers, or additional entities.

## Install through Marketplace

1. In Marketplace, open **Custom repositories**.
2. Add `https://github.com/danupshaw/Semper-Sentinel` as an **Integration**, not a Dashboard.
3. Download **0.1.2** (or the newest integration release) and restart Home Assistant.
4. Open **Settings > Devices & Services > Add integration** and search for **Semper Sentinel**. Confirm setup.
5. Open **Semper Sentinel** in your sidebar. No dashboard or YAML is required.

Requires Home Assistant 2026.11 or newer (same baseline as Battery Buddy). The sidebar panel is administrator-only in this initial release. No server-side camera configuration is changed.

## Upgrading from 0.1.0 or 0.1.1 (dashboard plugin)

This release changes Marketplace category, so a normal update of the old dashboard card is not recommended.

- If previously added as Dashboard, first remove any old Semper Sentinel cards from dashboards you created (do not delete unrelated dashboards).
- Uninstall the old Dashboard package from Marketplace and remove its custom repository registration if it remains. Remove only its old JavaScript resource if still registered.
- Add the same repository as **Integration** and follow the installation steps above.
- Browser-local camera preferences and screen profiles use the same storage key for the same HA user, origin and default settings ID. Do not clear browser site data if you want to retain them. Non-default settings IDs used by older cards are not automatically merged.

If you have not installed the old dashboard plugin, skip migration.

## Features

- Camera discovery, snapshot wall, live focus, all-live, eco and pause modes.
- Normal/compact layout, automatic or 1–6 columns, favorites and area/custom grouping.
- Camera Manager: visibility defaults, rename, reorder, category, refresh intervals, focus rotation.
- Settings: independent visibility overrides for small (under 600 CSS px), medium (600–1023 px) and large (1024 px and above) screen profiles. Use default / Always show / Always hide. New cameras inherit defaults.
- Browser-local preferences per user, origin and settings ID. No server-side sync.
- At most two concurrent snapshot requests, retained last good images, age/error indicators and background suspension.
- Live viewing uses HA native picture-entity card helpers if loaded, otherwise the local camera MJPEG proxy where supported. Open camera details for the native viewer if the inline stream is unavailable.
- User Guide, no external dependencies or assets.

## Limitations

Initial integration release; real HA installation and live camera testing are still required. Native live helpers may not be present on a freshly loaded standalone panel; camera proxy compatibility and fullscreen vary by camera/browser. MJPEG fallback may not provide audio or the same quality as native HLS/WebRTC. Snapshot age reflects fetch success, not frame capture time. Frozen-frame investigation is scheduled for 0.2.0. PTZ is deferred until after 1.0.0. Motion highlighting and picture-in-picture are out of scope.

## Development

The integration lives in `custom_components/semper_sentinel/`. The panel JavaScript is bundled in its frontend folder. Run `node --check custom_components/semper_sentinel/frontend/semper-sentinel.js`, `node tests/smoke.cjs`, and `python tests/test_integration.py`. The lifecycle test uses mocked HA APIs; it is not a real HA instance test.

## License

No distribution license has been selected. Public access does not grant a general redistribution license.
