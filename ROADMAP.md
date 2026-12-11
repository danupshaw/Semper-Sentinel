# Semper Sentinel roadmap

## Reliability and compatibility

Verify upgrades from earlier installs, including the original dashboard plugin. Exercise snapshot refresh, stream switching and the larger feed on physical cameras. Check keyboard access, phone layouts and performance with large camera collections.

## Frozen-feed diagnostics

Validate the still-scene indicator and possible-freeze warning against stationary indoor scenes, nighttime noise, camera clock overlays and genuinely stalled sources. Record false warnings and missed freezes before tuning thresholds.

## Design review and refinement

Review everyday tasks on phone, tablet and desktop to identify where the layout or controls feel cumbersome. Initial review findings from the panel and the phone layouts:

- Overview already gives each tile a short status line. Use that space for scene diagnostics so a quiet camera does not acquire another badge.
- Camera Manager hides bulk visibility help until requested. Keep the help next to its controls and check that expanding it preserves the scroll position on touch devices.
- The viewer’s “Camera details” button and tapping the picture both open the larger native feed. Consider labeling the button “Open larger feed” so the destination is clear before tapping.
- On tablets and desktops, check whether long camera names and multi-zone selections wrap cleanly alongside the timing and visibility controls.

## Later · Camera movement

Explore optional pan, tilt and zoom controls for devices that expose those capabilities to Home Assistant.

## Distant idea · Activity-triggered live tiles

Revisit optional sensor-triggered live viewing only if demand warrants it.

## Scope

Semper Sentinel focuses on viewing cameras. Recording, playback timelines, motion highlighting, picture-in-picture and submission to the default Marketplace catalog are outside the current plan.
