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
3. Run `node "../go/scripts/go-cli.mjs" probe` and read ONLY `.go/` artifacts (`state.json`, `design.md`, `plan.md` / `Resume Snapshot`, `.go/MEMORY.md`, and `go-cli.mjs spec show <cap>` if needed) — zero source-file pre-reading.
4. Enforce gates strictly: if `design.md` has no inline `## Plan` (work exceeds 3 tasks or 5 files) and `plan.md` is missing, write `plan.md` (without bulk reading source files), set `--phase planned`, and **STOP** for user confirmation. Once approved, execute Just-in-Time (mandatory subagent isolation for ≥3 subtasks or >8 files), checkpoint per subtask, and prompt for `/go-review` and mandatory `/go-archive`.
