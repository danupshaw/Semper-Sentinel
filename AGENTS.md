# Mandatory shared development standards

The authoritative source is [Upshaw HA Design and Development Standards](https://github.com/danupshaw/Upshaw-HA-design-and-development-standards).

Before any design, development, testing, maintenance or release work, retrieve the current default-branch README, AGENTS.md and all applicable standards from that repository using authenticated access if necessary. Record the exact reviewed commit and declared version in the development handoff or release record. Apply mandatory and relevant conditional requirements; document departures from recommendations. Do not maintain duplicate copies of shared standards here. Project-specific instructions supplement the master standards; only explicitly owner-approved exceptions override them. Disclose conflicts or inability to retrieve the standards; do not assume compliance or publish unverified work. Updating the master does not automatically modify this application.

## Project-specific requirements and source documents

Read these local documents alongside the central standards before starting relevant work. Retain approved project design and architecture; distinguish shipped behavior, approved scope, historical evidence and unapproved roadmap proposals. Where older notes conflict with newer approved decisions, follow the latest approved decision; resolve genuine conflicts with the owner. Do not replace project-specific requirements with generic design defaults.

- [README.md](README.md) and [ROADMAP.md](ROADMAP.md) define the snapshot-first lightweight camera viewer (not an NVR), normal/compact and responsive camera grid layouts, grouping, favorites, larger feed, visibility controls and separate light/dark appearance choices with previews. Preserve approved binocular-fox branding and browser-local camera preferences. Respect the current feature scope.
- Read [DEVELOPMENT.md](DEVELOPMENT.md) for release workflow/validation policy and [CHANGELOG.md](CHANGELOG.md) for current layout refinements and prior corrections.
