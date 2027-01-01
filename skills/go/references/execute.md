# Phase 3–4: Plan, Execute & Seamless Resume

Goal: turn approved `design.md` into verified, minimal code with continuous checkpointing so any session, model, or agent can take over cleanly.

## 1. Cold-Start / Cross-Agent Resume Protocol (Zero Source Pre-Reading)

On entry (fresh, after `/clear`, or from another session/model/agent):
1. Read **ONLY** `.go/` disk artifacts in one batched turn: `.go/active/<topic>/state.json`, `design.md`, `plan.md` (if present, especially `## Resume Snapshot`), and `.go/MEMORY.md` (plus `go-cli.mjs spec show <cap>` for touched capabilities if needed). Skip project source files until entering a subtask.
2. **Verify live state against snapshot timestamp**: Treat every claim in `## Resume Snapshot` as true at its `Updated:` timestamp only. Before editing code, run a fast check (`git status --short && git branch --show-current`) to catch branch switches, manual edits, or environment drift.
3. **Gate A (`design.md`)**: If `phase === "awaiting_approval"` and the user has NOT approved `design.md`, stop immediately, show the clickable link to `design.md`, and wait for approval.
4. **Gate B (`plan.md`)**: If `design.md` has no inline `## Plan` (`≤3` tasks and `≤5` files) and `.go/active/<topic>/plan.md` does NOT exist yet, go to **§2** to write `plan.md` and **STOP** — never write `plan.md` and edit source code in the same turn.
5. Treat disk artifacts as the single source of truth over stale chat memory.

## 2. Create `plan.md` & Stop for Confirmation (`>3` Tasks or `>5` Files)

> **Model check (`/go plan`)**: At runtime, check whether the active model is `Claude` / `GPT` / `Gemini 4 Carbon` / `Gemini 4 Neon` — if so, proceed as default; otherwise promptly remind the user to switch to one of these models.

When `design.md` does not have an inline `## Plan` and `plan.md` does not exist yet:
- **Zero bulk source reading**: Derive `plan.md` from `design.md` (inheriting its `Rejected Options`, `Pointers`, and `Dead Ends`), `.go/MEMORY.md`, and `spec show` output. Confirm specific paths/symbols with targeted `codegraph query`/`files` or a single listing — keep full source files out of the planning context.
- **Task slicing rules**:
  - **Tracer-bullet vertical slices**: Each task `T1..TN` cuts a complete, independently verifiable slice across layers (not horizontal "all schemas → all APIs → all tests"). Put any enabling **prefactor** first (*"make the change easy, then make the easy change"*).
  - **Wide refactors (`Expand–Contract`)**: When a mechanical change (column rename, shared contract change) fans across many call sites so no single vertical slice lands green, sequence as: **Expand** (add new beside old, keep green) → **Migrate** (call-site batches by package/directory, green per batch) → **Contract** (delete old form once zero callers remain).
- Write `.go/active/<topic>/plan.md`:

```markdown
# Plan: <Title>

## Resume Snapshot
- **Updated**: `<YYYY-MM-DD HH:MM> (verify live git/env state before acting)`
- **Current Phase**: planned
- **Next Task**: T1
- **Files Modified**: none yet
- **Key Facts & Pointers**: inherited from `design.md` (`file:line` / versions / exact commands)
- **Rejected Options**: inherited from `design.md` (`<option> — <why not, 1–2 sentences max>`)
- **Dead Ends**: inherited from `design.md` (`Tried Y — failed because Z`)
- **Rulings & Open Loops**: none yet

## Tasks
- [ ] **T1** (`parallel-group: A`): <concise vertical slice or prefactor title>
  - **Files**: `<path1>`, `<path2>`
  - **Scope**: <1–2 lines of exact end-to-end behavior>
  - **Verify**: `<command or self-check>`
- [ ] **T2** (`parallel-group: A`): ...
- [ ] **T3** (`depends: T1, T2`): ...
```

Update state to `planned` and **STOP**:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase planned --done 0 --total <N>
```

**Done when**: `plan.md` is saved, `state.json` is `planned`, and you have presented a clickable link to `.go/active/<topic>/plan.md` with the brief task list. Wait for user confirmation before modifying project source code.

## 3. Adaptive Execution Mode & Context-Budget Rules

Enter execution only once `plan.md` is confirmed (or `design.md` with inline `## Plan` is approved). Update `--phase executing` when starting the first subtask.

- **Strict Just-in-Time Reading (Anti-Context-Bloat)**:
  - Read **only** files needed for the **current `Next Task`** (skip files for `T2..TN` until those tasks start).
  - Use `codegraph node`/`callers` (when `codegraph.available: true`) or sliced line reads around `Key Facts & Pointers` instead of dumping dozens of full files.
- **Mandatory Subagent Isolation** (flows with **≥3 subtasks**, OR any subtask requiring **>8 source files**, when subagent tools are available):
  - **MUST** dispatch isolated implementer subagent(s) per task (or parallel wave per `parallel-group`) so bulk source reads stay inside disposable contexts.
  - Communicate via sparse context pointers: pass only the task block, relevant `design.md` section (`Capability Delta`, `Key Facts & Pointers`, `Rejected Options`, `Dead Ends`), `.go/MEMORY.md`, and Ponytail rules (plus `ddd.md` if backend domain work).
  - Main agent validates results and updates checkpoints.
- **Inline Batched Mode** (**1–2 tightly coupled tasks** reading **≤8 files**, or hosts without subagent tools):
  - Execute directly in the main context using targeted sliced reads and batched parallel edits (`agy-fast` principle).

## 4. Coding Discipline During Execution

- **Execution Context Focus**: Keep implementation attention on the active subtask, `design.md`, and verification. Coding-style and smell policing is offloaded to `/go-review` (Subagent B), where context pressure is lowest.
- **Ponytail, Surgical Diff & Deep Modules**:
  - Shortest complete working diff; reuse existing codebase helpers/patterns first.
  - **Surgical diff**: Every changed line must trace directly to `design.md` or the user's request. Match existing style and leave adjacent code, comments, and formatting untouched. Clean up imports/variables/functions orphaned by *your* edits; mention pre-existing unrelated dead code without deleting it.
  - Update every caller, test, fixture, and config affected by the change.
  - Keep boundary validation, data-safety error handling, security checks, and requested behavior intact.
  - **Dependency seam tiers**: pure in-process logic → merge directly; local-substitutable deps (in-memory/local DB stand-in) → keep seam internal; remote owned services → port + production/in-memory adapters; true third-party deps → injected port + mock adapter.
  - **Conditional Backend DDD**: Follow [ddd.md](./ddd.md) strictly for backend domain/application layers (`Api -> Application -> Domain`).
  - Mark intentional deferred limits as `shortcut: <limit>, <when to upgrade>`.
- **Implementation-First Boundary Testing**:
  - **Implement first, test after**: build the behavior from approved `design.md` first, then write focused tests at the pre-agreed public seams. Skip test-first boilerplate and speculative tests.
  - **Verify contracts, not internals**: assert observable inputs/outputs or invariants from independent sources of truth. Avoid mirroring implementation formulas (tautological tests) or mocking private internals.
  - **No Mock Drift**: anchor boundary mocks to recorded responses, types, official docs, or contract tests so mocks never pass against behavior the real dependency lacks.
  - **Replace, don't layer**: when deepening or merging shallow modules, remove obsolete shallow unit tests and test through the deepened interface.
- **CodeGraph Usage**: Before modifying shared symbols when `codegraph.available: true`, run `codegraph callers` / `impact` (and `codegraph sync` once after edits if needed).
- **Decisions Without Unnecessary Stalls**: Stop to ask only for destructive/irreversible actions, security-sensitive decisions, external side effects (push/publish/deploy), or undeclared capability deltas discovered mid-flight. Record minor implementation rulings in `## Resume Snapshot` (`Ruling: <what> — <why>`).

## 5. Mandatory Checkpointing (After Every Subtask)

Immediately after each subtask completes and passes its verification check:
1. Mark `- [x]` in `plan.md` (or inline `## Plan` in `design.md`).
2. Update `## Resume Snapshot` (refresh `Updated: YYYY-MM-DD HH:MM`, next task, modified files, `Dead Ends`, rulings — redacting all secrets/credentials).
3. Update `state.json`:
   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase executing --done <D> --total <N>
   ```

## 6. Zero-Read Fast Handoff (`/go handoff`) & Phase Boundaries

### Phase-Boundary Decision Order (Avoid Lossy `/compact`)
1. **Design → Plan at high context (≥75–80%)**: Once `design.md` is written and approved, open a **fresh session / `/clear`** and run `/go plan` directly — `design.md` already holds all decisions, rejected options, and pointers, so no separate handoff or `/compact` is needed.
2. **Clean phase boundary, low context**: Continue in the current session.
3. **Mid-phase high context, cross-host/model switch, or side-task fork**: Run **Zero-Read Fast Handoff** below, then start a fresh session.
4. **Last resort**: Use `/compact <focus hint>` only when staying in the same session mid-phase.

### Zero-Read Fast Handoff Protocol (`/go handoff`)
Designed to finish safely even at **≥80% context usage** without triggering auto-compact:
1. **Zero new reads**: Do **NOT** read new source files, run `git diff`, or re-run exploration commands. Distill strictly from current in-context knowledge in **1 file write + 1 `go-cli.mjs update`**.
2. **Target file**:
   - Active task in planning/execution → overwrite `## Resume Snapshot` in `.go/active/<topic>/plan.md` (or `design.md` if inline `## Plan`).
   - Mid-brainstorm before `design.md` is finished → `go-cli.mjs init "<topic>"` (if uninitialized), write settled decisions, `Rejected Options`, `Research Pointers`, `Dead Ends`, open frontier questions, and `## Resume Snapshot` into `.go/active/<topic>/design.md` (`--phase brainstorming`).
   - Ad-hoc session with no active task → write `.go/handoff-latest.md` (or `.go/runbooks/wip-<slug>.md` during `/go debug`).
3. **Canonical snapshot rules** (in-place overwrite, sorted by relevance to the next step):
   - **Timestamp + staleness guard**: Start with `Updated: YYYY-MM-DD HH:MM (verify live git/env state before acting)`.
   - **Concise `Rejected Options` & `Dead Ends`**: Strictly **1–2 sentences max per rejected option** (`<option> — why not`) and 1-line `Dead Ends` (`Tried Y — failed because Z`).
   - **Distill by recompute cost**: Drop raw tool dumps and cheaply recomputable scans; keep only high-recompute-cost facts with exact pointers (`file:line`, versions, URLs, commands).
   - **Verbatim whitelist**: Keep **IDs, file paths, versions, commands, verbatim errors, and key decisions** word-for-word; paraphrase the rest (*why* over *how*).
   - **Strict sanitization**: Verify zero secrets, tokens, passwords, or connection strings are written.
   - **Cold-start exit test**: Confirm a brand-new agent reading ONLY this artifact can continue without asking the user to repeat anything.
4. Sync `state.json` via `go-cli.mjs update` (if active task exists) and output a **3-line handoff confirmation** with the clickable artifact path.

## 7. Post-Execution Hand-Off (Anti-Forgetfulness)

When all tasks are `[x]` and final verification passes:
1. Update state to `pending_review`:
   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase pending_review --done <N> --total <N>
   ```
2. Update `## Resume Snapshot` with refreshed `Updated` timestamp, `Current Phase: pending_review`, and verification evidence.
3. Report concisely what changed, what was verified, and explicitly prompt:
   - **Next step**: Run `/go-review` (recommended) — or reply explicitly to skip review — followed by mandatory `/go-archive` (merges capability specs).
