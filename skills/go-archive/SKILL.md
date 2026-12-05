---
name: go-archive
description: >
  Shortcut for the "go" workflow mandatory Archive phase (supports context-free
  archiving, evolution lineage in DECISIONS.md, and workspace MEMORY.md updates).
  Use when the user invokes /go-archive, /go:archive, or "go archive".
license: MIT
---

# `go-archive` — Mandatory Archive Shortcut

1. Resolve the sibling `go` skill directory (`../go/` relative to this `SKILL.md`).
2. Read `../go/SKILL.md` and `../go/references/archive.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` to locate active task(s) to archive.
4. Reconstruct from disk (`state.json`, `design.md`, `plan.md`, `git diff`) if needed, write `SUMMARY.md` (Background / Approach / Conclusion + Supersedes lineage), run `go-cli.mjs archive`, and propose durable `.go/MEMORY.md` additions if any surfaced.
