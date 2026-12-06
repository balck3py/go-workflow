# Phase 1–2: Brainstorm, Propose & Design Gate

Goal: converge on the right minimal design in as few turns as possible, grounded in reality, then stop for user approval.

## 1. Pre-Check & Context Grounding (Batch in 1 Turn)

From `go-cli.mjs probe`:
1. **Unarchived Check**: If `activeTasks` is non-empty, list them (topic, phase, next action) and ask whether to **archive**, **resume**, or **start a new task**.
2. **Memory & Lineage**: Read `.go/MEMORY.md` (parent + root + target child project) and check recent headings in `.go/DECISIONS.md`.
   - If the new request evolves an archived capability (e.g. `A` → `A1` → `A2`), read the **latest** matching `.go/archive/.../SUMMARY.md` and record `--supersedes <prev-topic>` so nothing regresses to an older version.
3. **Workspace-Adaptive Discovery**:
   - **Empty folder (`isEmpty: true`, greenfield)**: Use web search (if available) + engineering judgment to survey proven stacks/patterns and propose concrete directions.
   - **Multi-project parent folder (`isMultiProject: true`)**: Identify which child project(s) are in scope (using `.go/MEMORY.md` aliases if present; ask once if ambiguous). Record `--project <relpath>` when initializing.
   - **Existing project**: Inspect existing architecture first in one batched turn (CodeGraph `explore`/`query`/`impact` if available, plus key manifests/source files). **Strictly stay aligned with existing project architecture and conventions**; call out existing modules you will reuse. Never invent a parallel framework or ungrounded abstraction.
   - **Backend DDD check (conditional)**: If—and **only** if—the change designs or modifies backend business/domain layers (`Api -> Application -> Domain`), read [ddd.md](./ddd.md) before proposing options. Skip completely for frontend/UI, scripts, or pure config work.

## 2. Size the Work (Anti-Over-Engineering)

Pick the smallest size that fits:
- **`S` (Small fix / localized tweak)**: Skip multi-round brainstorming if intent is clear. Combine concise design + checklist into a single `design.md` (≤ 40 lines), still pause for quick user confirmation.
- **`M` (Feature / module change)**: 1–2 focused clarifying turns → 2–4 ranked options → `design.md`.
- **`L` (New project / cross-module architecture)**: Up to 3 focused clarifying turns → 2–4 ranked options → `design.md` (then dedicated `plan.md` after approval).

## 3. Focused Brainstorming & Ranked Options

- Never ask what the codebase, `MEMORY.md`, or `DECISIONS.md` already answers.
- Walk unresolved forks **decision-tree style (upstream root decisions first, downstream details later)**, asking at most **1–2 high-leverage questions per turn** and capping at **3 turns total**.
- **Attach a concrete recommended default answer to every question** (so the user can reply "all defaults" or override a single item). Record reasonable assumptions for minor details inside `design.md`.
- Present **2 to 4 concrete approaches**, **ranked from most recommended to least recommended**, with:
  1. **Core idea & existing modules reused**
  2. **Pros / trade-offs**
  3. **Ponytail minimalism verdict** (smallest complete diff? any new dependencies?)
- Wait for the user to choose an option before writing `design.md`.

## 4. Create Topic Folder & `design.md`

Choose a self-explanatory English **kebab-case** topic name (**≤ 10 words**, ideally 2–5 words, e.g. `add-jwt-refresh-rotation`).

Initialize via CLI:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" init "<topic>" --size <S|M|L> [--project <relpath>] [--supersedes <prev-topic>]
```

Write `.go/active/<topic>/design.md` concisely:

```markdown
# Design: <Title>

- **Topic**: `<topic>` | **Size**: `<S|M|L>` | **Project**: `<root or child path>`
- **Builds On / Supersedes**: `<prev-topic or none>`

## Goal & Background
2–4 lines on what problem this solves and why now.

## Chosen Approach
Selected option and why it beats alternatives.

## Reused Existing Modules
- `<path/symbol>` — how we reuse or extend it (mandatory for existing repos).

## Scope & Changes
- Files/modules to touch and exact behavioral changes.

## Explicitly Out of Scope (Ponytail Guardrail)
- Concrete things we are NOT building right now.

## Key Decisions & Assumptions
- Bullet list of decisions locked during discussion.
- Tag hard-to-reverse decisions (schema, public API contracts, auth/storage architecture) with `[Irreversible]` and a one-line rationale.

## Verification Strategy
- Exact command(s) or test(s) proving the change works.
```

*(For `S`-sized tasks, append a compact `## Resume Snapshot` + `## Tasks` checklist directly at the bottom of `design.md` so no separate `plan.md` is needed.)*

## 5. Hard Planning Boundary (Mandatory Gate)

Update state:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" update "<topic>" --phase awaiting_approval
```

Then **STOP immediately**. Present a clickable link to `.go/active/<topic>/design.md`, summarize the chosen approach in 3–5 lines, and ask the user to review and confirm before moving to execution (`/go-run`). Do NOT edit project source code in this phase.
