---
name: go-new
description: >
  Shortcut for "go" v2 Stages 1-3 (Feature / Greenfield Track): probe workspace,
  check unarchived tasks, decision-tree brainstorm (2-4 ranked options), and
  produce design.md up to the hard approval gate. Trigger on /go-new, /go:new,
  "go new", or "go propose".
license: MIT
---

# `go-new` — Feature Discovery & Design Gate

1. Resolve the sibling `go` skill directory (`../go/`).
2. Read `../go/SKILL.md`, `../go/references/01-probe.md`, `../go/references/02-discover.md` (Track F), and `../go/references/03-design.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` first.
4. Load `../go/references/ddd.md` ONLY for backend domain/service architecture; stop at the hard approval gate once `.go/active/<topic>/design.md` is written.
