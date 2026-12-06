# Semper Sentinel

**Version 0.1.0 · Early release**

A local, snapshot-first camera dashboard for Home Assistant. No recording, NVR, external service, or additional integration required.

## Install through Marketplace (custom repository)

1. Open Marketplace (formerly HACS), open the three-dot menu, and choose **Custom repositories**.
2. Enter https://github.com/danupshaw/Semper-Sentinel and select **Dashboard** (called Plugin in some versions).
3. Open Semper Sentinel and download it. If no numbered release is available, select main / latest default branch.
4. Reload the browser. In a new dashboard, add **Custom: Semper Sentinel**, or use a manual card:

```yaml
type: custom:semper-sentinel
title: Semper Sentinel
settings_id: default
```

Use a panel view for the full width. To create two actual dashboard views plus a guide, paste this into the raw configuration editor of a **new empty dashboard**:

```yaml
views:
  - title: Cameras
    path: cameras
    icon: mdi:cctv
    type: panel
    cards:
      - type: custom:semper-sentinel
        view: overview
        hide_tabs: true
        settings_id: default
  - title: Camera Manager
    path: camera-manager
    icon: mdi:cog
    type: panel
    cards:
      - type: custom:semper-sentinel
        view: manager
        hide_tabs: true
        settings_id: default
  - title: User Guide
    path: guide
    icon: mdi:book-open-variant
    type: panel
    cards:
      - type: custom:semper-sentinel
        view: guide
        hide_tabs: true
        settings_id: default
```

If automatic resource registration fails, add the downloaded JS under Settings > Dashboards > Resources as a JavaScript module; use the actual path shown by Marketplace. Do not register it twice.

## Features

- Automatically discovers existing camera entities; new cameras are visible by default.
- Mushroom-inspired, HA-theme-aware cards; auto or 1–6 columns, mobile layout, normal/compact density, area/custom grouping, favorites filter.
- Snapshot, focus, all-live, eco and paused modes. Native HA live picture-entity card, previous/next, browser fullscreen and more-info.
- Camera Manager: show/hide, rename, favorite, reorder, categories, global and per-camera intervals, optional focus rotation.
- Snapshot requests are bounded to two concurrent requests, use a 12-second timeout, retain the last good image, and show success age or request errors. Hidden/background cards pause work.
- Settings are stored in browser localStorage, scoped to HA user and settings_id. They synchronize among cards in the same browser, not across devices. No camera images or credentials are persisted.
- Guide included; no extra packages or external network services.

## Limitations

This is an initial, not yet live-tested release. Snapshot availability, live streaming, area metadata and fullscreen depend on HA, browser and the camera integration. A successful snapshot request does not prove the upstream camera generated a fresh frame. All-live can be resource intensive. The app does not implement actual frozen-frame detection, motion highlighting, PTZ or picture-in-picture. Settings are not server-side. Test with a small number of cameras first.

## Development

The standalone JavaScript file is the installed artifact. Run `node --check semper-sentinel.js` and `node tests/smoke.cjs`. Marketplace can install main directly; releases can attach the root JavaScript file. No build dependencies.

## License

No license has been selected yet; public availability does not grant a general redistribution license.
