# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Orientation

Nx + pnpm monorepo. `apps/web` is the Angular renderer (also PWA), `apps/electron-backend` the Electron main process (SQLite worker, IPC), `apps/tv` a separate Preact client (no Angular/Electron). Shared code lives in `libs/*` behind `@iptvnator/*` aliases.

## graphify

If a graphify knowledge graph exists (graphify-out directory), run `graphify query "<q>"`, `graphify path "<A>" "<B>"` or `graphify explain "<concept>"` before grepping. After code changes run `graphify update .`.
