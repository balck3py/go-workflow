---
name: go-archive
description: >
  Shortcut for the "go" workflow mandatory Archive phase (merges Capability
  Delta into .go/specs/ with stamped update-by lineage, supports context-free
  archiving, updates DECISIONS.md timeline and workspace MEMORY.md). Use when
  the user invokes /go-archive, /go:archive, or "go archive".
license: MIT
---

# `go-archive` — Mandatory Archive & Spec Merge Shortcut

1. Resolve the sibling `go` skill directory (`../go/` relative to this `SKILL.md`).
2. Read `../go/SKILL.md` and `../go/references/archive.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` to locate active task(s) to archive.
4. Reconstruct from disk (`state.json`, `design.md`, `plan.md`, `git diff`) if needed, merge `design.md`'s `## Capability Delta` into `.go/specs/` (marking added/modified items `<!-- by: pending -->` and syncing `INDEX.md`), write `SUMMARY.md`, run `go-cli.mjs archive` (which validates specs and stamps `pending` → archive folder ID), and propose durable `.go/MEMORY.md` additions if any surfaced.
