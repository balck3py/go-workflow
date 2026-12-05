---
name: go-new
description: >
  Shortcut for the "go" workflow Brainstorm & Design phase. Use when the user
  invokes /go-new, /go:new, "go new", or "go propose" to probe the workspace,
  check unarchived tasks, discuss 2-4 ranked options, and produce design.md.
license: MIT
---

# `go-new` — Brainstorm & Design Shortcut

1. Resolve the sibling `go` skill directory (`../go/` relative to this `SKILL.md`).
2. Read `../go/SKILL.md` and `../go/references/brainstorm.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` first to check unarchived tasks, workspace mode (empty / single / multi-project), CodeGraph availability, `.go/MEMORY.md`, and `.go/DECISIONS.md`.
4. Follow `brainstorm.md` strictly: never edit project source code until the user approves `.go/active/<topic>/design.md`.
