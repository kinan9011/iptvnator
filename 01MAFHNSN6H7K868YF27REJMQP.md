---
id: 01MAFHNSN6H7K868YF27REJMQP
title: "Step 0: Tizen 4 support committed on its own branch"
status: in-progress
ready: true
creator: Kinan
assignee: Kinan
goal: "The Tizen 4 work is committed and pushed on feat/tv-tizen-4-support and runs on Chromium 56 without the 6 bug hunt defects, ready as the base for JA5EC1 and the three phases."
context: |-
  Tizen 4.0 (Chromium 56) support sits uncommitted on master.
  Phases 1-3 build on it, so commit it first.
  Copied from Kanzo iptvnator#211 (created 2026-11-14). Plan file linked from Kanzo #211 (/home/kinan/.claude/plans/the-app-now-works-cozy-cherny.md) is not on this machine as of 2026-12-22; this ticket holds the full task text.
definition-of-done: "Branch feat/tv-tizen-4-support holds a commit 'feat(tv): support Samsung Tizen 4.0 (Chromium 56)' with all the work, including .claude/settings.json, .gitignore and CLAUDE.md"
tags:
  - tv
  - tizen
  - git
blocked-by: []
related: []
commits: []
created-at: 2026-12-22T18:54:30Z
updated-at: 2026-12-22T21:41:42Z
updated-by: Kinan
claimed-by: "DZQ75T-449023"
claimed-at: 2026-12-22T21:30:19Z
outcome-what: "Round 1: committed Tizen 4.0 (Chromium 56) support (753fd0a4c, 8647810ee) and pushed it. Round 2: fixed all 6 bug hunt findings in 6d6bf51ad (not pushed): list measurement without grid or :focus-within; no Element.scrollTo; shims for scrollIntoView options, focus preventScroll and :focus-within; no-grid layout fallbacks matching the grid; abort ends body reads. Added build-check bans, regression tests, docs and .changes/tv-tizen-4.md."
outcome-why: "The Tizen 4 work is the base for JA5EC1 and the three phases; in real Chromium 56 lists did not window or page, settings reported false save errors, and focus, layout and timeouts misbehaved, while every existing check passed."
outcome-resolves: "DoD 1-2 as in round 1 (the pushed branch does not yet hold 6d6bf51ad). DoD 3-8: see proofs; each reproduced before and verified after in Chromium 56.0.2924 against the mock servers. TV test/lint/typecheck/verify-build pass uncached; tv-e2e 295 passed, 1 skipped, 1 failed (tmdb-person.e2e.ts:545, fails the same on 8647810ee). Checked: error paths (abort before headers, after headers, after body; failed reads remove listeners), unusual input (short and empty lists, nested and fixed scrollers, several widths), concurrency (parallel fetches keep their own listeners); permissions: no new trust of outside data. Not checked: real Tizen 4 TV, video playback, Stalker/M3U in Chromium 56."
question: ""
round: 2
back-from: human
back-by: person
back-count: 1
---

## Steps (from Kanzo iptvnator#211)

- [x] Reproduce findings 1-6 in Chromium 56.0.2924 against the built bundle and mock servers
- [x] Measure lists without grid and without :focus-within selector (virtual-collection)
- [x] Replace Element.scrollTo with scrollTop; shim scrollIntoView options and focus preventScroll in legacy-polyfills
- [x] :focus-within: build-time twin rules plus attribute shim
- [x] Make legacy-layout.css match every grid and display:contents rule
- [x] Abort/timeout ends the body read in the fetch shim
- [x] Static checks in build-check.mjs, regression tests, docs and .changes note
- [x] Verify in Chromium 56, run all checks, commit

- `git checkout -b feat/tv-tizen-4-support`
- `git add -A` (everything, including `.claude/settings.json`, `.gitignore`, `CLAUDE.md`), then commit `feat(tv): support Samsung Tizen 4.0 (Chromium 56)`
- `git checkout -b feat/tv-scale-remote-nav`
- Save the plan to `.plans/2026-11-14-tv-tizen4-scale-nav.md`

## Progress

- **2026-12-22 19:04 · Kinan** — 2026-12-22: master synced to 4gray cb9293dd8 and pushed; branch rebased, TV test/lint/typecheck/verify-build pass on Node 24. Branch NOT pushed: agents:validate fails because the jaira block makes AGENTS.md (338 lines, max 200) and CLAUDE.md (195, max 30) too long. Local tag backup/tizen4-pre-sync holds the pre-rebase commit.
- **2026-12-22 19:06 · Kinan** — 2026-12-22: feat/tv-tizen-4-support pushed. jaira block left out of the commit (agents:validate line limits); it stays as an uncommitted edit in AGENTS.md and CLAUDE.md.
- **2026-12-22 20:15 · Kinan** — decision (Kinan 2026-12-22): Work lands on the fork's master first; single pieces may go to 4gray/iptvnator later. Do not rewrite the pushed commit: when an upstream PR is made, a clean branch leaves out .claude/settings.json, .gitignore and the CLAUDE.md section. The lost plan file is not restored: every ticket gets a fresh plan in pre-process. No shared branch feat/tv-scale-remote-nav: every ticket gets its own branch.
- **2026-12-22 20:36 · Kinan** — teamlead 2026-12-22: this ticket's branch is feat/tv-tizen-4-support (its name has no handle), checked out in the main directory /home/rukawa/projects/iptvnator, HEAD 8647810ee. Work there; no new worktree or branch. The code is already committed and pushed; what is left is the lanes: outcome, bug hunt on the head commit, review.
- **2026-12-22 20:45 · Kinan** — bughunt: change: blocker: libs/tv/ui/src/virtual-collection.tsx:87 and :97 - class: DOM/CSSOM features newer than Chromium 56 inside the list measurement; :not(:focus-within) in querySelector throws SyntaxError (needs 60), and behind it getComputedStyle().gridTemplateColumns is undefined so .split throws (needs 57). measure() dies on every frame, in every grid and channel list; the window and paging then only move through arrow-key handlers. Examples: Movies with a large source stays at data-loaded=60 however far main is scrolled; go down to item 84, open it, press Back, scroll to top: first rendered card is index 60 at y=4556, everything above is blank. Fixing only :87 exposes :97; without grid the legacy flex layout has no gridTemplateColumns, rowGap or gridAutoRows to read, so columns and gap need another source. verify-build passes because it scans neither. change because this ticket lets this engine in (tizen/config.xml:12, vite.config.ts:74); the called lines themselves are older. ran: dist/apps/tv bundle in Chromium 56.0.2924 (snapshot 433062) at 1920x1080 against the repo's mock servers
- **2026-12-22 20:45 · Kinan** — bughunt: change: blocker: libs/tv/feature/src/catalog-order.tsx:30, also favorites.tsx:37 and :103 - class: Element.scrollTo, which needs Chromium 61, is undefined on Chromium 56 and throws TypeError after the state was already saved. Examples: change 'Sort by' to Title: the order is saved and applied, but the page shows 'Sort order was not saved. Free TV storage and retry.'; change the Favorites source filter: 'Favorite filter was not saved', and focus restore is skipped; switch the Favorites type tab: uncaught TypeError, scroll position not reset. build-check.mjs does not scan for it. change because this ticket lets this engine in (tizen/config.xml:12, vite.config.ts:74); the called lines themselves are older. ran: dist/apps/tv bundle in Chromium 56.0.2924 (snapshot 433062) at 1920x1080 against the repo's mock servers
- **2026-12-22 20:45 · Kinan** — bughunt: change: libs/tv/ui/src/focus.ts:93,159,198 - class: options objects Chromium 56 ignores; scrollIntoView({block:'nearest'}) is read as true and always aligns to the top (needs 61), focus({preventScroll}) still scrolls (needs 64); also virtual-collection.tsx:211,212,245,261, programme-guide.tsx:115,116,128, horizontal-rail.tsx:65,66, select.tsx:138, settings-navigation.ts:168. Example: each ArrowDown in Movies jumps the focused row to the top edge and cuts off its first 17px (card top y=-17) although it was already visible. change because this ticket lets this engine in (tizen/config.xml:12, vite.config.ts:74); the called lines themselves are older. ran: dist/apps/tv bundle in Chromium 56.0.2924 (snapshot 433062) at 1920x1080 against the repo's mock servers; isolated probe: scrollTop 850 with the target visible becomes 1000
- **2026-12-22 20:45 · Kinan** — bughunt: change: apps/tv/src/theme.css:167,197,198,238,1331 and focus.css:43,191-198 - class: CSS :focus-within rules (needs Chromium 60) with no fallback in legacy-layout.css. Example: focus the side rail with the remote: .nav-label opacity stays 0, so the nine menu entries are icons without names; only pointer mode (.rail-open) shows them. By reading, not run: a focused checkbox loses its row highlight (.check:focus-within) while focus.css removes its own box-shadow, leaving only the scale; unfocused cards are not dimmed. change because this ticket lets this engine in (tizen/config.xml:12, vite.config.ts:74); the called lines themselves are older. ran: dist/apps/tv bundle in Chromium 56.0.2924 (snapshot 433062) at 1920x1080 against the repo's mock servers
- **2026-12-22 20:45 · Kinan** — bughunt: change: apps/tv/src/legacy-layout.css:41-45,91-93,136-139 - class: the no-grid fallback does not match the grid it replaces. Examples: .live-layout is 57% / 36px gap in theme.css:990 (60% / 18px under 900px) but 38% / 42px (42% under 900px) here, so the browse pane is 635px instead of about 953px and category and channel names are cut ('All chan...', 'Gislason - S...'); .settings-screen display:contents (settings.css:16, needs 65) has no fallback, so .settings-screen is 1532px tall inside main with overflow:hidden, the tab list and panel no longer scroll on their own and the header moves off screen; everything stays reachable by remote focus. Not covered at all: .diagnostics-facts (settings.css:120) falls to one column, .tv-up-next__placeholder (up-next.css:63) is not centred (read). ran: dist/apps/tv bundle in Chromium 56.0.2924 (snapshot 433062) at 1920x1080 against the repo's mock servers
- **2026-12-22 20:45 · Kinan** — bughunt: change: apps/tv/src/legacy-polyfills.ts:92-103 - class: abort or timeout after the response headers have arrived; the fetch shim removes its abort listener once headers resolve, so a stalled body never settles. The comment admits a body read is not interrupted, but the effect is that the timeout in libs/tv/data-access/src/transport.ts:35 and the reads in direct-transport.ts:35 and direct-probe.ts:49 no longer end the wait. Example: server sends headers plus half a JSON body and stops; abort at 1.5s; response.json() is still pending 6.5s after the abort with signal.aborted=true. ran: that request against a local stalling server in Chromium 56 with the shim loaded; the effect on the app's callers is read, not run
- **2026-12-22 20:45 · Kinan** — hunt report: 6 findings, all change, 2 of them blockers, all as notes on REJMQP; 0 pre-existing | 22 files read (first hunt): code, config, CSS and tests whole, the docs, PRODUCT.md, READMEs, CLAUDE.md and .gitignore as their diff only; also followed the callers in libs/tv/ui, libs/tv/feature and libs/tv/data-access | not checked: a real Tizen 4 TV, video playback, Stalker and M3U sources, series episodes, phone setup, 1280px and 900px widths; desktop Chromium 56 stands in for the TV engine. Frame slip: the hunter saw the full ticket text once, before reading the hunt rules, and did not use it for the findings
- **2026-12-22 20:45 · Kinan** — bughunt: done at 8647810ee - 6 findings (6 change, 0 pre-existing) in 22 modules, first hunt; concurrency, error paths, input, permissions checked; files: .claude/settings.json .gitignore CLAUDE.md apps/tv/PRODUCT.md apps/tv/README.md apps/tv/build-check.mjs apps/tv/legacy-compat.test.mjs apps/tv/src/build-info.d.ts apps/tv/src/legacy-layout.css apps/tv/src/legacy-polyfills.ts apps/tv/src/legacy-regexp.ts apps/tv/src/main.tsx apps/tv/tizen-package.mjs apps/tv/tizen-package.test.mjs apps/tv/tizen/README.md apps/tv/tizen/config.xml apps/tv/unicode-classes.ts apps/tv/verify-build.mjs apps/tv/vite.config.ts docs/architecture/tv-application.md docs/development/tv-development.md libs/tv/data-access/src/transport.ts
- **2026-12-22 20:45 · Kinan** — Question for Kinan: where do the 6 bug hunt findings of 2026-12-22 get fixed?
Why it is open: this ticket only promised 'committed and pushed, ready as the base'. That is met. But the hunt found 6 defects on Chromium 56, 2 of them blockers, and later tickets already own part of them.
Already owned: column count in virtual-collection.tsx:97 (ZPCHYF DoD 3), scrollIntoView and focus options (ZPCHYF DoD 2), layout fallbacks in legacy-layout.css (JA5EC1).
Owned by nobody: ':not(:focus-within)' in virtual-collection.tsx:87, Element.scrollTo in catalog-order.tsx and favorites.tsx, CSS :focus-within rules, fetch abort during the body read in legacy-polyfills.ts.
1. (Recommended) Fix both blockers and the unowned findings here, including the column count that moves over from ZPCHYF. Scroll/focus options stay in ZPCHYF, layout stays in JA5EC1. The base then works; one more round on this ticket.
2. Fix all 6 here. ZPCHYF and JA5EC1 shrink; this ticket grows well past 'commit the work'.
3. Fix nothing here. Accept the branch as it is and add the unowned findings to ZPCHYF and JA5EC1. Fastest, but the base has broken lists on Tizen 4 until then.
Next step after the answer: options 1 and 2 go back to in-progress, then a new hunt, then review. Option 3 goes to review.
- **2026-12-22 20:45 · Kinan** — report: outcome recorded, no code changed; bug hunt on 8647810ee found 6 change findings, 2 blockers | human, context unknown | open: a person decides where the findings are fixed; model review has not run
- **2026-12-22 20:47 · Kinan** — decision (Kinan 2026-12-22): all 6 bug hunt findings of 8647810ee are fixed in this ticket (option 2). ZPCHYF DoD 2 and 3 and JA5EC1 DoD 2 move here and are superseded there. Why: the base has to work on Chromium 56 before the phases build on it. Fix each finding as its whole class, not only the quoted lines. Checking on the real Tizen 4 TV stays in JA5EC1.
- **2026-12-22 21:19 · Kinan** — round 2 fix notes: (a) Chromium 56 harness: snapshot 433062 segfaults on Debian bookworm (system harfbuzz); it runs in a debian:stretch container under xvfb with docker --init, driven by raw CDP (no awaitPromise; key events only reach a focused page, a fresh unfocused window fires no focus events). (b) :focus-within is one PostCSS twin rule per source rule plus a data attribute, not hand-written fallbacks, so new CSS is covered. (c) diagnostics facts use fixed column counts per breakpoint (5/3/1); flexbox has no auto-fill. (d) Under no display:contents the Settings header cannot move above a connection alert. (e) Vite preview allows one instance per project, so tv-e2e cannot be sharded in one checkout; Playwright headless shell 1259 had to be installed.
- **2026-12-22 21:19 · Kinan** — seen, not fixed (outside the 6 findings): ::placeholder needs Chromium 57, so input::placeholder colours in theme.css:790 and focus.css:33 are ignored on Tizen 4 (cosmetic). .episode-grid rules in legacy-layout.css and the 'episodes' VirtualCollection layout have no caller and no grid rule.
- **2026-12-22 21:30 · Kinan** — tv-e2e apps/tv-e2e/src/tmdb-person.e2e.ts:545 (paged provider choices) fails 3/3 on the unchanged 8647810ee too: not from this change, needs its own look.
- **2026-12-22 21:41 · Kinan** — bughunt: change: libs/tv/ui/src/virtual-collection.tsx:97,122 - class: engines with CSS grid but without the rowGap property (Chromium 57-65); style.rowGap is undefined there, so the row gap counts as 0 for posters and stations; the no-grid branch only covers engines without grid. Example: Chromium 63 (Tizen 5.0): grid-row-gap is 40px, but the poster row step is measured as 423px instead of 463px, so the spacer above 10 rows is 4227px instead of about 4630px. Seen effect is small: scroll anchoring keeps the cards still, but scrollTop loses 40px per row (60 steps of 100px end at 5600, not 6000). No blank area or wrong card seen, so not a blocker. change because config.xml required_version went from 5.5 to 4.0, which lets Tizen 5.0 in; the base doc called it below the minimum. ran: HEAD bundle in Chromium 63.0.3239 (snapshot 508571) at 1920x1080 against the mock servers; stations layout read only

## Definition of Done

- [x] feat/tv-tizen-4-support is pushed and holds the Tizen 4 work, including .claude/settings.json, .gitignore and CLAUDE.md
  proof: commits 753fd0a4c and 8647810ee, HEAD equals origin/feat/tv-tizen-4-support
- [x] The jaira block is in the untracked CLAUDE.local.md; AGENTS.md and CLAUDE.md have no uncommitted change (decision Kinan 2026-12-22)
  proof: git status clean; block in CLAUDE.local.md, excluded in .git/info/exclude
- [x] Lists and grids measure without error on Chromium 56: no :not(:focus-within) selector, and columns and gap are correct without CSS grid; a large Movies list pages while scrolling and shows no blank area after Back (hunt finding 1, decision Kinan 2026-12-22)
  proof: 6d6bf51ad libs/tv/ui/src/virtual-collection.tsx measure(); test libs/tv/testing/virtual-collection.test.ts (failed on 8647810ee with the SyntaxError). RUN in Chromium 56.0.2924 at 1920x1080: Movies loads 540 while scrolling (was 60), after Back from item 84 and scrollTop=0 the first card is index 0, no errors
- [x] Changing the sort order, the Favorites source filter and the Favorites type tab works on Chromium 56 without Element.scrollTo: no false 'not saved' message, focus restored, scroll reset (hunt finding 2, decision Kinan 2026-12-22)
  proof: libs/tv/ui/src/focus.ts scrollPageToTop, used in catalog-order.tsx and favorites.tsx; build-check.mjs bans .scrollTo(. RUN in Chromium 56: sort and Favorites source filter show no alert and keep focus on their control, type tab switches without TypeError; sort scrollTop 0. Tab-switch scroll position itself not measured (same helper)
- [x] scrollIntoView with block nearest and focus with preventScroll behave correctly on Chromium 56, with tests (hunt finding 3, from ZPCHYF, decision Kinan 2026-12-22)
  proof: apps/tv/src/legacy-dom.ts; tests apps/tv/legacy-dom.test.mjs. RUN: Chromium 56 nearest keeps a visible target (scrollTop 800 stays), preventScroll stays 0, arrow keys no longer jump to the top edge; shim compared with native scrollIntoView in modern Chromium on 4000 random nested scrollers, 0 differences
- [x] Every :focus-within style has a working fallback on Chromium 56: side rail labels show on remote focus, focused checkbox rows are highlighted, unfocused cards are dimmed (hunt finding 4, decision Kinan 2026-12-22)
  proof: apps/tv/focus-within-css.ts, legacy-dom.ts installFocusWithin, build-check.mjs twin check. RUN in Chromium 56: rail labels opacity 1 on remote focus, focused checkbox row has the plate, unfocused cards 0.5, attribute cleared when the focused element is removed
- [x] Every 'display: grid' rule in apps/tv/src has a matching fallback in legacy-layout.css, including Live, settings, diagnostics facts and the Up next placeholder (hunt finding 5, from JA5EC1, decision Kinan 2026-12-22)
  proof: apps/tv/src/legacy-layout.css; selector coverage test in apps/tv/legacy-dom.test.mjs. RUN: rects compared Chromium 56 vs modern at 1920, 1280, 900: column widths and positions match, heights differ by text line height only. Movies, Live, Settings, Diagnostics on real pages; station grid, programme guide, About, Up next placeholder as injected markup, not the real screens
- [x] An abort or timeout after the response headers ends the body read on Chromium 56, with a test (hunt finding 6, decision Kinan 2026-12-22)
  proof: apps/tv/src/legacy-fetch.ts; test 'an abort ends the wait for headers and for every body read' in apps/tv/legacy-dom.test.mjs. RUN in Chromium 56 against a stalling server: response.json() rejects with AbortError (was pending)
