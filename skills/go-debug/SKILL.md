---
name: go-debug
description: >
  Shortcut for "go" v2 Bugfix Track (Stages 1-3): probe workspace, run
  systematic root-cause diagnosis with real evidence and CodeGraph callers,
  record dead ends, and produce a minimal fix design gate. Trigger on /go-debug,
  /go:debug, "go debug", or "go fix".
license: MIT
---

# `go-debug` — Systematic Diagnosis & Minimal Fix Gate

1. Resolve the sibling `go` skill directory (`../go/`).
2. Read `../go/SKILL.md`, `../go/references/01-probe.md`, `../go/references/02-discover.md` (Track B), and `../go/references/03-design.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` first, then reproduce and isolate the root cause before designing a minimal fix (`--track bugfix`).
4. Stop at the hard approval gate once `.go/active/<topic>/design.md` is written.
