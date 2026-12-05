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
3. Run `node "../go/scripts/go-cli.mjs" probe` to locate active tasks and load `.go/MEMORY.md`.
4. Resume from `.go/active/<topic>/state.json` + `design.md` + `plan.md` (`## Resume Snapshot`), checkpoint after every subtask, and prompt for `/go-review` and mandatory `/go-archive` upon completion.
