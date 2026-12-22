---
id: 01MAFHNWAQ9B9ZH1409MZPCHYF
title: "Phase 1: TV performance fixes for Tizen 4 / Chromium 56"
status: todo
ready: true
creator: Kinan
assignee: Kinan
goal: "The TV app runs without the known Chromium 56 performance and scroll/focus problems; behaviour is unchanged, so no kill switch is needed."
context: |-
  On Tizen 4 the TV app re-renders on every timeupdate, and Chromium 56 lacks scroll/focus options and CSS grid column reporting.
  Copied from Kanzo iptvnator#212 (created 2026-11-14). Plan file linked from Kanzo #211 (/home/kinan/.claude/plans/the-app-now-works-cozy-cherny.md) is not on this machine as of 2026-12-22; this ticket holds the full task text.
definition-of-done: "Playback time is reported through a separate listener at most once per second, subscribed only by player controls and progress display"
tags:
  - tv
  - tizen
  - performance
blocked-by:
  - 01MAFJ8EEHNBX528KP3RJA5EC1
related: []
commits: []
created-at: 2026-12-22T18:54:32Z
updated-at: 2026-12-22T20:47:47Z
updated-by: Kinan
---

## Work (from Kanzo iptvnator#212)

1. **Stop the app re-rendering on every `timeupdate`.**
   - `libs/tv/data-access/src/player.ts:87-90`: report time through a separate listener, at most once per second. Only the player controls and progress display subscribe to it.
   - `libs/tv/feature/src/app.tsx:62-85`: register the listeners once and position the player when `route` or `playing` changes.
   - Add dependency arrays to the effects in `horizontal-rail.tsx:37` and `virtual-collection.tsx:175-205`.
2. **Make scroll and focus options work on Chromium 56.** In `apps/tv/src/legacy-polyfills.ts`, check `'scrollBehavior' in documentElement.style`. If unsupported:
   - patch `scrollIntoView(obj)` to call `scrollIntoViewIfNeeded`
   - patch `focus({preventScroll})` to save and restore the scroll position of scroll ancestors
3. **VirtualCollection without CSS grid:** `virtual-collection.tsx:86` reads `gridTemplateColumns`, which is undefined on Chromium 56. Count the columns by `offsetTop` instead.
4. **RegExp cost:** hoist the `\p{L}\p{N}` regexes in `libs/shared/interfaces/src/lib/title-normalization.util.ts:474` to module level, and add a `Map` cache to the shim in `legacy-polyfills.ts:108-136`.
5. **Live channel list:** in `live-channels.tsx:89`, delay `setSelected` until focus settles for 200 ms.
6. **Catalog memo:** in `xtream.ts:80-118`, memoise the mapped, filtered and sorted array per (kind, category, query, sort) and cache the categories. Also cache categories in `stalker.ts:107-118`.
7. **Small extras:**
   - create date formatters once at module level
   - `use-backend.ts` / `use-library.ts`: set state or write only when the value changed
   - limit `grid-guide-rows.tsx` scroll updates to one per animation frame

Deferred and reported only: splitting storage and stripping `raw`, image resizing, backend paging for Home, virtualising the picker, opaque panels over video.

Checks: `pnpm nx test tv`, tv-tests lint and typecheck, `node apps/tv/verify-build.mjs`.

## Definition of Done

- [ ] Playback time reaches only player controls and progress display, at most once per second; the app does not re-render on timeupdate
- [-] scrollIntoView and focus({preventScroll}) work on Chromium 56 through legacy-polyfills.ts, with tests
  proof: moved to REJMQP (decision Kinan 2026-12-22)
- [-] VirtualCollection counts its columns correctly without CSS grid
  proof: moved to REJMQP (decision Kinan 2026-12-22)
- [ ] Work items 4, 5 and 7 of the ticket are done, or noted as already solved upstream
- [ ] Stalker categories are kept in memory for the session; Xtream category requests are unchanged (decision Kinan 2026-12-22)

## Progress

- **2026-12-22 20:15 · Kinan** — decision (Kinan 2026-12-22): work item 6 shrinks to Stalker category caching (stalker.ts). Xtream is dropped: upstream already caches the sorted list in xtream-order.ts and requests categories with every page on purpose, so labels stay current. The deferred improvements get no tickets now: Kinan tests on the Tizen 4 TV after this phase, and only what is still slow becomes a ticket. Line numbers in the ticket are from 2026-11-14, before the upstream redesign: search again.
- **2026-12-22 20:47 · Kinan** — decision (Kinan 2026-12-22): work items 2 and 3 (scroll/focus options, column count without grid) are done in REJMQP, because its bug hunt found them as defects on Chromium 56. Do not build them again here.
