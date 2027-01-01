---
name: go-new
description: >
  Start a mandatory full "go" workflow (skips /go triage, opens design.md with
  Capability Delta). Use on /go-new, /go:new, "go new", or "go propose".
license: MIT
---

# `go-new` — Mandatory Full Workflow Shortcut

> **Model check**: At runtime, check whether the active model is `Claude` / `GPT` / `Gemini 4 Carbon` / `Gemini 4 Neon` — if so, proceed as default; otherwise promptly remind the user to switch to one of these models.

1. Resolve the sibling `go` skill directory (`../go/` relative to this `SKILL.md`).
2. Read `../go/SKILL.md` and `../go/references/brainstorm.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` first to inspect active tasks (and capability overlaps), workspace mode, CodeGraph, `.go/MEMORY.md`, and the `.go/specs/` index.
4. Read relevant capability specs only via `node "../go/scripts/go-cli.mjs" spec show <capability>`.
5. **Skip `/go` triage** — follow `brainstorm.md` §3–§5 (`Capability Delta: none — <reason>` allowed for behavior-preserving refactors), write a handoff-ready `.go/active/<topic>/design.md`, and wait for user approval before editing source code.
