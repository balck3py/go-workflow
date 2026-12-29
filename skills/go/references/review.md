# Phase 5: Code Review (Subtask or Whole-Change)

Goal: catch logic bugs, undeclared capability drift, missing edge cases, and over-engineering quickly without bloated ceremony.

## 1. Review Scope & Subagent Threshold

Can be run either:
- **Per-subtask** (during multi-subtask execution before marking a risky task done), OR
- **Whole-change** (when state is `pending_review`, reviewing the full diff against `design.md` and affected capability specs).

**Objective Reviewer Dispatch Rule**:
- If subagent tools are available AND the diff touches **>5 files OR >200 changed lines**, prefer dispatching a fresh reviewer subagent with only: `design.md`, `plan.md` (if present), output of `go-cli.mjs spec show <cap>` for touched capabilities, and the actual `git diff` (plus connected callers via CodeGraph if available).
- For smaller diffs (**≤5 files AND ≤200 changed lines**), perform a focused inline review.

*(Only invoke `go-cli.mjs spec show <cap> --with-lineage` if a diff appears to conflict with an existing `R*`/`C*` constraint and you need to inspect the originating archived `SUMMARY.md`.)*

## 2. Dual Review Checklist

Check **both** dimensions and read connected callers, not just raw diff hunks:

### A. Capability Delta & Design Alignment
- **Code vs. `## Capability Delta`**: Does the implementation fulfill every `ADDED`, `MODIFIED`, and `REMOVED` item declared in `design.md`?
- **No Undeclared Capability Drift**: Did the diff alter any user-visible capability contract or locked constraint *outside* `## Capability Delta`? (If `Capability Delta` is `none — <reason>`, verify zero observable capability behavior changed; if behavior *did* change, update `design.md`'s `## Capability Delta` with user confirmation before archiving.)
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
  Immediately remind the user to run **`/go-archive`** (mandatory final step to merge capability specs).

## 4. Explicit Skip Protocol

Code review is **never skipped silently**. Only if the user explicitly says to skip review:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase pending_archive --review skipped_by_user
```
Then immediately remind the user to run **`/go-archive`** (which cannot be skipped).
