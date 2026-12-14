---
name: go
description: >
  Lean, token-efficient, resumable development workflow uniting structured
  brainstorming, minimal design gates, Ponytail minimalism, CodeGraph tiered
  search, batched execution/subagents, code review, mandatory archiving with
  evolution lineage, and folder-level workspace memory. Use when the user
  invokes /go (or go:new, go:run, go:review, go:archive, go:status), starts a
  feature/bugfix/design workflow, wants to resume across sessions/models/agents,
  or manages project workflow state and memory.
license: MIT
---

# `go` — Lean Resumable Dev Workflow

One streamlined 5-stage loop: **Brainstorm → Design (gate) → Plan & Execute → Code Review → Mandatory Archive**.
Zero bureaucracy, low token overhead, resumable across sessions, models, and agents.

## 0. First Action (Always 1 Call)

Run the bundled zero-dependency probe script relative to this skill directory (resolve `<SKILL_DIR>` to the folder containing this `SKILL.md`):

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" probe
```

This single call returns workspace mode (empty / single-project / multi-project), CodeGraph availability, hierarchical `.go/MEMORY.md`, recent `.go/DECISIONS.md` lineage, and every unarchived task under `.go/active/`.

- **If `.go/MEMORY.md` exists** (parent, root, or target child project): read it immediately to respect project aliases, workspace rules, and gotchas.
- **If `.go/DECISIONS.md` exists**: scan the top entries before proposing changes so iterations build on the latest version (`A1`, not outdated `A`).
- **If unarchived tasks exist** when starting new work: display a concise status summary and prompt the user to **resume**, **archive** the old task first, or **confirm opening a new task** alongside it.

## 1. Progressive Phase Routing

Load **only** the reference doc for the active phase (never preload all references):

| Intent / Shortcut | Phase | Read Only |
| :--- | :--- | :--- |
| `/go new`, `/go-new`, `/go:new`, new idea/bug/feature | Brainstorm & Design | [references/brainstorm.md](./references/brainstorm.md) |
| `/go plan`, generate implementation plan only | Plan Gate (`M`/`L`) | [references/execute.md](./references/execute.md) §2 (writes `plan.md` and stops) |
| `/go run`, `/go-run`, `/go:run`, implement / resume approved plan | Execute & Resume | [references/execute.md](./references/execute.md) |
| `/go review`, `/go-review`, `/go:review`, review code | Code Review | [references/review.md](./references/review.md) |
| `/go archive`, `/go-archive`, `/go:archive`, finish & archive | Mandatory Archive | [references/archive.md](./references/archive.md) |
| `/go handoff`, pause / switch model or agent mid-task | Mid-Task Handoff | Read [references/execute.md](./references/execute.md) §6 (flush sanitized snapshot + dead ends) |
| `/go status`, `/go-status`, `/go:status`, check progress | Status Snapshot | Run `go-cli.mjs status` and reply directly |
| `/go remember <note>` / save alias, term, or workspace rule | Workspace Memory | Run `go-cli.mjs memory add --text "<note>" --section "<section>"` |

If the user simply invokes `/go` with no subcommand (**read-only briefing — never edit code or scan source files**):
- 1 active task exists → read ONLY `.go/active/<topic>/state.json` + `Resume Snapshot`, report current phase/progress/next step, and ask how to proceed (never start editing automatically).
- Multiple active tasks exist → show `go-cli.mjs status` and ask which to resume/archive, or start new.
- No active tasks exist → enter Brainstorm & Design.

## 2. Non-Negotiable Guardrails

1. **Ponytail Minimalism (Anti-Bloat)**: Build the smallest complete change that solves the task. Reuse existing codebase modules/patterns before inventing anything new. No speculative abstractions, unasked options, or "for later" scaffolding. Mark known deferred limits with `shortcut: <limit>, <when to upgrade>`.
2. **Tiered CodeGraph + Graceful Fallback**:
   - If `probe` shows `codegraph.available: true`, use `codegraph` (`init` if uninitialized, `sync` only when code changed) for cross-file symbol lookup, call chains (`callers`/`callees`), impact analysis, and unfamiliar modules.
   - Skip `codegraph` for known file paths, configs, docs, or literal string searches.
   - If `codegraph` is not installed, silently fall back to native search tools without erroring.
3. **Batched Calls (`agy-fast` Principle)**: Batch independent read-only inspections (files, probes, checks) into parallel tool calls in a single turn. Keep replies short and readable in one pass.
4. **Hard Design & Plan Gates**: Never edit project source code until `design.md` is approved **and** (for `M`/`L` tasks) `plan.md` exists and has been reviewed. Never generate `plan.md` and start modifying source code in the same turn.
5. **No Forgotten Review or Archive**:
   - After execution completes, transition state to `pending_review` and prompt for `/go-review`. Review can only be skipped if the user explicitly opts out (`--review skipped_by_user`).
   - **Archiving is mandatory and cannot be skipped** (including after bug fixes). Always prompt for `/go-archive` once implementation/review finishes.
6. **Cross-Session / Cross-Agent Continuity**: Persist phase transitions to `.go/active/<topic>/state.json` via `go-cli.mjs update` and keep `## Resume Snapshot` (including `Dead Ends`) current in `plan.md` (or `design.md` for `S`-sized tasks) so any new session, model, or agent can resume or archive without prior chat history.
7. **Sanitization Redline**: Never write secrets, tokens, API keys, passwords, connection strings, or sensitive personal/customer data into any `.go/` file (`state.json`, `design.md`, `plan.md`, `SUMMARY.md`, `DECISIONS.md`, `MEMORY.md`). Always redact before writing.
8. **Conditional Backend DDD**: Load [references/ddd.md](./references/ddd.md) **only** for backend domain/service architecture work (`Api -> Application -> Domain`); never load or apply it to frontend/UI, scripts, or config tasks.
9. **Executable Over Prose**: Never add prose rules (`MEMORY.md`, `AGENTS.md`, docs) for anything types, linters, analyzers, hooks, or tests can enforce mechanically. Convert recurring failure modes into executable checks; keep only irreducible judgment calls, aliases, and non-automatable gotchas.
10. **Main-Context Read Budget**: Never preload full source files for future subtasks into the main conversation. Creating `plan.md` uses `.go/` docs (and targeted `codegraph` queries if needed) — zero bulk file reads. During execution, read only the active subtask's exact slices (`StartLine`/`EndLine` or `codegraph node`); for `M`/`L` tasks with ≥3 subtasks or >8 source files to inspect, **mandatorily dispatch isolated subagents** to keep the main context lean.
