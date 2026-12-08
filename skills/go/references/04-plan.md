# Stage 4: Task DAG, File Ownership & Isolation Plan

Goal: decompose an approved `design.md` (`M`/`L` tasks) into an unambiguous, conflict-free execution graph that supports parallel subagents and seamless cross-agent resumption.

*(Skip this stage for `S`-sized tasks whose checklist is already embedded in `design.md`.)*

## 1. Pre-Check
1. Verify `state.json` is approved (or user explicitly approved `design.md`).
2. Re-read `.go/active/<topic>/design.md` from disk (the user may have edited it).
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

## 4. Persist Task Count & Proceed

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase executing --done 0 --total <N>
```

- If the user invoked `/go-plan` explicitly, present a clickable link to `plan.md` with task summary and wait for `/go-run`.
- If the user invoked `/go-run` after approving `design.md`, flow straight into [05-execute.md](./05-execute.md) without extra pause.
