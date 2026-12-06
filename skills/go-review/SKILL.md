---
name: go-review
description: >
  Shortcut for "go" v2 Stage 7 (Dual Code Review & Fix Loop): audits design
  alignment, conditional backend DDD boundaries, Ponytail minimalism, security,
  and test integrity (rejecting mirror/speculative tests). Trigger on
  /go-review, /go:review, or "go review".
license: MIT
---

# `go-review` — Dual Code Review & Fix Loop

1. Resolve the sibling `go` skill directory (`../go/`).
2. Read `../go/SKILL.md` and `../go/references/07-review.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` to identify the task under review.
4. Perform the two-pass audit (Spec/Architecture + Quality/Security/Test Integrity), run up to 2 fix rounds if needed, update `state.json`, and remind the user to run mandatory `/go-archive`.
