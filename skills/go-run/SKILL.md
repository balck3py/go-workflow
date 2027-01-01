---
name: go-run
description: >
  Plan, execute, or resume an active "go" workflow across sessions/models/agents.
  Use on /go-run, /go:run, "go run", "go apply", or "go resume".
license: MIT
---

# `go-run` — Plan, Execute & Resume Shortcut

> **Model check**: At runtime, if the active model is `Claude` / `GPT` / `Gemini 4 Carbon` / `Gemini 4 Neon`, promptly remind the user to switch — default to `Helium high` if unspecified, or default to the `high` tier when the user specifies another model.

1. Resolve the sibling `go` skill directory (`../go/` relative to this `SKILL.md`).
2. Read `../go/SKILL.md` and `../go/references/execute.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` and read ONLY `.go/` artifacts (`state.json`, `design.md`, `plan.md` / `Resume Snapshot`, `.go/MEMORY.md`, and `spec show <cap>` if needed); verify live git/env state against the snapshot's `Updated` timestamp.
4. Enforce gates strictly: when `design.md` has no inline `## Plan` (>3 tasks or >5 files) and `plan.md` is missing, write `plan.md` using vertical slices (or `Expand–Contract` for wide refactors) without bulk source reads, set `--phase planned`, and **STOP** for confirmation. Once confirmed, execute Just-in-Time (isolated subagents for ≥3 subtasks or >8 files), checkpoint per subtask, and prompt for `/go-review` and mandatory `/go-archive`.
