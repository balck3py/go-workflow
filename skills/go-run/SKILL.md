---
name: go-run
description: >
  Shortcut for the "go" workflow Plan & Execute phase (including cross-session,
  cross-model, and cross-agent resume). Use when the user invokes /go-run,
  /go:run, "go run", "go apply", or "go resume".
license: MIT
---

# `go-run` — Plan, Execute & Resume Shortcut

1. Resolve the sibling `go` skill directory (`../go/` relative to this `SKILL.md`).
2. Read `../go/SKILL.md` and `../go/references/execute.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` and read ONLY `.go/` artifacts (`state.json`, `design.md`, `plan.md` / `Resume Snapshot`, `.go/MEMORY.md`) — zero source-file pre-reading.
4. Enforce gates strictly: if `plan.md` is missing for an `M`/`L` task, write `plan.md` (without bulk reading source files), set `--phase planned`, and **STOP** for user confirmation. Once approved, execute Just-in-Time (mandatory subagent isolation for ≥3 subtasks or >8 files), checkpoint per subtask, and prompt for `/go-review` and mandatory `/go-archive`.
