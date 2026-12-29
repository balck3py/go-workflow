---
name: go-review
description: >
  Shortcut for the "go" workflow Code Review phase (Capability Delta & design
  alignment + Ponytail quality & safety audit). Use when the user invokes
  /go-review, /go:review, or "go review".
license: MIT
---

# `go-review` — Code Review Shortcut

1. Resolve the sibling `go` skill directory (`../go/` relative to this `SKILL.md`).
2. Read `../go/SKILL.md` and `../go/references/review.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` to identify the active task under review.
4. Execute the dual review (code vs. `design.md` `## Capability Delta` + Ponytail quality/safety; dispatch a reviewer subagent when diff touches >5 files or >200 lines), update `state.json`, and remind the user to run mandatory `/go-archive` once approved (or explicitly skipped).
