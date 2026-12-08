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
3. Overwrite `## Resume Snapshot` (or `.go/handoff-latest.md` if no active task) with canonical deduplicated state: `Rejected Options`, `Dead Ends`, `Key Facts & Pointers` (`file:line`/commands filtered by recompute cost), verbatim IDs/paths/versions/commands/errors/decisions, strictly redacted, and verify a brand-new agent can resume without asking the user to repeat anything.
4. If an active task exists, run `node "../go/scripts/go-cli.mjs" handoff "<topic>" --next "<next step>" [--dead-end "<path>"]` and output a 3-line summary with clickable artifact links.
