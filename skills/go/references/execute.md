# Phase 3–4: Plan, Execute & Seamless Resume

Goal: turn approved `design.md` into verified, minimal code with continuous checkpointing so any session, model, or agent can take over cleanly.

## 1. Cold-Start / Cross-Agent Resume Protocol

On entry (whether fresh or resumed from another session/model/agent):
1. Read `.go/active/<topic>/state.json`.
2. If `phase === "awaiting_approval"` and the user has NOT yet approved `design.md`, show the clickable path to `design.md` and ask for approval first.
3. Read `.go/active/<topic>/design.md` and (if present) `.go/active/<topic>/plan.md` (especially `## Resume Snapshot`), plus `.go/MEMORY.md`.
4. Never trust stale chat memory over disk files — disk artifacts are the single source of truth.

## 2. Create `plan.md` (Skip for `S` Tasks Already Planned in `design.md`)

If `plan.md` does not exist yet (for `M`/`L` tasks), write `.go/active/<topic>/plan.md`:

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

Update state:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase executing --done 0 --total <N>
```

## 3. Adaptive Execution Mode

Choose the lowest-overhead execution strategy that preserves quality:

- **Inline Batched Mode** (`S` tasks, or 1–2 tightly coupled tasks, or hosts without subagent tools):
  - Execute directly in the main context using batched parallel reads/edits (`agy-fast` principle).
- **Subagent Mode** (`M`/`L` tasks with 3+ mostly independent subtasks, when subagent tools are available):
  - Dispatch isolated implementer subagents per independent task (or parallel batch for tasks in the same `parallel-group`).
  - Pass **only** what each subagent needs: task block from `plan.md`, relevant section of `design.md`, workspace rules from `MEMORY.md`, and Ponytail minimalism rules. Never dump full chat history.
  - Main agent coordinates, validates results, and updates checkpoints.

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
  - Only stop to ask the user for destructive/irreversible actions, security-sensitive decisions, external side effects (push/publish/deploy), or broken specs.
  - Record minor implementation rulings in `## Resume Snapshot` (`Ruling: <what> — <why>`).

## 5. Mandatory Checkpointing (After Every Subtask)

Immediately after each subtask completes and passes its verification check:
1. Mark `- [x]` in `plan.md` (or `design.md` for `S` tasks).
2. Update `## Resume Snapshot` (next task, modified files list, `Dead Ends`, rulings/gotchas — **redacting any secrets/tokens/credentials**).
3. Update `state.json`:
   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase executing --done <D> --total <N>
   ```

## 6. Mid-Task Handoff (`/go handoff`)

When the user invokes `/go handoff` (or wants to pause / switch sessions, models, or agents mid-task):
1. **Target file**: Overwrite `## Resume Snapshot` in `.go/active/<topic>/plan.md` (or `design.md` for `S`/brainstorming tasks). If no active `go` task exists (ad-hoc session), write a standalone `.go/handoff-latest.md` using the same structure.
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
   - **Next step**: Run `/go-review` (recommended) — or reply explicitly if you want to skip review — and then run `/go-archive` (mandatory).
