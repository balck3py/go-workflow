---
name: go-status
description: >
  Instant, low-token status table for all active/unarchived "go" workflow tasks
  and indexed capability specs across the current workspace and child projects.
  Use when the user invokes /go-status, /go:status, "go status", or "go ls".
license: MIT
---

# `go-status` — Instant Status Shortcut

1. Resolve the sibling `go` skill directory (`../go/` relative to this `SKILL.md`).
2. Run a single command:
   ```bash
   node "../go/scripts/go-cli.mjs" status
   ```
3. Present the resulting table concisely to the user, highlighting any tasks waiting on approval, code review, mandatory archiving, or concurrent capability overlaps.
