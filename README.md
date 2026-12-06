# Semper Sentinel

**Version 0.1.1 · Early release**

A local, snapshot-first camera dashboard for Home Assistant. No recording, NVR, external service, or additional integration required.

## Install through Marketplace (custom repository)

1. Open Marketplace (formerly HACS), open the three-dot menu, and choose **Custom repositories**.
2. Enter https://github.com/danupshaw/Semper-Sentinel and select **Dashboard** (called Plugin in some versions).
3. Open Semper Sentinel and download it. If no numbered release is available, select main / latest default branch.
4. Reload the browser. Open an existing dashboard or create a new one in Settings > Dashboards (enable sidebar visibility if desired).
5. Enter edit mode, choose **Add card**, search for **Semper Sentinel**, select the card and save. The default card has built-in Overview, Camera Manager, Settings and User Guide tabs. No hand-written YAML is necessary; the card picker may present its default configuration in the code editor.

For a full-width dedicated dashboard, choose a panel view containing only this card. Marketplace installs the card resource, not a new dashboard or sidebar panel. A separate backend integration is not required.

Optional manual configuration:

```yaml
type: custom:semper-sentinel
title: Semper Sentinel
settings_id: default
```

For native dashboard tabs, create panel views using `view: overview`, `view: manager`, `view: settings` and `view: guide`, with `hide_tabs: true` and the same `settings_id`.

## Screen-size settings

Camera Manager establishes the default camera list. Settings allows each camera to independently **Use default**, **Always show** or **Always hide** for each screen profile:

| Profile | Browser viewport width |
|---|---|
| Small / phone | Below 600 CSS px |
| Medium / tablet | 600–1023 CSS px |
| Large / desktop | 1024 CSS px and above |

The active profile updates when the browser changes width or rotates. Use defaults resets the overrides for discovered cameras in that profile. New cameras inherit their default visibility; existing 0.1.0 selections are preserved. Profiles are per browser/user/settings ID, not centrally shared across devices. The favorites filter further narrows the active camera list.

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

This is an initial, not yet live-tested release. Snapshot availability, live streaming, area metadata and fullscreen depend on HA, browser and the camera integration. A successful snapshot request does not prove the upstream camera generated a fresh frame. All-live can be resource intensive. Upstream frozen-frame detection is planned for 0.2.0; PTZ is deferred until after 1.0.0. See ROADMAP.md. Settings are not server-side. Test with a small number of cameras first.

## Development

The standalone JavaScript file is the installed artifact. Run `node --check semper-sentinel.js` and `node tests/smoke.cjs`. Marketplace can install main directly; releases attach the root JavaScript file. No build dependencies.

## License

No license has been selected yet; public availability does not grant a general redistribution license.
