---
name: go-run
description: >
  Shortcut for "go" v2 Stages 5-6 (Execute / Resume & Boundary Verification):
  resumes across sessions, models, and agents, executes inline or via parallel
  subagents, adds post-implementation boundary tests, and records real
  verification evidence. Trigger on /go-run, /go:run, "go run", "go apply", or
  "go resume".
license: MIT
---

# `go-run` — Execute, Resume & Verify

1. Resolve the sibling `go` skill directory (`../go/`).
2. Read `../go/SKILL.md`, `../go/references/05-execute.md`, and `../go/references/06-verify.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` to locate active tasks and load `.go/MEMORY.md`.
4. Implement against `design.md` first (never test-first, never speculative tests), checkpoint per subtask, run Stage 6 boundary verification with real command output, and prompt for `/go-review` and mandatory `/go-archive`.
