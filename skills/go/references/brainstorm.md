# Phase 1–2: Triage, Brainstorm, Capability Delta & Design Gate

Goal: decide cleanly whether a request needs a tracked workflow, ground against current capability truth without historical context bloat, and converge on a minimal approved `design.md`.

## 1. Pre-Check & Capability Grounding (Batch in 1 Turn)

From `go-cli.mjs probe`:
1. **Active Tasks & Overlap Check**: If `activeTasks` is non-empty, inspect whether the incoming request shares intent or capabilities with an active flow.
2. **Memory & Current Capability Truth**:
   - Read `.go/MEMORY.md` (parent + root + target child project) if present.
   - Scan `probe.specs` (one-line capability index). Read relevant capability specs **exclusively** via:
     ```bash
     node "<SKILL_DIR>/scripts/go-cli.mjs" spec show "<capability>"
     ```
   - **Strict Lineage Isolation**: Do **NOT** read `.go/specs/*.md` directly and do **NOT** read `.go/DECISIONS.md` or `.go/archive/` during normal grounding. Call `go-cli.mjs spec show "<capability>" --with-lineage` (and read the cited `.go/archive/<id>/SUMMARY.md`) **only** if the user asks *why* a capability behaves a certain way or your proposed change overturns an existing `R*`/`C*` item (especially `[Irreversible]`).
3. **Workspace-Adaptive Discovery**:
   - **Empty folder (`isEmpty: true`, greenfield)**: Use web search (if available) + engineering judgment to survey proven stacks/patterns and propose concrete directions.
   - **Multi-project parent folder (`isMultiProject: true`)**: Identify which child project(s) are in scope (using `.go/MEMORY.md` aliases if present; ask once if ambiguous). Pass `--root <child-dir>` (or `--project <relpath>`) consistently.
   - **Existing project**: Inspect existing architecture in one batched turn (CodeGraph `explore`/`query`/`impact` if available, plus key manifests/files). **Strictly align with existing architecture and conventions** and call out modules to reuse.
   - **Backend DDD check (conditional)**: If—and **only** if—the change designs or modifies backend domain/application layers (`Api -> Application -> Domain`), read [ddd.md](./ddd.md) before proposing options. Skip for frontend/UI, scripts, or config work.

## 2. Entry Triage (`/go <request>` vs. `/go-new <request>`)

- **Invoked via `/go-new <request>`**: **Skip triage.** The user explicitly requested the full workflow. Proceed directly to **§3–§5** (even for behavior-preserving architectural refactors, which declare `Capability Delta: none — <reason>`).
- **Invoked via `/go <request>`**: Classify using **one criterion — whether capability specs change**, applying these rules in order:

| # | Condition | Action |
| :---: | :--- | :--- |
| **1** | **Same intent as an active flow** in `.go/active/` | Fold into that active flow (update its `design.md` / `plan.md`), do not open a second task. |
| **2** | **Changes capability truth** (`ADDED` / `MODIFIED` / `REMOVED` on a new or existing capability — e.g., date list → date picker, flat form → card editor, adding i18n) | State a 1-line triage verdict ("This modifies `<capability>` — opening a full workflow; say if you prefer otherwise") and proceed to **§3–§5**. |
| **3** | **No capability change** (CSS/color/spacing polish, bug fix restoring behavior already promised by the spec/code, pure internal refactor with zero contract change, typo/copy tweak) | State a 1-line verdict ("No capability spec change — handling git-only without `.go/` files") and run the **Git-Only Fast Path** below. |
| **4** | **Ambiguous** whether capability truth changes | Ask **1** clarifying question with a concrete recommended default. |

### Git-Only Fast Path (Rule 3 Only — Zero `.go/` Files)
- **Completely unambiguous** (e.g., "change primary button to blue", "fix disabled state bug on submit"): make the minimal edit, run verification, and report concisely.
- **Any trade-off or UX choice**: show the whole proposed edit/diff in your message first and wait for a quick "yes" before editing files.
- **Git discipline**: Do **not** auto-commit; end your completion message with a suggested one-line commit message.
- **Mid-edit escalation**: If editing reveals a capability contract change or non-trivial design fork, **stop immediately**, tell the user, and escalate to **§3–§5** (full workflow).

## 3. Focused Brainstorming & Ranked Options (Full Workflow)

- Never ask what the codebase, `MEMORY.md`, or `spec show` already answers.
- Walk unresolved forks **decision-tree style (upstream root decisions first, downstream details later)**, asking at most **1–2 high-leverage questions per turn**, capped at **3 turns total**, with a **concrete recommended default answer** on every question.
- Present **2 to 4 concrete approaches**, **ranked most recommended → least recommended**, covering:
  1. **Core idea & existing modules reused**
  2. **Pros / trade-offs**
  3. **Ponytail minimalism verdict** (smallest complete diff? any new dependencies?)
- Wait for the user to choose an option before writing `design.md` (if zero forks remain and one obvious minimal approach clearly wins on a localized delta, you may pair it with 1 alternative and ask to confirm writing `design.md`).

## 4. Initialize Topic & Write `design.md`

Choose a self-explanatory English **kebab-case** topic name (**≤ 10 words**, ideally 2–5 words, e.g. `booking-date-picker`).

Initialize via CLI (declaring touched capabilities via `--caps` so `probe` detects concurrent overlaps):
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" init "<topic>" [--caps <cap1,cap2>] [--project <relpath>]
```

Write `.go/active/<topic>/design.md`:

```markdown
# Design: <Title>

- **Topic**: `<topic>` | **Project**: `<root or child path>` | **Capabilities**: `<cap1, cap2 or none>`

## Goal & Background
2–4 lines on what problem this solves and why now.

## Capability Delta
### <capability-slug>
- MODIFIED R1 <Title>: <new current truth> (Previously: <prior behavior>)
- ADDED R4 <Title>: <new behavior contract>
- ADDED C2 [Irreversible] <constraint or decision>
- REMOVED R2 (Reason: <why retired>)

## Chosen Approach
Selected option and why it beats alternatives.

## Reused Existing Modules
- `<path/symbol>` — how we reuse or extend it (mandatory for existing repos).

## Scope & Changes
- Files/modules to touch and exact behavioral changes.

## Explicitly Out of Scope (Ponytail Guardrail)
- Concrete things we are NOT building right now.

## Key Decisions & Assumptions
- Decisions locked during discussion; tag hard-to-reverse choices with `[Irreversible]` and a one-line rationale.

## Verification Strategy
- Exact command(s) or test(s) proving the change works.
```

### Capability Delta & Elastic Plan Rules
- **Lazy Capability Initialization**: Never backfill specs for unrelated old features. When touching an existing feature that has no `.go/specs/<capability>.md` yet, establish its baseline + new change via `ADDED` items under `### <capability>` (check its latest archived `SUMMARY.md` once if needed to avoid dropping critical constraints).
- **Explicit `none` (`/go-new` only)**: Flows entered via `/go <request>` triage MUST change at least one capability. Only `/go-new` flows for behavior-preserving refactors/infra may write `none — <one-line justification>` under `## Capability Delta`.
- **Never Reuse Removed IDs**: Inspect existing `R*` / `C*` numbers in `spec show <cap>` and assign the next unused integer for `ADDED` items.
- **Elastic Inline Plan (`≤3` tasks AND `≤5` files)**: Append `## Resume Snapshot` and a `## Plan` task checklist (`- [ ] **T1**: ...` with `Files`, `Scope`, `Verify`) directly at the bottom of `design.md` so design and plan are approved together in one gate. If the work requires **>3 tasks OR >5 files**, omit `## Plan` from `design.md` — a dedicated `plan.md` will be written and reviewed at Gate B in `/go-run`.

## 5. Hard Planning Boundary (Mandatory Gate)

Update state:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase awaiting_approval [--caps <cap1,cap2>]
```

Then **STOP immediately**. Present a clickable link to `.go/active/<topic>/design.md` (mentioning any capability overlap warning from `probe`), summarize the capability delta and chosen approach in 3–5 lines, and wait for user approval before `/go-run`. Do NOT edit project source code in this phase.
