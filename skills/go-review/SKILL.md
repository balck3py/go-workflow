---
name: go-review
description: >
  Run two-axis "go" code review (Spec & Bugs vs. Architecture & Quality). Use
  on /go-review, /go:review, or "go review".
license: MIT
---

# `go-review` — Two-Axis Code Review Shortcut

> **Model check**: At runtime, check whether the active model is `Claude` / `GPT` / `Gemini 4 Carbon` / `Gemini 4 Neon` — if so, proceed as default; otherwise promptly remind the user to switch to one of these models.

1. Resolve the sibling `go` skill directory (`../go/` relative to this `SKILL.md`).
2. Read `../go/SKILL.md` and `../go/references/review.md`.
3. Run `node "../go/scripts/go-cli.mjs" probe` to identify the active task under review.
4. Inspect tracked diff + untracked files and run both review axes — dispatching **2 parallel isolated subagents** (Axis A: Spec & Bugs; Axis B: Architecture & Quality) when diff touches >5 files or >200 lines — report both axes separately without merging, update `state.json`, and remind the user to run mandatory `/go-archive`.
