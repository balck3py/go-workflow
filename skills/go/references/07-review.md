# Stage 7: Dual Code Review & Fix Loop

Goal: catch functional gaps, architecture drift, edge-case bugs, fake tests, and over-engineering quickly—never letting review get silently skipped.

## 1. Reviewer Setup

- **`M`/`L` tasks (when subagent tools are available)**: Dispatch a fresh isolated reviewer subagent containing ONLY: `design.md`, `plan.md`, `git diff`, and verification output (plus connected callers via `codegraph callers` if available).
- **`S` tasks (or hosts without subagents)**: Perform a focused inline review by inspecting the actual `git diff` and connected callers (never review from memory alone).

## 2. Two-Pass Audit Checklist

### Pass A — Design, Scope & Architecture Alignment
- Every requirement in `design.md` is satisfied; nothing from **Explicitly Out of Scope** crept in.
- Every affected caller, fixture, and config was updated.
- **Conditional Backend DDD**: If the diff touches backend Domain/Application/API layers, check `Api -> Application -> Domain` boundaries, aggregate invariants, and ubiquitous language per [ddd.md](./ddd.md). Skip completely for frontend/UI or scripts.

### Pass B — Quality, Security, Test Integrity & Anti-Bloat
- **Correctness & Edge Cases**: null/empty/error paths, race conditions, state consistency.
- **Security & Sanitization**: validation at trust boundaries, no data-loss paths, no secrets/credentials leaked in code or `.go/` files.
- **Ponytail Minimalism**: flag unnecessary wrappers, speculative options, dead code, or duplicated logic already available in the codebase; check any `shortcut:` comments are accurate and justified.
- **Test Quality Audit**: reject speculative tests, tautological/mirror tests deriving expected values via the same implementation logic, and fragile tests over-mocking private internals.
- **Executable Over Prose**: flag any added or stale doc/rule prose that merely restates code/types or should be enforced via a type, linter, analyzer, or automated test instead of Markdown.

## 3. Ranked Findings & Capped Fix Loop

Report findings ranked by severity (**Critical / Important / Minor**) with exact `file:line` references and plain-language fixes:

- **Critical or Important issues found**:
  - Fix them, re-run Stage 6 verification commands, and re-verify the touched diff.
  - Cap automated fix loops at **2 rounds**; escalate to the user if still unresolved.
- **Approved (zero Critical/Important issues)**:
  ```bash
  node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" \
    --phase pending_archive \
    --review passed
  ```
  Immediately remind the user to run mandatory **`/go-archive`**.

## 4. Explicit-Only Skip Protocol

Review is **never skipped silently**. Only if the user explicitly confirms skipping review:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" \
  --phase pending_archive \
  --review skipped_by_user
```
Then immediately remind the user to run mandatory **`/go-archive`**.
