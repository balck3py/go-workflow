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
1. **Target file**: Overwrite `## Resume Snapshot` in `.go/active/<topic>/plan.md` (or `design.md` if no `plan.md`). If no active `go` task exists (ad-hoc session), write a standalone `.go/handoff-latest.md` using the same structure.
2. **Canonical handoff rules** (sort by relevance to the next step, never append chronological chat logs):
   - **Overwrite & deduplicate**: Keep one canonical latest entry per fact—replace stale state instead of appending history.
   - **Preserve rejected options & dead ends**: Record 1-line `Rejected Options` (`<option> — why not`) and `Dead Ends` (`Tried Y — failed because Z`).
   - **Distill tool output by recompute cost**: Drop raw dumps and cheap/deterministic scans; keep only key facts with exact evidence pointers (`file:line`, command) when recomputing is slow, expensive, or error-prone.
   - **Verbatim whitelist**: Keep **IDs, file paths, versions, commands, verbatim error messages, and key decisions** word-for-word; paraphrase everything else, favoring *why* over *how* unless non-obvious.
   - **Sanitize strictly**: Verify zero secrets, tokens, passwords, or connection strings are written.
   - **Cold-start exit test**: Before finishing, verify a brand-new agent reading ONLY this snapshot can continue without asking the user to repeat anything.
3. If an active task exists, record handoff metadata in `state.json` (the CLI also runs deterministic secret-pattern detection):
   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" handoff "<topic>" \
     --next "<exact next step>" \
     [--dead-end "<ruled-out path>"]
   ```
4. Reply with a 3-line handoff summary and clickable links to the updated artifact(s).
