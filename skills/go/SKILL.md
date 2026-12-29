---
name: go
description: >
  Lean, token-efficient, resumable development workflow uniting capability-based
  triage, OpenSpec-style current-truth capability specs (with hidden update-by
  lineage), minimal design gates, Ponytail minimalism, CodeGraph tiered search,
  batched execution/subagents, code review, mandatory archiving, and workspace
  memory. Use when the user invokes /go (or go:new, go:run, go:review,
  go:archive, go:status), asks /go <request> to triage whether a change needs a
  full workflow or a git-only tweak, starts a feature/change/refactor workflow,
  or resumes across sessions/models/agents.
license: MIT
---

# `go` — Lean Capability-Driven Dev Workflow

One disciplined loop when capability truth changes — **Brainstorm & Capability Delta → Design (gate) → Plan & Execute → Code Review → Mandatory Archive & Spec Merge** — and zero `.go/` ceremony when it does not.
Low token overhead, zero `S/M/L` sizing guesswork, resumable across sessions, models, and agents.

## 0. First Action (Always 1 Call)

Run the bundled zero-dependency probe script relative to this skill directory (resolve `<SKILL_DIR>` to the folder containing this `SKILL.md`):

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" probe
```

This single call returns workspace mode (empty / single-project / multi-project), CodeGraph availability, hierarchical `.go/MEMORY.md`, the `.go/specs/` capability index (lineage stripped), and every unarchived task under `.go/active/` (including concurrent capability overlap warnings).

- **If `.go/MEMORY.md` exists** (parent, root, or target child project): read it immediately to respect project aliases, workspace rules, and gotchas.
- **If `.go/specs/` capabilities exist**: inspect only the capabilities relevant to the request via `node "<SKILL_DIR>/scripts/go-cli.mjs" spec show <capability>` (which strips `<!-- by: ... -->` lineage automatically). **Never** read `.go/specs/*.md` directly or `.go/DECISIONS.md` by default — keeping `update-by` references out of context prevents pulling historical archives into normal turns.
- **If unarchived tasks exist** when starting new work: check whether the request folds into an active task, or prompt the user to **resume**, **archive** the old task first, or **confirm opening a parallel task** (calling out any capability overlap).

## 1. Progressive Phase Routing

Load **only** the reference doc for the active phase (never preload all references):

| Intent / Shortcut | Mode / Phase | Read Only |
| :--- | :--- | :--- |
| `/go` (bare, no request) | Read-Only Briefing | Inspect `probe` + active `state.json`/`Resume Snapshot` only (below) |
| `/go <request>` (unsure if flow needed) | Capability Triage → Fold / Full Flow / Git-Only | [references/brainstorm.md](./references/brainstorm.md) §1–§2 |
| `/go-new <request>`, `/go new`, `/go:new` | Mandatory Full Flow (skips triage) | [references/brainstorm.md](./references/brainstorm.md) §1, §3–§5 |
| `/go plan`, generate implementation plan only | Plan Gate (`>3` tasks or `>5` files) | [references/execute.md](./references/execute.md) §2 (writes `plan.md` and stops) |
| `/go run`, `/go-run`, `/go:run`, implement / resume | Execute & Resume | [references/execute.md](./references/execute.md) |
| `/go review`, `/go-review`, `/go:review`, review code | Code Review | [references/review.md](./references/review.md) |
| `/go archive`, `/go-archive`, `/go:archive`, finish | Mandatory Archive & Spec Merge | [references/archive.md](./references/archive.md) |
| `/go handoff`, pause / switch model or agent mid-task | Mid-Task Handoff | [references/execute.md](./references/execute.md) §6 |
| `/go status`, `/go-status`, `/go:status` | Status & Capability Snapshot | Run `go-cli.mjs status` and reply directly |
| `/go remember <note>` / save alias, term, or rule | Workspace Memory | Run `go-cli.mjs memory add --text "<note>" --section "<section>"` |

If the user invokes bare `/go` with **no request** (**strictly read-only — never edit code or scan source files**):
- 1 active task exists → read ONLY `.go/active/<topic>/state.json` + `Resume Snapshot`, report current phase/progress/next step, and ask how to proceed.
- Multiple active tasks exist → show `go-cli.mjs status` (highlighting any capability overlaps) and ask which to resume/archive, or describe a new change.
- No active tasks exist → report clean status (and indexed capability count) and invite `/go <request>` (auto-triaged) or `/go-new <request>` (full workflow).

## 2. Non-Negotiable Guardrails

1. **Ponytail Minimalism (Anti-Bloat)**: Build the smallest complete change that solves the task. Reuse existing codebase modules/patterns before inventing anything new. No speculative abstractions, unasked options, or "for later" scaffolding. Mark known deferred limits with `shortcut: <limit>, <when to upgrade>`.
2. **Tiered CodeGraph + Graceful Fallback**:
   - If `probe` shows `codegraph.available: true`, use `codegraph` (`init` if uninitialized, `sync` only when code changed) for cross-file symbol lookup, call chains (`callers`/`callees`), impact analysis, and unfamiliar modules.
   - Skip `codegraph` for known file paths, configs, docs, or literal string searches.
   - If `codegraph` is not installed, silently fall back to native search tools without erroring.
3. **Batched Calls (`agy-fast` Principle)**: Batch independent read-only inspections (files, probes, `spec show` calls, checks) into parallel tool calls in a single turn. Keep replies short and readable in one pass.
4. **Hard Design & Plan Gates**: For every full workflow task (all `/go-new` invocations and any `/go <request>` triaged as a capability change), never edit project source code until `design.md` (with `## Capability Delta`) is approved — and when work exceeds **3 tasks or 5 files**, until `plan.md` exists and is confirmed in a separate turn. Never generate `plan.md` and start modifying source code in the same turn. (Git-only `/go <request>` tweaks follow `brainstorm.md` §2.)
5. **No Forgotten Review or Archive**:
   - Every active task under `.go/active/<topic>/` transitions to `pending_review` after execution and prompts for `/go-review`. Review can only be skipped on explicit user opt-out (`--review skipped_by_user`).
   - **Archiving is mandatory and cannot be skipped** for any active task. `/go-archive` merges `Capability Delta` into `.go/specs/`, validates specs, and stamps per-item lineage.
6. **Cross-Session / Cross-Agent Continuity**: Persist phase transitions and touched capabilities (`--caps`) to `.go/active/<topic>/state.json` via `go-cli.mjs update` and keep `## Resume Snapshot` (including `Dead Ends`) current in `plan.md` (or in `design.md` when inline `## Plan` is used for `≤3` tasks and `≤5` files).
7. **Sanitization Redline**: Never write secrets, tokens, API keys, passwords, connection strings, or sensitive personal/customer data into any `.go/` file (`state.json`, `design.md`, `plan.md`, `SUMMARY.md`, `.go/specs/*.md`, `DECISIONS.md`, `MEMORY.md`). Always redact before writing.
8. **Conditional Backend DDD**: Load [references/ddd.md](./references/ddd.md) **only** for backend domain/service architecture work (`Api -> Application -> Domain`); never load or apply it to frontend/UI, scripts, or config tasks.
9. **Executable Over Prose**: Never add prose rules (`MEMORY.md`, `AGENTS.md`, docs) for anything types, linters, analyzers, hooks, or tests can enforce mechanically. Convert recurring failure modes into executable checks; keep only irreducible judgment calls, aliases, and non-automatable gotchas.
10. **Main-Context Read Budget & Lineage Isolation**: Read capability specs **only** via `go-cli.mjs spec show <cap>` (lineage stripped); pass `--with-lineage` (and read the referenced archived `SUMMARY.md`) **only** when the user asks *why*, review uncovers a conflict, or a delta overturns an existing requirement/constraint. Never preload full source files for future subtasks into the main conversation; for flows with **≥3 subtasks** or any subtask inspecting **>8 source files**, **mandatorily dispatch isolated subagents**.
