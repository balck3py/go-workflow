# Stage 5: Adaptive Execution, Checkpointing & Mid-Task Handoff

Goal: execute the approved design/plan with the smallest complete working diff, zero wasted turns, and airtight crash/switch resumability.

## 1. Cold-Start / Cross-Agent Resume Protocol

Whether continuing in the same session or taking over from a different model/agent:
1. Read `.go/active/<topic>/state.json`, `design.md`, `plan.md` (if present, especially `## Resume Snapshot`), and `.go/MEMORY.md` in one batched parallel turn.
2. If `phase === "awaiting_approval"` and the user has not approved `design.md`, stop and ask for approval first.
3. If `size !== "S"` and `plan.md` does not exist yet, run [04-plan.md](./04-plan.md) first.
4. Always trust disk state over stale chat memory. Review `Dead Ends` immediately so ruled-out paths are never repeated.

## 2. Execution Mode Selection

- **Inline Batched Mode** (`quick` / `S` tasks, 1–2 tightly coupled tasks, or hosts without subagents):
  - Execute directly in the main context using batched parallel reads/edits (`agy-fast` principle).
- **Parallel Subagent Mode** (`M`/`L` tasks with 3+ independent subtasks and disjoint file ownership, when subagent tools exist):
  - Dispatch isolated implementer subagents per task (or parallel wave per `parallel-group`).
  - Construct a narrow context packet: ONLY the task block from `plan.md`, relevant section of `design.md`, workspace rules from `.go/MEMORY.md`, `Dead Ends`, and Ponytail rules (plus `ddd.md` if backend domain work). Never dump full session history.
  - Main agent validates each subagent's diff against its `Owned Files` and updates checkpoints.

## 3. Implementation Discipline

- **Ponytail Minimalism**: Shortest complete working diff; reuse existing codebase helpers/patterns first; update every affected caller, fixture, and config; never cut trust-boundary validation, security, or error handling preventing data loss.
- **Implement First (No Test-First / No Speculative Tests)**: Implement the production behavior according to `design.md` first. Defer dedicated boundary test authoring to Stage 6 ([06-verify.md](./06-verify.md)).
- **Tiered CodeGraph**: Before altering shared symbols or fixing shared-code root causes (when `codegraph.available` is true), check `codegraph callers` / `impact` so no caller is missed. Run `codegraph sync` only when code actually changed.
- **Conditional Backend DDD**: When editing backend Domain/Application/API code, follow [ddd.md](./ddd.md). Never apply to frontend/UI or scripts.
- **Deferred Debt Tagging**: Mark any intentional known limitation with `// shortcut: <limit>, <when to upgrade>` (discoverable via `go-cli.mjs debt`).
- **Rulings, Not Stalls**: Decide minor ambiguities using `design.md` as authority and record `Ruling: <what> — <why>` in `## Resume Snapshot`. Stop to ask only for destructive/irreversible actions, security-sensitive decisions, external side effects (push/publish/deploy), or genuinely broken specs.

## 4. Mandatory Checkpointing (After Every Implementation Subtask)

1. Mark `- [x]` in `plan.md` (or `design.md` for `S` tasks).
2. Update `## Resume Snapshot` (`Next Task`, `Files Modified`, `Dead Ends`, `Rulings & Notes` — strictly redacted).
3. Sync `state.json`:
   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase executing --done <D> --total <N>
   ```

When all implementation subtasks finish, transition to Stage 6:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase verifying --done <D> --total <N>
```
Then immediately read and execute [06-verify.md](./06-verify.md).

## 5. Mid-Task Handoff (`/go-handoff` or `/go handoff`)

Whenever the user wants to pause, compact context, or switch models/agents mid-task:
1. Flush exact in-progress status, verified facts, modified files, **`Dead Ends`**, and exact next command into `## Resume Snapshot` in `plan.md` (or `design.md` if no `plan.md`).
2. Strictly redact any secrets/tokens/credentials.
3. Record handoff metadata in `state.json` (the CLI also runs deterministic secret-pattern detection):
   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" handoff "<topic>" \
     --next "<exact next step>" \
     [--dead-end "<ruled-out path>"]
   ```
4. Reply with a 3-line handoff summary and clickable links to `state.json` and `plan.md` / `design.md`.
