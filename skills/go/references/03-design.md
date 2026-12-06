# Stage 3: Architecture & Design Gate (Hard Planning Boundary)

Goal: lock scope, non-goals, reused modules, and irreversible decisions into a concise `design.md`, then **stop for explicit user approval**.

## 1. Initialize Topic Folder

Choose a clear English **kebab-case** topic slug (**1–10 words**, ideally 2–5 words, e.g. `fix-dicom-cache-eviction` or `add-oauth-token-rotation`).

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" init "<topic>" \
  --track <feature|bugfix|quick> \
  --size <S|M|L> \
  [--project <relpath>] \
  [--supersedes <prev-topic>]
```

## 2. Write `.go/active/<topic>/design.md`

Keep `design.md` tight, factual, and strictly redacted (zero secrets/tokens):

```markdown
# Design: <Title>

- **Topic**: `<topic>` | **Track**: `<feature|bugfix|quick>` | **Size**: `<S|M|L>`
- **Project**: `<root or child path>` | **Supersedes**: `<prev-topic or none>`

## Problem & Goal
2–4 lines on what is broken or needed, and why now.
(For `bugfix`: include confirmed root cause and repro evidence.)

## Chosen Approach
Selected approach and why it beats alternatives.

## Reused Existing Modules
- `<path/symbol>` — how existing code/patterns are reused or extended.

## Scope & Behavioral Changes
- Exact files/modules affected and observable behavior changes.
- (Backend DDD only: Domain aggregate/invariants & `Api -> Application -> Domain` boundaries.)

## Explicitly Out of Scope (Ponytail Guardrail)
- Concrete features, refactors, or abstractions we are NOT doing.

## Key Decisions & Assumptions
- Locked decisions from discovery.
- Tag hard-to-reverse decisions (schema, public contracts, auth/storage) with `[Irreversible]` and a 1-line rationale.

## Verification Strategy
- Exact post-implementation boundary tests and real build/test commands that will prove correctness.
```

### Compact Fast Lane (`quick` Track / `S` Size)
For `S`-sized tasks, append `## Resume Snapshot` and a short `## Tasks` checklist directly at the bottom of `design.md` so Stage 4 (`plan.md`) is skipped cleanly without redundant files.

## 3. Hard Planning Boundary (Mandatory Stop)

Update state:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase awaiting_approval
```

**STOP IMMEDIATELY.**
- Present a clickable link to `.go/active/<topic>/design.md`.
- Summarize the approach, reused modules, and any `[Irreversible]` decisions in 3–5 lines.
- Ask the user to approve before moving to Stage 4 (`/go-plan`) or Stage 5 (`/go-run` for `S` tasks).
- **Zero edits to project source code are permitted before explicit user approval.**
