---
name: go-status
description: >
  Instant, low-token status table (tracks, phases, verify/review status, tasks,
  and optional shortcut: debt ledger) across the current workspace and child
  projects. Trigger on /go-status, /go:status, "go status", or "go ls".
license: MIT
---

# `go-status` — Instant Status & Debt Snapshot

1. Resolve the sibling `go` skill directory (`../go/`).
2. Run:
   ```bash
   node "../go/scripts/go-cli.mjs" status
   ```
   (If the user also asks about deferred debt or shortcuts, run `node "../go/scripts/go-cli.mjs" debt` too.)
3. Present the table concisely, highlighting tasks waiting on design approval, verification, review, or mandatory archiving.
