# Changelog

## 1.4.1

Version 1.4.1 refines camera viewer and Appearance spacing, adds first-zone grouping, organizes Overview filters and controls, and simplifies Camera Manager visibility actions, counts and favorites.

## 1.4.0

Version 1.4.0 adds Still scene and Possibly frozen snapshot indicators, labels the viewer button “Open larger feed”, and improves wrapping for long camera names and zone selections.

## 1.3.2

Version 1.3.2 restores compact text in mobile dropdowns so selected values fit comfortably inside the controls.

## 1.3.1

Version 1.3.1 keeps the mobile panel header and navigation clear of the status bar and displays camera visibility help directly below its controls.

## 1.3.0

Version 1.3.0 adds a shared zone and category manager, swipe navigation in Focus mode, compact mobile controls and a task-based User Guide.

## 1.2.1

Version 1.2.1 puts zone and category checkboxes in compact dropdown menus with an Add new option, improves field spacing and explains how to fix misplaced camera sources.

## 1.2.0

Version 1.2.0 adds checkbox pickers and Overview filters for zones and custom categories, combines case variants, and clarifies snapshot selection and advanced device grouping.

## 1.1.0

Version 1.1.0 adds overlapping camera Zones, camera notification links with a per-camera test button, and a labeled snapshot while live video connects.

## 1.0.1

Version 1.0.1 makes the video surface a dedicated tap target. Tapping it opens Camera details for the stream currently selected in the viewer.

## 1.0.0

Version 1.0.0 lets you tap the video in the viewer to open the larger Home Assistant feed for the currently selected stream.

## 0.1.11

Version 0.1.11 fixes a blank camera viewer by keeping the live player connected to Home Assistant. Tap or click outside the viewer to close it.

## 0.1.10

Version 0.1.10 adds a camera viewer with a temporary stream selector. Each visit starts with the stream saved in Camera Manager. The User Guide now explains stream choices and screen visibility controls with examples.

## 0.1.9

Version 0.1.9 shows the live entity name beneath each camera, checks more entity names when matching snapshots, and clarifies the screen visibility reset buttons.

## 0.1.8

Version 0.1.8 links standalone snapshots to a uniquely matching camera code and includes them in source selection. Camera Manager opens collapsed. Phone layouts offer Auto or one to three columns.

## 0.1.7

Version 0.1.7 groups camera entities by device, adds separate snapshot and live sources, shares camera names and categories, and supports six mobile columns. View controls collapse and snapshot times can use AM/PM, 24-hour time or stay hidden.

## 0.1.6

Version 0.1.6 keeps the navigation in view as long camera lists scroll, shortens dropdowns and text fields, and puts each camera name on the left with Show by default on the right. Default snapshot refresh sets the interval between still images.

## 0.1.5

Version 0.1.5 adds drag-to-arrange on Overview, pins navigation above every page, clarifies bulk visibility controls and reduces the height of camera search.

## 0.1.4

Version 0.1.4 adds Appearance with independent light and dark palettes. Search Camera Manager by name, area, category or entity ID and choose Phone, Tablet or Desktop beside each camera. Existing visibility selections carry over.

## 0.1.3

Version 0.1.3 fixes the navigation buttons and camera clicks. Select a camera to open its Home Assistant dialog. The navigation row stays beneath the header as you scroll.

Checks before publication: navigation and camera events, integration setup/reload, and a populated browser-preference upgrade from 0.1.2 passed in isolated tests. Live camera playback, scroll positioning, and the installed Marketplace update dialog await verification in Home Assistant.

## 0.1.2

- Convert Dashboard plugin to a config-flow Integration with an automatically registered sidebar panel.
- Bundle existing camera interface, screen profiles and guide; retain default browser storage key.
- Add native-helper-aware local camera proxy fallback and versioned static frontend registration.
- Add integration lifecycle/config-flow checks and migration instructions. No YAML, helpers, entities or dashboard creation needed.

## 0.1.1

- Add Settings view with independent small, medium and large screen camera visibility overrides, inheritance and bulk controls.
- Apply profiles automatically on viewport resize; keep existing local preferences.
- Clarify visual card-picker installation; native dashboard YAML is optional.
- Defer frozen upstream feed detection to 0.2.0 and PTZ until after 1.0.0; remove motion and picture-in-picture from scope.
- Distinguish intentionally canceled snapshot requests from timeouts; prevent live focus opening in Paused mode.

## 0.1.0

Initial early release: discovery, camera wall, camera manager, live focus, browser-local preferences, request retry/status, compact and grouped views, and user guide. Live HA validation pending.
