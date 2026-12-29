---
name: go-new
description: >
  Shortcut for the "go" workflow mandatory full Brainstorm & Design flow (skips
  /go triage — always opens a tracked flow with design.md and Capability Delta).
  Use when the user invokes /go-new, /go:new, "go new", or "go propose" to
  explicitly commit to a full workflow.
license: MIT
---

# `go-new` — Mandatory Full Workflow Shortcut

1. Resolve the sibling `go` skill directory (`../go/` relative to this `SKILL.md`).
2. Read `../go/SKILL.md` and `../go/references/brainstorm.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` first to check unarchived tasks (and capability overlaps), workspace mode (empty / single / multi-project), CodeGraph availability, `.go/MEMORY.md`, and the `.go/specs/` capability index.
4. Read relevant capability specs **only** via `node "../go/scripts/go-cli.mjs" spec show <capability>` (never read `.go/specs/*.md` directly or `.go/DECISIONS.md` by default).
5. **Skip `/go` triage** — `/go-new` always runs the full workflow (`brainstorm.md` §3–§5, allowing `Capability Delta: none — <reason>` for behavior-preserving refactors). Never edit project source code until the user approves `.go/active/<topic>/design.md`.
