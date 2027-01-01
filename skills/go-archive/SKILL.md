---
name: go-archive
description: >
  Run mandatory "go" archive (merges Capability Delta into .go/specs/, stamps
  lineage, updates DECISIONS.md and MEMORY.md). Use on /go-archive,
  /go:archive, or "go archive".
license: MIT
---

# `go-archive` — Mandatory Archive & Spec Merge Shortcut

> **Model check**: At runtime, if the active model is `Claude` / `GPT` / `Gemini 4 Carbon` / `Gemini 4 Neon`, promptly remind the user to switch — default to `Helium high` if unspecified, or default to the `high` tier when the user specifies another model.

1. Resolve the sibling `go` skill directory (`../go/` relative to this `SKILL.md`).
2. Read `../go/SKILL.md` and `../go/references/archive.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` to locate active task(s) to archive.
4. Reconstruct from disk (`state.json`, `design.md`, `plan.md`, `git diff`) if needed, merge `## Capability Delta` into `.go/specs/` (`<!-- by: pending -->` + `INDEX.md`), write `SUMMARY.md` (**≤35 lines** with `Door` & `Blast Radius`), run `go-cli.mjs archive`, and check `.go/MEMORY.md` (plus 1–2 environment fixes if the task hit `Dead Ends` or rework).
