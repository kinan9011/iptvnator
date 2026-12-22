---
id: 01MAFHNYEKP8N4ZM6VWG25VGJE
title: "Phase 2: UI scale setting (100/115/130/150%), player excluded"
status: todo
ready: true
creator: Kinan
assignee: Kinan
goal: "The TV user can pick a UI scale of 100/115/130/150% in settings; the player keeps its size."
context: |-
  The TV app has no UI scale setting.
  CSS zoom is ruled out: on Chromium 56 getBoundingClientRect returns unzoomed values inside zoomed content, breaking preview player placement and spatial focus.
  Copied from Kanzo iptvnator#213 (created 2026-11-14). Plan file linked from Kanzo #211 (/home/kinan/.claude/plans/the-app-now-works-cozy-cherny.md) is not on this machine as of 2026-12-22; this ticket holds the full task text.
definition-of-done: "uiScale (default 1) is stored, clamped to [1, 1.15, 1.3, 1.5], and selectable in Appearance settings"
tags:
  - tv
  - tizen
  - ui
  - settings
blocked-by:
  - 01MAFHNWAQ9B9ZH1409MZPCHYF
related: []
commits: []
created-at: 2026-12-22T18:54:34Z
updated-at: 2026-12-22T20:15:41Z
updated-by: Kinan
---

## Work (from Kanzo iptvnator#213)

**Mechanism:** a `--tv-scale` CSS variable with `calc(Npx * var(--tv-scale, 1))`, not CSS `zoom`.

1. **Model:** add `uiScale` (default 1) in `libs/tv/util/src/index.ts`. Clamp it to `[1, 1.15, 1.3, 1.5]` in `hydrateUserData`. Make it optional in `settings-draft.ts`.
2. **Apply:** set `--tv-scale` on `<html>` from an effect in `app.tsx`. This also covers the dialogs portalled to `body`.
3. **CSS codemod:** a one-off scratch script over `apps/tv/src/*.css`. It skips `@media` lines, values ≤2px, and the `.native-player`/`.player-controls` block (`theme.css:1041-1106`). The live overlay does scale.
4. **JS pixel constants** go through a `px(n)` helper:
   - grid rows of 88px
   - programme rows of 100px
   - scroll steps of 80/100/120px
   - the column breakpoints in `virtual-collection.tsx:34-52` (`innerWidth` divided by the scale)
5. **Settings UI:**
   - `settings-preferences.tsx`: add `TvSelect` with `focusKey="settings:uiScale:value"`
   - Appearance panel in `settings.tsx:92-97`
   - subtitle in `settings-navigation.ts:9`
   - optional: phone setup form

E2E: at 1920 and 1280, 130% scales the sidebar about 1.3×, the player size stays the same, and the preview frame still lines up with its placeholder.

## Definition of Done

- [ ] uiScale (default 1) is stored, clamped to [1, 1.15, 1.3, 1.5] and selectable in Appearance settings
- [ ] A build step converts px values to calc(Npx * var(--tv-scale, 1)); the CSS source files are not rewritten (decision Kinan 2026-12-22)
- [ ] The player keeps its size at every scale, and the preview frame lines up with its placeholder (E2E at 1920 and 1280)

## Progress

- **2026-12-22 20:15 · Kinan** — decision (Kinan 2026-12-22): convert px at build time instead of the one-off codemod in work item 3, because rewriting about 500 values would conflict on every upstream sync. The skip rules stay: @media lines, values up to 2px, player blocks. The Chromium 56 fallbacks in legacy-layout.css must scale too. Work item 4 (JS pixel constants) stays.
