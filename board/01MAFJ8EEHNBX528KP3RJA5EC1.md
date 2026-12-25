---
id: 01MAFJ8EEHNBX528KP3RJA5EC1
title: Recheck Tizen 4 layout fallbacks against redesigned TV screens
status: backlog
ready: true
creator: Kinan
assignee: Kinan
goal: "Live, Home, menu and settings lay out correctly without CSS grid or flex gap"
context: |-
  apps/tv/src/legacy-layout.css was written for the old TV screens.
  Upstream redesigned Live, Home, the side menu and settings (synced 2026-12-22).
  Chromium 56 has no CSS grid and no flex gap, so those screens are probably broken on Tizen 4. No automated check detects it.
definition-of-done: Each redesigned screen verified on Chromium 56 or a Tizen 4 TV
tags:
  - tv
  - tizen
blocked-by:
  - 01MAFHNSN6H7K868YF27REJMQP
related: []
commits: []
created-at: 2026-12-22T19:04:41Z
updated-at: 2026-12-22T20:47:52Z
updated-by: Kinan
---

# Recheck Tizen 4 layout fallbacks against redesigned TV screens

## Definition of Done

- [ ] Each redesigned screen verified on Chromium 56 or a Tizen 4 TV
- [-] Every 'display: grid' rule in apps/tv/src has a working fallback in legacy-layout.css, including the three-column Live screen
  proof: moved to REJMQP (decision Kinan 2026-12-22)
- [ ] A short checklist per screen (Live, Home, side menu, settings, guide, About, Up next) is on the ticket for the check on the Tizen 4 TV (decision Kinan 2026-12-22)

## Options

- [ ] brainstorm
- [ ] planning

## Plan

<Steps, in order — filled in by the pre-process step, or by you.>

## Progress
- **2026-12-22 20:15 · Kinan** — decision (Kinan 2026-12-22): this ticket runs directly after Step 0 and before Phase 1. Kinan has a Tizen 4 TV and checks the screens there once per ticket; the agent prepares fixes, package and checklist. Found while reading the code: display: grid is used at about.css:16, programme-guide.css:43, settings.css:120, theme.css:600, 716 and 989, up-next.css:63. No flex gap is used any more. legacy-layout.css still sizes .live-layout as two columns (38%), but upstream made Live three columns.
- **2026-12-22 20:47 · Kinan** — decision (Kinan 2026-12-22): the grid fallbacks in legacy-layout.css are fixed in REJMQP. This ticket keeps the check of every redesigned screen, the checklist for the Tizen 4 TV, and fixes for whatever that check still finds.
