# Stage 4: Task DAG, File Ownership & Isolation Plan

Goal: decompose an approved `design.md` (`M`/`L` tasks) into an unambiguous, conflict-free execution graph that supports parallel subagents and seamless cross-agent resumption.

*(Skip this stage for `S`-sized tasks whose checklist is already embedded in `design.md`.)*

## 1. Pre-Check & Zero Bulk Source Reading
1. Verify `state.json` is approved (or user explicitly approved `design.md`).
2. Re-read **ONLY** `.go/` disk files: `.go/active/<topic>/design.md` and `.go/MEMORY.md`. If you need to confirm a few file paths or symbol names, use targeted `codegraph query`/`files` — **NEVER bulk-read full source files into the main context while planning**.
3. Update phase:
   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase planning
   ```

## 2. Optional Git Worktree Isolation Check
- For large/risky `L` refactors or parallel work on an active branch, recommend (never force silently) isolating work in a dedicated Git branch or `git worktree` before execution.
- For routine `M` tasks on a clean feature branch, work directly in the current workspace.

## 3. Author `.go/active/<topic>/plan.md`

Design the task graph so tasks in the same `parallel-group` have **strictly disjoint file ownership** (zero merge collisions when dispatched to parallel subagents):

```markdown
# Plan: <Title>

## Resume Snapshot
- **Current Phase**: planning
- **Next Task**: T1
- **Files Modified**: none yet
- **Key Facts & Pointers**: none yet (`file:line` / exact commands; drop raw dumps & cheaply recomputable output)
- **Rejected Options**: none yet (`<option> — why not`)
- **Dead Ends**: none yet (`Tried Y — failed because Z`)
- **Rulings & Open Loops**: none yet
- **Verification Evidence**: pending

## Task DAG
- [ ] **T1** (`parallel-group: A` | `depends: none`): <concise task title>
  - **Owned Files**: `<path1>`, `<path2>`
  - **Scope**: <1–2 lines of exact implementation behavior>
  - **Check**: `<targeted build/lint/smoke check>`
- [ ] **T2** (`parallel-group: A` | `depends: none`): <concise task title>
  - **Owned Files**: `<path3>` (must not overlap T1)
  - **Scope**: ...
  - **Check**: ...
- [ ] **T3** (`parallel-group: B` | `depends: T1, T2`): Integration & wiring
  - **Owned Files**: `<path4>`
  - **Scope**: ...
  - **Check**: ...
- [ ] **T4** (`stage: verify` | `depends: T3`): Post-implementation boundary tests & full verification
  - **Owned Files**: `<test-path>`
  - **Scope**: Add public-seam boundary tests against implemented behavior (no speculative/mirror tests) and run full verification suite.
  - **Check**: `<exact test/build command>`
```

## 4. Persist Task Count & Stop for Plan Confirmation (Hard Plan Gate)

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase planning --done 0 --total <N>
```

**STOP IMMEDIATELY.** Present a clickable link to `.go/active/<topic>/plan.md` with a concise task summary and wait for user confirmation (e.g., via `/go-run`). **Never create `plan.md` and edit project source code in the same turn.**
