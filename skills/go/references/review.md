# Phase 5: Two-Axis Code Review (Subtask or Whole-Change)

Goal: catch missing requirements, logic bugs, architectural drift, and over-engineering cleanly without one axis masking the other.

## 1. Diff Scope & Parallel Two-Axis Dispatch

Can be run **per-subtask** (on risky tasks) or **whole-change** (when `phase === "pending_review"`).

- **Pin complete diff scope**: Inspect tracked changes (`git diff --merge-base <base>` or working-tree `git diff`) **plus untracked new files** (`git ls-files --others --exclude-standard`) and connected callers (via CodeGraph if available) so newly added files are never missed.
- **Parallel Two-Axis Subagents (`>5 files OR >200 changed lines`, when subagent tools are available)**:
  Dispatch **2 fresh, isolated reviewer subagents in parallel** so neither axis pollutes the other's context:
  - **Subagent A — Spec Fulfillment & Bug Review**: pass `design.md`, `plan.md` (if present), `go-cli.mjs spec show <cap>`, and the diff/untracked list. Focus strictly on **Axis A** below.
  - **Subagent B — Architecture Alignment & Code Quality Review**: pass `design.md` (chosen approach & reused modules), repo standards/conventions (`.go/MEMORY.md`, `CODING_STANDARDS.md`/`CONTRIBUTING.md` if present, `ddd.md` if backend domain work), the Smell Baseline below, and the diff/untracked list. Focus strictly on **Axis B** below.
- **Inline Two-Axis Review (`≤5 files AND ≤200 changed lines`)**: Run both axes inline, still reporting them under separate headings.

*(Invoke `go-cli.mjs spec show <cap> --with-lineage` only if a diff conflicts with an existing `R*`/`C*` constraint and you need the originating archived `SUMMARY.md`.)*

## 2. Two-Axis Review Checklists

### Axis A: Spec Fulfillment & Bugs
- **Code vs. `## Capability Delta`**: Every `ADDED`, `MODIFIED`, and `REMOVED` item in `design.md` is faithfully implemented.
- **No Undeclared Drift or Scope Creep**: No user-visible contract altered outside `## Capability Delta` and nothing from **Explicitly Out of Scope** crept in. *(If `Capability Delta` is `none — <reason>`, verify zero observable capability behavior changed; update `design.md` with user confirmation if it did.)*
- **Correctness & Edge Cases**: Null/empty/error paths, boundary conditions (just below/above limits), concurrency/race/state bugs, and all callers, tests, fixtures, and configs updated.
- **Scale & Multi-Process Load**: Flag code that works for one user/process but fails under real load — check-then-write races, duplicate work across pods/processes, unbounded memory/lists, N+1 queries, O(n²) hot paths, and per-process state that must be shared.
- **Security & Data Safety**: Input validation at trust boundaries; zero leaked secrets or destructive side effects.

### Axis B: Architecture Alignment & Code Quality
- **Overall Architecture Alignment**: Implementation matches `design.md`'s chosen approach and fits the repository's existing patterns and module boundaries (reusing existing helpers; backend domain layers honor `Api -> Application -> Domain` per [ddd.md](./ddd.md)).
- **Deep Modules, Surgical Diff & Ponytail Minimalism**: Flag pass-through shallow wrappers failing the **Deletion Test**, speculative seams (1 adapter with no variation), duplicated logic, drive-by edits to adjacent code/comments/formatting, unrequested deletion of pre-existing dead code, or orphaned imports/symbols introduced by the diff (every changed line should trace to `design.md` or the request).
- **Verification & Test Quality**: Confirm real verification evidence exists. Reject speculative tests, tautological/mirror tests, **Mock Drift** (mocks returning/throwing behavior the real dependency never would), fragile internal mocks, and layered obsolete tests left behind after deepening modules.
- **Executable Over Prose & Guardrail Gaps**: Flag prose rules that restate code/types and surface recurring mechanical violations that belong in a linter, typecheck, hook, test, or CI job rather than Markdown.
- **Compact Fowler Smell Baseline** *(always judgement calls — documented repo standards override this baseline; skip anything automated tooling already enforces)*:
  - **Mysterious Name**: identifier hides what it does/holds → rename or clarify design.
  - **Duplicated Code / Repeated Switches**: same logic or type-switch cascade repeated across hunks → extract shared shape/map/polymorphism.
  - **Feature Envy / Message Chains**: method reaches deeply into another object's data (`a.b().c().d()`) → move behavior onto the owning module or hide traversal.
  - **Data Clumps / Primitive Obsession**: same fields travel together or raw strings stand in for domain concepts → introduce a focused type.
  - **Shotgun Surgery / Divergent Change**: one change scatters across many files, or one file changes for unrelated reasons → co-locate by reason to change.
  - **Speculative Generality / Middle Man**: unused hooks/abstractions or pure pass-through delegates → inline or delete.

## 3. Separate Reporting & Review Outcomes

Present **`## Axis A: Spec & Bugs`** and **`## Axis B: Architecture & Quality`** separately — **keep both axes distinct without merging or reranking across them** (so clean code never masks a missed requirement or bug, and passing requirements never hide architectural drift). Rank findings within each axis by severity (**Critical / Important / Minor**) with exact `file:line` references and concrete fixes:
- **No concrete case, no finding**: Every finding must cite a concrete triggering input or failure scenario (skip vague worries and style taste). Treat `shortcut: <limit>, <when to upgrade>` comments as deliberate decisions unless expected load already crosses that ceiling.
- **Honest gap line**: If anything material could not be verified, end the report with one line: `Not checked: <what was skipped or unverifiable>`.

- **Critical or Important issues in either axis**: Fix them, re-run verification, and re-check modified areas (cap automated fix loops at 2 rounds; escalate to the user if still blocked).
- **Approved (zero Critical/Important issues in both axes)**:
  ```bash
  node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase pending_archive --review passed
  ```
  Immediately remind the user to run mandatory **`/go-archive`**.

## 4. Explicit Skip Protocol

Review is never skipped silently. Only after explicit user opt-out:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase pending_archive --review skipped_by_user
```
Then remind the user to run mandatory **`/go-archive`**.
