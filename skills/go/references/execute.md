# Phase 3–4: Plan, Execute & Seamless Resume

Goal: turn approved `design.md` into verified, minimal code with continuous checkpointing so any session, model, or agent can take over cleanly.

## 1. Cold-Start / Cross-Agent Resume Protocol (Zero Source Pre-Reading)

On entry (fresh, after `/compact`, or from another session/model/agent):
1. Read **ONLY** `.go/` disk artifacts in one batched turn: `.go/active/<topic>/state.json`, `design.md`, `plan.md` (if present, especially `## Resume Snapshot`), and `.go/MEMORY.md` (plus `go-cli.mjs spec show <cap>` for touched capabilities if needed). **Do NOT read any project source files yet.**
2. **Gate A (`design.md`)**: If `phase === "awaiting_approval"` and the user has NOT approved `design.md`, stop immediately, show the clickable link to `design.md`, and wait for approval.
3. **Gate B (`plan.md`)**: Check whether `design.md` contains an approved inline `## Plan` checklist (used when the change has **≤3 tasks and ≤5 files**). If `design.md` has **no** inline `## Plan` and `.go/active/<topic>/plan.md` does **NOT** exist yet, go to **§2** to write `plan.md` and **STOP** — never write `plan.md` and edit source code in the same turn.
4. Never trust stale chat memory over disk files — disk artifacts are the single source of truth.

## 2. Create `plan.md` & Stop for Confirmation (`>3` Tasks or `>5` Files)

When `design.md` does not have an inline `## Plan` and `plan.md` does not exist yet:
- **Zero bulk source reading**: Derive `plan.md` from `design.md`, `Resume Snapshot`, `.go/MEMORY.md`, and `spec show` output. If you need to confirm a few file paths or symbol locations, run targeted `codegraph query`/`files` (or a single directory listing) — **NEVER bulk-read full source files into the main context while planning**.
- Write `.go/active/<topic>/plan.md`:

```markdown
# Plan: <Title>

## Resume Snapshot
- **Current Phase**: planned
- **Next Task**: T1
- **Files Modified**: none yet
- **Key Facts & Pointers**: none yet (`file:line` / exact commands; drop raw dumps & cheaply recomputable output)
- **Rejected Options**: none yet (`<option> — why not`)
- **Dead Ends**: none yet (`Tried Y — failed because Z`)
- **Rulings & Open Loops**: none yet

## Tasks
- [ ] **T1** (`parallel-group: A`): <concise task title>
  - **Files**: `<path1>`, `<path2>`
  - **Scope**: <1-2 lines of exact behavior>
  - **Verify**: `<command or self-check>`
- [ ] **T2** (`parallel-group: A`): ...
- [ ] **T3** (`depends: T1, T2`): ...
```

Update state to `planned` and **STOP**:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase planned --done 0 --total <N>
```

Present a clickable link to `.go/active/<topic>/plan.md` with a brief task list and wait for the user to confirm (e.g., by invoking `/go-run` again). **Do NOT edit project source code in the same turn that creates `plan.md`.**

## 3. Adaptive Execution Mode & Context-Budget Rules

Only enter execution once `plan.md` is confirmed (or `design.md` with inline `## Plan` is approved). Update `--phase executing` when starting the first subtask.

- **Strict Just-in-Time Reading (Anti-Context-Bloat)**:
  - Read **only** files needed for the **current `Next Task`** (never pre-read files for later tasks `T2..TN` upfront).
  - Use `codegraph node`/`callers` (when `codegraph.available: true`) or `read_file` with `StartLine`/`EndLine` around `Key Facts & Pointers` instead of reading dozens of full files.
- **Mandatory Subagent Isolation** (flows with **≥3 subtasks**, OR any subtask requiring **>8 source files**, when subagent tools are available):
  - **MUST** dispatch isolated implementer subagent(s) per task (or parallel wave per `parallel-group`) so bulk source reads stay inside disposable subagent contexts and never inflate the main session.
  - Pass **only** a narrow packet: task block from `plan.md` (or `design.md`), relevant section of `design.md` (including `Capability Delta`), `.go/MEMORY.md`, `Key Facts & Pointers`, `Rejected Options`, `Dead Ends`, and Ponytail rules (plus `ddd.md` if backend domain work). Never dump full chat history.
  - Main agent validates results and updates checkpoints.
- **Inline Batched Mode** (**1–2 tightly coupled tasks** reading **≤8 files**, or hosts without subagent tools):
  - Execute directly in the main context using targeted sliced reads and batched parallel edits (`agy-fast` principle).

## 4. Coding Discipline During Execution

- **Ponytail & Implementation-First Test Discipline**:
  - Shortest complete working diff; reuse existing codebase helpers/patterns first.
  - Touch every caller, test, fixture, and config affected by the change.
  - Never cut boundary validation, error handling preventing data loss, security checks, or requested behavior.
  - **Implement first, test after — never write tests before implementation and never write speculative/hypothetical tests.** Implement the behavior according to the approved `design.md` first, then add focused tests for non-trivial logic.
  - **Anchor tests to public boundaries / behavioral seams**: verify observable contracts with concrete inputs/outputs or invariants. Never mirror implementation formulas to compute expected values, and avoid mocking private internal details.
  - **Conditional Backend DDD**: When implementing backend domain/application layers, follow [ddd.md](./ddd.md) (keep invariants inside Domain, preserve `Api -> Application -> Domain` boundaries). Do not apply to frontend/UI or scripts.
  - Mark intentional deferred limits as `shortcut: <limit>, <when to upgrade>`.
- **CodeGraph Usage**:
  - When modifying shared symbols or fixing bugs in existing repos with CodeGraph available, run `codegraph callers` / `impact` (and `codegraph sync` once after edits if needed) before changing shared interfaces.
- **Decisions Without Unnecessary Stalls**:
  - Only stop to ask the user for destructive/irreversible actions, security-sensitive decisions, external side effects (push/publish/deploy), or broken specs/undeclared capability deltas discovered mid-flight.
  - Record minor implementation rulings in `## Resume Snapshot` (`Ruling: <what> — <why>`).

## 5. Mandatory Checkpointing (After Every Subtask)

Immediately after each subtask completes and passes its verification check:
1. Mark `- [x]` in `plan.md` (or inline `## Plan` in `design.md`).
2. Update `## Resume Snapshot` (next task, modified files list, `Dead Ends`, rulings/gotchas — **redacting any secrets/tokens/credentials**).
3. Update `state.json`:
   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase executing --done <D> --total <N>
   ```

## 6. Mid-Task Handoff (`/go handoff`)

When the user invokes `/go handoff` (or wants to pause / switch sessions, models, or agents mid-task):
1. **Target file**: Overwrite `## Resume Snapshot` in `.go/active/<topic>/plan.md` (or `design.md` when inline `## Plan` is used or still in brainstorming). If no active `go` task exists (ad-hoc session), write a standalone `.go/handoff-latest.md` using the same structure.
2. **Canonical handoff rules** (sort by relevance to the next step, never append chronological chat logs):
   - **Overwrite & deduplicate**: Keep one canonical latest entry per fact—replace stale state instead of appending history.
   - **Preserve rejected options & dead ends**: Record 1-line `Rejected Options` (`<option> — why not`) and `Dead Ends` (`Tried Y — failed because Z`).
   - **Distill tool output by recompute cost**: Drop raw dumps and cheap/deterministic scans; keep only key facts with exact evidence pointers (`file:line`, command) when recomputing is slow, expensive, or error-prone.
   - **Verbatim whitelist**: Keep **IDs, file paths, versions, commands, verbatim error messages, and key decisions** word-for-word; paraphrase everything else, favoring *why* over *how* unless non-obvious.
   - **Sanitize strictly**: Verify zero secrets, tokens, passwords, or connection strings are written.
   - **Cold-start exit test**: Before finishing, verify a brand-new agent reading ONLY this snapshot can continue without asking the user to repeat anything.
3. If an active task exists, sync `state.json` via `go-cli.mjs update` (keeping current `phase` and task counts), then output a 3-line handoff confirmation with the clickable artifact path.

## 7. Post-Execution Hand-Off (Anti-Forgetfulness)

When all tasks are `[x]` and final verification passes:
1. Update state to `pending_review`:
   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase pending_review --done <N> --total <N>
   ```
2. Update `## Resume Snapshot` with `Current Phase: pending_review` and verification evidence.
3. Report concisely what changed, what was verified, and **explicitly prompt**:
   - **Next step**: Run `/go-review` (recommended) — or reply explicitly if you want to skip review — and then run `/go-archive` (mandatory, merges capability specs).
