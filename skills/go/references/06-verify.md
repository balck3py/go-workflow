# Stage 6: Boundary Verification & Evidence

Goal: prove the completed implementation actually works at its public boundaries before requesting review—with real command output, zero speculative tests, and zero unverified claims.

## 1. Post-Implementation Boundary Testing

Now that production code is implemented against `design.md`:
- **When to write tests**: Required for any non-trivial logic (branches, loops, parsers, domain invariants, bug-fix regressions, security/financial rules, new CLI/module). Trivial copy/config tweaks need no artificial test.
- **Public-Seam Anchoring**:
  - Test through **public boundaries / behavioral contracts (seams)** using concrete inputs, expected outputs, or domain invariants.
  - For `bugfix` tracks, add a regression test proving the exact reproduced bug now passes.
- **Strict Anti-Patterns (Forbidden)**:
  - Never write tests *before* implementing the code.
  - Never write speculative or hypothetical tests for unbuilt/unasked behavior.
  - Never write tautological/mirror tests that copy implementation logic to compute expected values.
  - Never over-mock private internal methods or framework plumbing when a clean seam or real lightweight fixture works.

## 2. Run Real Verification Commands (Evidence Before Claims)

Run every applicable check from `design.md`'s **Verification Strategy** (build, typecheck, lint, unit/integration tests):
- Read actual exit codes and full failure summaries—never claim "passing" from memory or partial runs.
- If a check fails, fix the root cause (not by weakening assertions) and re-run until green.

## 3. Record Evidence & Hand Off to Stage 7

1. Mark the verification task `[x]` in `plan.md` (or `design.md`) and paste concise verification evidence (exact command + pass/fail count) under `## Resume Snapshot` → `Verification Evidence` (redacted).
2. Update `state.json`:
   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" \
     --phase pending_review \
     --verify passed \
     --done <N> --total <N>
   ```
3. Summarize concisely what changed, what commands passed, and **explicitly prompt**:
   - **Next step**: Run **`/go-review`** (recommended) — or explicitly confirm skipping review — followed by mandatory **`/go-archive`**.
