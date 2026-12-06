---
name: go-archive
description: >
  Shortcut for "go" v2 Stage 8 (Delivery Summary, Mandatory Archive & Memory
  Distillation): context-free archiving with SUMMARY.md lineage, DECISIONS.md
  prepend, and durable MEMORY.md updates. Trigger on /go-archive, /go:archive,
  or "go archive".
license: MIT
---

# `go-archive` — Mandatory Archive & Memory Distillation

1. Resolve the sibling `go` skill directory (`../go/`).
2. Read `../go/SKILL.md` and `../go/references/08-archive.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` to locate active task(s) to archive.
4. Reconstruct from disk (`state.json`, `design.md`, `plan.md`, `git diff`) if needed, write sanitized `SUMMARY.md`, run `go-cli.mjs archive`, and propose durable `.go/MEMORY.md` updates if any surfaced.
