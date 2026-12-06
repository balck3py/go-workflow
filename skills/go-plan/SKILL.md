---
name: go-plan
description: >
  Shortcut for "go" v2 Stage 4: turn an approved design.md into an explicit
  Task DAG with disjoint file ownership, parallel groups, optional worktree
  isolation, and a Resume Snapshot. Trigger on /go-plan, /go:plan, or "go plan".
license: MIT
---

# `go-plan` — Task DAG & File Ownership Plan

1. Resolve the sibling `go` skill directory (`../go/`).
2. Read `../go/SKILL.md` and `../go/references/04-plan.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` to locate the approved task.
4. Author `.go/active/<topic>/plan.md` with disjoint `Owned Files` per parallel group and a `## Resume Snapshot`, then update `state.json`.
