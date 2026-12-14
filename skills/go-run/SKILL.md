---
name: go-run
description: >
  Shortcut for "go" v2 Stages 5-6 (Execute / Resume & Boundary Verification):
  resumes across sessions, models, and agents, executes inline or via parallel
  subagents, adds post-implementation boundary tests, and records real
  verification evidence. Trigger on /go-run, /go:run, "go run", "go apply", or
  "go resume".
license: MIT
---

# `go-run` — Execute, Resume & Verify

1. Resolve the sibling `go` skill directory (`../go/`).
2. Read `../go/SKILL.md`, `../go/references/05-execute.md`, and `../go/references/06-verify.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` and read ONLY `.go/` artifacts (`state.json`, `design.md`, `plan.md` / `Resume Snapshot`, `.go/MEMORY.md`) — zero source pre-reading.
4. Enforce gates strictly: if `plan.md` is missing on an `M`/`L` task, write `plan.md` (no bulk source reads) and **STOP** for confirmation. Once approved, execute Just-in-Time (mandatory subagent isolation for ≥3 subtasks or >8 files), checkpoint per subtask, run Stage 6 boundary verification with real output, and prompt for `/go-review` and mandatory `/go-archive`.
