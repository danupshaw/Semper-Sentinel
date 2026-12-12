# Semper Sentinel

<img src="custom_components/semper_sentinel/brand/icon.png" alt="Semper Sentinel fox with blue binoculars" width="128" height="128">

Version 1.4.1 refines camera viewer and Appearance spacing, adds first-zone grouping, organizes Overview filters and controls, and simplifies Camera Manager visibility actions, counts and favorites.

Semper Sentinel deliberately offers fewer features than Frigate to keep its footprint light. It focuses on viewing the cameras already in Home Assistant.

A snapshot-first, local camera viewing dashboard for Home Assistant. No NVR, recording, external service, helpers, or additional entities.

> ⚠️ **Important:** This is an independently maintained community project provided without warranty or guaranteed support. Install and use it at your own risk. Please review the Disclaimer, Warranty, and Support section before proceeding.

## Install through Marketplace

1. In Marketplace, open **Custom repositories**.
2. Add `https://github.com/danupshaw/Semper-Sentinel` as an **Integration**, not a Dashboard.
3. Download **1.4.1** (or the newest integration release) and restart Home Assistant.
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

- Choose **Arrange cameras** on Overview, drag a handle or use the arrows, then choose **Done arranging**. Camera Manager uses the same saved order.
- Camera discovery, snapshot wall, live focus, all-live, eco and pause modes.
- Normal/compact layout, automatic or 1–6 columns, favorites and area/custom grouping.
- Camera Manager: visibility defaults, rename, reorder, category, refresh intervals, focus rotation.
- Camera Manager includes search and per-camera screen checkboxes for phone (under 600 CSS px), tablet (600–1023 px) and desktop (1024 px and above). New cameras inherit defaults.
- Appearance includes four palettes, separate light and dark choices, live previews and automatic switching with Home Assistant.
- Browser-local preferences per user, origin and settings ID. No server-side sync.
- At most two concurrent snapshot requests, retained last good images, age/error indicators and background suspension.
- Live viewing uses HA native picture-entity card helpers if loaded, otherwise the local camera MJPEG proxy where supported. Open camera details for the native viewer if the inline stream is unavailable.
- User Guide, no external dependencies or assets.

## Limitations

Initial integration release; real HA installation and live camera testing are still required. Native live helpers may not be present on a freshly loaded standalone panel; camera proxy compatibility and fullscreen vary by camera/browser. MJPEG fallback may not provide audio or the same quality as native HLS/WebRTC. Snapshot age reflects fetch success, not frame capture time. Snapshot diagnostics compare small image samples. A still scene is informational. A possible freeze also requires a repeated source modification time. Open the live feed to investigate. PTZ is deferred until after 1.0.0. Motion highlighting and picture-in-picture are out of scope.

## Development

The integration lives in `custom_components/semper_sentinel/`. The panel JavaScript is bundled in its frontend folder. Run `node --check custom_components/semper_sentinel/frontend/semper-sentinel.js`, `node tests/smoke.cjs`, and `python tests/test_integration.py`. The lifecycle test uses mocked HA APIs; it is not a real HA instance test.

## Marketplace update notes

For a Marketplace update, open **Settings → Updates** in Home Assistant and select the pending update. The release summary gives the new version, what changed, and any steps you need to take. Each future Marketplace release will include the same versioned summary in this README.

## ⚠️ Disclaimer, Warranty, and Support

This project is independently developed and maintained on a voluntary basis. It is made available to the community in the hope that others will find it useful.

### No Warranty

This software is provided **"as is" and "as available," without warranty of any kind, either express or implied.** No guarantees are made regarding its functionality, reliability, stability, security, compatibility, performance, or continued development.

Installation and use of this software are entirely at your own risk.

### User Responsibility

By choosing to install or use this software, you assume responsibility for maintaining, troubleshooting, and recovering your own Home Assistant installation.

Users are strongly encouraged to maintain current backups before installing, updating, or modifying this software.

To the fullest extent permitted by applicable law, the developer assumes no responsibility or liability for data loss, system instability, configuration changes, service interruptions, incompatibilities, or other damages resulting from the installation, use, update, or removal of this software.

### Support and Bug Reporting

Bug reports, feature requests, constructive feedback, and community contributions are welcomed and encouraged. Please submit these through the repository's GitHub Issues section.

While I genuinely want to help users resolve problems and improve the software, my availability to provide support is limited by my professional and personal commitments.

Support is provided on a voluntary, best-effort basis. No guarantee is made regarding:

- Responses to reported issues or support requests.
- Timelines for investigating or resolving problems.
- Availability of bug fixes or software updates.
- Compatibility with future Home Assistant releases.
- Continued maintenance or development.
- The ability to repair or restore affected Home Assistant installations.

Users should be prepared to independently troubleshoot and resolve problems that may arise.

I appreciate your understanding, patience, and willingness to contribute to making this project better for everyone.

— Dan Upshaw

## License

No distribution license has been selected. Public access does not grant a general redistribution license.
