# Phase 5: Code Review (Subtask or Whole-Change)

Goal: catch logic bugs, scope drift, missing edge cases, and over-engineering quickly without bloated ceremony.

## 1. Review Scope

Can be run either:
- **Per-subtask** (during `M`/`L` subagent execution before marking a risky task done), OR
- **Whole-change** (when state is `pending_review`, reviewing the full diff against `design.md`).

If subagent tools are available and the diff is non-trivial (`M`/`L`), prefer dispatching a fresh reviewer subagent with only: `design.md`, `plan.md`, and the actual `git diff` (plus connected callers via CodeGraph if available). For `S` tasks, perform a focused inline review.

## 2. Dual Review Checklist

Check **both** dimensions and read connected callers, not just raw diff hunks:

### A. Spec & Design Alignment
- Does the change satisfy every requirement in `design.md`?
- Did anything from **Explicitly Out of Scope** creep in?
- Were all callers, tests, fixtures, and configs updated?

### B. Ponytail Quality & Safety
- **Correctness**: edge cases, null/empty/error paths, concurrency/state bugs.
- **Security & Data Safety**: input validation at trust boundaries, no leaked secrets or destructive behavior.
- **Minimalism**: flag unnecessary abstractions, wrappers, dead code, or duplicated logic that already exists in the codebase.
- **Verification & Test Quality**: confirm real test/build/check output exists for non-trivial changes (never claim passing without evidence). Reject speculative tests, tautological/mirror tests that derive expected values with the same implementation logic, and fragile tests that over-mock private internals instead of public boundaries.
- **Conditional Backend DDD**: if the change touches backend Domain/Application/API layers, verify layer boundaries (`Api -> Application -> Domain`) and domain invariants per [ddd.md](./ddd.md). Skip for frontend/UI or scripts.
- **Executable Over Prose**: flag any added or stale doc/rule prose that merely restates code/types or should be enforced via a type, linter, analyzer, or automated test instead of Markdown.

## 3. Review Outcomes

Report findings ranked by severity (**Critical / Important / Minor**) with exact file & line references and plain-language fixes:

- **Issues found (Critical or Important)**:
  - Fix them, re-run verification, and re-check the modified areas (cap automated fix loops at 2 rounds; escalate to user if still blocked).
- **Approved (no Critical/Important issues)**:
  ```bash
  node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase pending_archive --review passed
  ```
  Immediately remind the user to run **`/go-archive`** (mandatory final step).

## 4. Explicit Skip Protocol

Code review is **never skipped silently**. Only if the user explicitly says to skip review:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase pending_archive --review skipped_by_user
```
Then immediately remind the user to run **`/go-archive`** (which cannot be skipped).
