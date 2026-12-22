---
id: 01MAFHNSN6H7K868YF27REJMQP
title: "Step 0: commit Tizen 4 work to a branch, start feat/tv-scale-remote-nav"
status: todo
ready: true
creator: Kinan
assignee: Kinan
goal: "The uncommitted Tizen 4 work is committed on its own branch, and the scale/remote-nav work starts on a fresh branch from it."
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
updated-at: 2026-12-22T19:06:30Z
updated-by: Kinan
claimed-by: DZQ75T-3097820
claimed-at: 2026-12-22T19:01:52Z
---

## Steps (from Kanzo iptvnator#211)

- `git checkout -b feat/tv-tizen-4-support`
- `git add -A` (everything, including `.claude/settings.json`, `.gitignore`, `CLAUDE.md`), then commit `feat(tv): support Samsung Tizen 4.0 (Chromium 56)`
- `git checkout -b feat/tv-scale-remote-nav`
- Save the plan to `.plans/2026-11-14-tv-tizen4-scale-nav.md`

## Progress

- **2026-12-22 19:04 · Kinan** — 2026-12-22: master synced to 4gray cb9293dd8 and pushed; branch rebased, TV test/lint/typecheck/verify-build pass on Node 24. Branch NOT pushed: agents:validate fails because the jaira block makes AGENTS.md (338 lines, max 200) and CLAUDE.md (195, max 30) too long. Local tag backup/tizen4-pre-sync holds the pre-rebase commit.
- **2026-12-22 19:06 · Kinan** — 2026-12-22: feat/tv-tizen-4-support pushed. jaira block left out of the commit (agents:validate line limits); it stays as an uncommitted edit in AGENTS.md and CLAUDE.md.
