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
3. **Workspace-Adaptive Discovery (Protect Main Context)**:
   - **Isolate heavy research**: When grounding requires broad source exploration or external docs/web research, dispatch an isolated exploration/research subagent (primary sources only: official docs, source code, specs) and return only distilled findings + pointers to the main context.
   - **Empty folder (`isEmpty: true`, greenfield)**: Survey proven stacks/patterns against primary sources and propose concrete directions.
   - **Multi-project parent folder (`isMultiProject: true`)**: Identify in-scope child project(s) via `.go/MEMORY.md` aliases (ask once if ambiguous) and pass `--root <child-dir>` (or `--project <relpath>`) consistently.
   - **Existing project**: Inspect architecture in one batched turn (CodeGraph `explore`/`query`/`impact` if available, plus key manifests). For refactors or architecture cleanups, check `git log --oneline` hotspots first instead of scanning cold code. Align with existing conventions and call out modules to reuse.
   - **Backend DDD check (conditional)**: Read [ddd.md](./ddd.md) **only** when designing or modifying backend domain/application layers (`Api -> Application -> Domain`). Skip for frontend/UI, scripts, or config work.

## 2. Entry Triage (`/go <request>` vs. `/go-new <request>`)

- **Invoked via `/go-new <request>`**: **Skip triage.** Proceed directly to **§3–§5** (behavior-preserving refactors declare `Capability Delta: none — <reason>`).
- **Invoked via `/go <request>`**: Classify by **one criterion — whether capability specs change**, in order:

| # | Condition | Action |
| :---: | :--- | :--- |
| **1** | **Same intent as an active flow** in `.go/active/` | Fold into that active flow (update its `design.md` / `plan.md`) instead of opening a second task. |
| **2** | **Changes capability truth** (`ADDED` / `MODIFIED` / `REMOVED` on a new or existing capability — e.g., date list → date picker, flat form → card editor, adding i18n) | State a 1-line verdict ("Modifies `<capability>` — opening full workflow; say if you prefer otherwise") and proceed to **§3–§5**. |
| **3** | **No capability change** (CSS/color/spacing polish, simple bug fix restoring spec behavior, pure internal refactor with zero contract change, typo/copy tweak) | State a 1-line verdict ("No capability spec change — handling git-only without `.go/` files") and run the **Git-Only Fast Path** below. *(For hard/multi-round/ops bugs, route to [debug.md](./debug.md).)* |
| **4** | **Ambiguous** whether capability truth changes | Ask **1** clarifying question with a concrete recommended default. |

### Git-Only Fast Path (Rule 3 Only — Zero `.go/` Files)
- **Unambiguous tweak**: Apply the minimal edit, run verification, and report concisely.
- **Any trade-off or UX choice**: Show the proposed edit/diff first and wait for a quick `"yes"` before editing.
- **Git discipline**: Leave git commits to the user; end with a suggested one-line commit message.
- **Mid-edit escalation**: If editing uncovers a capability contract change or non-trivial design fork, stop immediately, tell the user, and escalate to **§3–§5**.

## 3. Frontier Brainstorming & Ranked Options (Full Workflow)

- **Facts are your job; decisions are the user's**: Look up codebase, `MEMORY.md`, `spec show`, or doc facts yourself (or via subagent) before asking. Put only genuine decisions to the user.
- **Work the decision-tree frontier in rounds**: Ask all currently unblocked root decisions in one round (defer downstream questions whose prerequisites are still open), max **3 turns total**.
- **Phrase for fast confirmation & push back when warranted**: Attach a concrete recommended default to every question and word it so replying `"yes"` accepts your recommendation. Challenge fuzzy/overloaded domain nouns against `.go/MEMORY.md` and actual code — and if a request or proposed direction overcomplicates the problem when a simpler path exists, push back directly and present the simpler option.
- Present **2 to 4 concrete approaches**, **ranked most recommended → least recommended**, covering:
  1. **Core idea & reused existing modules**
  2. **Pros / trade-offs**
  3. **Ponytail & Deep Modules verdict** (smallest complete diff? passes the **Deletion Test** — does removing any proposed wrapper eliminate complexity? satisfies **1 adapter = hypothetical seam, 2 adapters = real seam**? any new dependencies?)
- **Optional Design It Twice**: For high-risk or `[Irreversible]` interface forks, optionally spin up 2–3 parallel subagents with opposing constraints (minimal entry points vs. common-caller ergonomics vs. ports & adapters) and compare by depth, locality, and seam placement.
- Wait for the user to pick an approach before writing `design.md` (if zero forks remain on a localized delta, pair the clear winner with 1 alternative and ask to confirm writing `design.md`).

## 4. Initialize Topic & Write `design.md`

Choose a self-explanatory English **kebab-case** topic name (**≤ 10 words**, ideally 2–5 words, e.g. `booking-date-picker`).

Initialize via CLI (declaring touched capabilities via `--caps` so `probe` detects concurrent overlaps):
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" init "<topic>" [--caps <cap1,cap2>] [--project <relpath>]
```

Write `.go/active/<topic>/design.md` so it is **self-contained and handoff-ready** for a fresh session entering `/go plan`:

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
- Locked decisions; tag `[Irreversible]` ONLY when all 3 hold: (1) hard to reverse, (2) surprising without context, (3) result of a real trade-off.

## Rejected Options & Research Pointers
<!-- Keep ultra-compact so a fresh /go plan session never re-runs research or revisits dead ends; omit empty bullets -->
- **Rejected**: `<option> — <why not, strictly 1–2 sentences max>`
- **Pointers**: `<high-recompute-cost finding, library version, primary URL, or file:line>`
- **Dead Ends**: `<ruled-out path — why it failed>`

## Verification Strategy
- Pre-agreed public testing seam(s) (what each catches and misses) + exact command(s) proving the change works.
```

### Capability Delta & Elastic Plan Rules
- **Lazy Capability Initialization**: Establish a capability's baseline + new change via `ADDED` items the first time a flow touches it (check its latest archived `SUMMARY.md` once if needed); never backfill unrelated features.
- **Explicit `none` (`/go-new` only)**: `/go <request>` triaged flows MUST change at least one capability. Only `/go-new` behavior-preserving refactors/infra may declare `none — <one-line justification>`.
- **Never Reuse Removed IDs**: Inspect existing `R*` / `C*` numbers in `spec show <cap>` and assign the next unused integer for `ADDED` items.
- **Elastic Inline Plan (`≤3` tasks AND `≤5` files)**: Append `## Resume Snapshot` (with `Updated: YYYY-MM-DD HH:MM`) and `## Plan` (`- [ ] **T1**: ...` with `Files`, `Scope`, `Verify`) directly at the bottom of `design.md` so design and plan are approved in one gate. When work exceeds **3 tasks OR 5 files**, omit `## Plan` — a dedicated `plan.md` will be written and confirmed at Gate B in `/go plan` / `/go-run`.

## 5. Hard Planning Boundary (Mandatory Gate)

Update state:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase awaiting_approval [--caps <cap1,cap2>]
```

**Done when**: `design.md` is on disk, `state.json` is `awaiting_approval`, and you have presented a clickable link to `.go/active/<topic>/design.md` (with any capability overlap warning) plus a 3–5 line summary of the capability delta and chosen approach. **STOP immediately** and wait for user approval before editing any source code.

*(High-context tip: once `design.md` is approved, if this session's context is already ≥75–80% from heavy research, tell the user they can start a fresh session / `/clear` and run `/go plan` directly — `design.md` already preserves all decisions, rejected options, and pointers without lossy `/compact`.)*
