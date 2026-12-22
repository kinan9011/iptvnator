---
id: 01MAFHP0MTYBSHGST8Q19NY11T
title: "Phase 3: remote navigation - wraparound, sidebar return, colour keys"
status: todo
ready: true
creator: Kinan
assignee: Kinan
goal: "The TV app is easy to drive with a remote: wraparound lists, smart sidebar return and colour-key shortcuts, with upstream's focus plate unchanged."
context: |-
  Remote navigation in the TV app: focus is hard to see, lists do not wrap, lost focus falls back to Home, colour keys do nothing.
  Copied from Kanzo iptvnator#214 (created 2026-11-14). Plan file linked from Kanzo #211 (/home/kinan/.claude/plans/the-app-now-works-cozy-cherny.md) is not on this machine as of 2026-12-22; this ticket holds the full task text.
definition-of-done: "Focus ring scales with the UI, and aria-pressed looks different from focus"
tags:
  - tv
  - tizen
  - navigation
  - ui
blocked-by:
  - 01MAFHNYEKP8N4ZM6VWG25VGJE
related: []
commits: []
created-at: 2026-12-22T18:54:37Z
updated-at: 2026-12-22T20:16:06Z
updated-by: Kinan
definition_of_done: All items in the definition-of-done checklist are met; there is no focus ring
dod: All checklist items are met; there is no focus ring
---

## Work (from Kanzo iptvnator#214)

1. **Focus visibility** (`apps/tv/src/theme.css:55-69`):
   - Focus ring: `calc(4px * scale)` outline plus an accent background tint.
   - `aria-pressed` gets a different cue from focus.
   - Keep the rail padding (`theme.css:394-399`) in step with the ring.
   - Follow the iptvnator UI and theme skills.
2. **Wraparound:**
   - horizontal rows (`libs/tv/ui/src/focus.ts:112-122`)
   - sidebar nav
   - settings lists (`settings-navigation.ts:150-162`)
   - the picker (`select.tsx:113-126`)
   - Not catalog grids, because Down at the end loads more.
3. **Smart sidebar return** (`focus.ts`):
   - Left into `aside` focuses the current page's `nav:<view>` item.
   - Lost focus falls back to the first focusable in `main` or the open modal, not to Home (`focus.ts:57,137-140`).
4. **Colour keys:**
   - Register `ColorF0Red` through `ColorF3Blue` in `libs/tv/ui/src/platform.ts:44-55`, and map key codes 403–406 in `libs/tv/util/src/platform.ts`.
   - Red → Search, Green → Favorites, Yellow → Guide (Live if the EPG is off), Blue → Settings.
   - Ignore the keys while a text field or dialog is active.
   - Document the mapping in About and in `docs/development/tv-tizen-validation.md:37`.

Also: update `docs/architecture/tv-application.md` and add the release note `.changes/tv-scale-remote-nav.md`.

## Definition of Done

- [ ] No focus ring: upstream's light focus plate stays, and is checked on Tizen 4 and at 150% UI scale (decision Kinan 2026-12-22)
- [ ] Sidebar and horizontal rows wrap both ways; settings list and picker wrap only from last to first, so Up on the first item still reaches phone setup and the search field (decision Kinan 2026-12-22)
- [ ] Left into the sidebar focuses the current page; lost focus falls back to main or the open modal
- [ ] Colour keys open Search, Favorites, Guide (Live if the EPG is off) and Settings while browsing, and do nothing in fullscreen playback, text fields and dialogs (decision Kinan 2026-12-22)
- [ ] Colour key mapping documented in the app and in tv-tizen-validation.md; tv-application.md updated and release note added

## Progress

- **2026-12-22 20:15 · Kinan** — decision (Kinan 2026-12-22): work item 1 (focus ring) is dropped. Upstream has one focus style without rings, apps/tv/src/focus.css: light plate for focus, tonal fill for selected. Catalog grids still do not wrap. Settings now has a page 'Your remote': the colour key mapping probably belongs there rather than in About.
