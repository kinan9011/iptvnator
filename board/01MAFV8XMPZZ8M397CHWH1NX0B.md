---
id: 01MAFV8XMPZZ8M397CHWH1NX0B
title: "TV: Back to a deep poster list leaves the focused card off screen"
status: backlog
ready: false
creator: Kinan
goal: "After Back from an item, the poster list shows the focused card on screen, however deep the item is."
context: |-
  Open a movie deep in the TV poster list, press Back: the focused card is far above the visible area and stays there.
  Where: libs/tv/ui/src/virtual-collection.tsx:51 and :75 (at commit 6d6bf51ad).
  Measured at 1920x1080: item 300 goes from y=310 to y=-1418 in current Chromium, and from y=292 to y=-1292 in Chromium 56. Item 180 ends at -698 and -632. Item 120 is fine in Chromium 56 but ends at -338 in current Chromium.
  Likely cause (read, not isolated): restoreScroll runs while the spacer above the list still uses the guessed 430px row step. The measured step of about 460px then enlarges the spacer and the position moves.
  How to see it: ArrowDown to the item, click it, press Escape, against the mock servers.
  Found by the bug hunt on REJMQP on 2026-12-22. Not caused by it: a build of cb9293dd8, before that ticket, gives the same numbers in current Chromium. The restore line dates from 7be2393c07 (2026-10-25).
definition-of-done: "After Back from items 120, 180 and 300 of a poster list, the focused card is fully visible in current Chromium and in Chromium 56"
tags:
  - tv
  - navigation
blocked-by: []
related: []
follows: 01MAFHNSN6H7K868YF27REJMQP
commits: []
created-at: 2026-12-22T21:42:13Z
updated-at: 2026-12-22T21:42:13.001Z
updated-by: Kinan
---

# TV: Back to a deep poster list leaves the focused card off screen

## Definition of Done

- [ ] After Back from items 120, 180 and 300 of a poster list, the focused card is fully visible in current Chromium and in Chromium 56
- [ ] A regression test fails before the fix and passes after it

## Options

- [ ] brainstorm
- [ ] planning

## Plan

<Steps, in order — filled in by the pre-process step, or by you.>

## Progress

