---
name: go-handoff
description: >
  Shortcut for "go" v2 mid-task handoff: compresses current in-progress state,
  verified facts, Dead Ends, and exact next step into sanitized Resume Snapshot
  and state.json so another session, model, or agent can continue cleanly.
  Trigger on /go-handoff, /go:handoff, or "go handoff".
license: MIT
---

# `go-handoff` — Sanitized Mid-Task Handoff

1. Resolve the sibling `go` skill directory (`../go/`).
2. Read `../go/SKILL.md` and `../go/references/05-execute.md` (§5).
3. Flush current progress, modified files, `Dead Ends`, and exact next step into `## Resume Snapshot` (strictly redacted — zero secrets/tokens).
4. Run `node "../go/scripts/go-cli.mjs" handoff "<topic>" --next "<next step>" [--dead-end "<path>"]` and output a 3-line summary with clickable artifact links.
