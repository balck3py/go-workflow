---
name: go
description: >
  Lean, token-efficient capability-driven dev workflow: capability triage,
  current-truth specs with hidden lineage, design/plan gates, Deep Modules &
  Ponytail minimalism, Zero-Read Fast Handoff, parallel two-axis review,
  backend/ops debugging with runbooks, mandatory archiving, and workspace
  memory. Use when invoking /go (or go:new, go:run, go:review, go:archive,
  go:status, go:ui, /go debug, /go handoff), triaging a request, starting/resuming a
  workflow, or diagnosing hard backend/ops bugs.
license: MIT
---

# `go` — Lean Capability-Driven Dev Workflow

One disciplined loop when capability truth changes — **Brainstorm & Capability Delta → Design (gate) → Plan & Execute → Code Review → Mandatory Archive & Spec Merge** — and zero `.go/` ceremony when it does not.
Low token overhead, zero `S/M/L` sizing guesswork, resumable across sessions, models, and agents.

> **Model check**: At runtime, design tasks (`/go`, `/go-new`, `/go plan`, `/go-review`, `/go-ui`) expect `Claude` / `GPT` / `Gemini 4 Carbon` / `Gemini 4 Neon` (proceed by default if matched; otherwise promptly remind the user to switch); execution tasks (`/go-run`, `/go-archive`) on those models should promptly remind the user to switch — defaulting to `Helium high` if unspecified, or the `high` tier for any user-specified model.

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
| `/go review`, `/go-review`, `/go:review`, review code | Two-Axis Code Review | [references/review.md](./references/review.md) |
| `/go archive`, `/go-archive`, `/go:archive`, finish | Mandatory Archive & Spec Merge | [references/archive.md](./references/archive.md) |
| `/go debug <symptom>`, hard bug / ops diagnosis | Backend & Ops Diagnosis + Runbooks | [references/debug.md](./references/debug.md) |
| `/go handoff`, pause / switch model or agent mid-task | Zero-Read Fast Handoff | [references/execute.md](./references/execute.md) §6 |
| `/go status`, `/go-status`, `/go:status` | Status & Capability Snapshot | Run `go-cli.mjs status` and reply directly |
| `/go remember <note>` / save alias, term, or rule | Workspace Memory | Run `go-cli.mjs memory add --text "<note>" --section "<section>"` |
| `/go ui`, `/go-ui`, `/go:ui` | Pure Frontend Skill Router | Delegate to sibling [../go-ui/SKILL.md](../go-ui/SKILL.md) (no `go-cli.mjs probe` needed) |

If the user invokes bare `/go` with **no request** (**strictly read-only — inspect `.go/` state only, zero source reads or edits**):
- 1 active task exists → read ONLY `.go/active/<topic>/state.json` + `Resume Snapshot`, report current phase/progress/next step, and ask how to proceed.
- Multiple active tasks exist → show `go-cli.mjs status` (highlighting any capability overlaps) and ask which to resume/archive, or describe a new change.
- No active tasks exist → report clean status (and indexed capability count) and invite `/go <request>` (auto-triaged), `/go-new <request>` (full workflow), or `/go debug <symptom>` (hard bug/ops diagnosis).

## 2. Non-Negotiable Guardrails

1. **Ponytail Minimalism & Deep Modules**: Build the smallest complete diff; reuse existing codebase modules/patterns first. Apply the **Deletion Test** (cut pass-through wrappers whose removal eliminates complexity) and the **Seam Rule** (1 adapter = hypothetical seam; 2 adapters = real seam). Mark intentional deferred limits with `shortcut: <limit>, <when to upgrade>`.
2. **Tiered CodeGraph + Graceful Fallback**:
   - When `probe` shows `codegraph.available: true`, use `codegraph` (`init` if uninitialized, `sync` only after code edits) for cross-file symbol lookup, call chains (`callers`/`callees`), impact analysis, and unfamiliar modules.
   - Use native tools directly for known file paths, configs, docs, or literal string searches, and fall back silently when `codegraph` is absent.
3. **Batched Calls (`agy-fast` Principle)**: Batch independent read-only inspections (files, probes, `spec show` calls, checks) into parallel tool calls in a single turn. Keep replies short and scannable in one pass.
4. **Hard Design & Plan Gates**: For every full workflow task (all `/go-new` invocations and any `/go <request>` triaged as a capability change), get explicit user approval on `design.md` (with `## Capability Delta`) before editing source code — and when work exceeds **3 tasks or 5 files**, write and confirm `plan.md` in a separate turn before editing code. (Git-only `/go <request>` tweaks follow `brainstorm.md` §2.)
5. **No Forgotten Review or Archive**:
   - Every active task transitions to `pending_review` after execution and prompts for `/go-review`. Review may be skipped only on explicit user opt-out (`--review skipped_by_user`).
   - **Archiving is mandatory and cannot be skipped** for any active task. `/go-archive` merges `Capability Delta` into `.go/specs/`, validates specs, and stamps per-item lineage.
6. **Zero-Loss Continuity & Fast Handoff**: Persist phase transitions and touched capabilities (`--caps`) to `.go/active/<topic>/state.json` via `go-cli.mjs update` and maintain a timestamped `## Resume Snapshot` (with `Dead Ends` and 1–2 sentence `Rejected Options`). Near high context (≥75–80%), use **Zero-Read Fast Handoff** (no new source reads; 1 write + 1 CLI update) or start a fresh session directly from `design.md` at the Design → Plan boundary.
7. **Sanitization Redline**: Redact all secrets, tokens, JWTs, API keys, passwords, connection strings, kubeconfig secrets, and sensitive personal/customer data (`<REDACTED>`) before writing any `.go/` file (`state.json`, `design.md`, `plan.md`, `SUMMARY.md`, `.go/specs/*.md`, `.go/runbooks/*.md`, `DECISIONS.md`, `MEMORY.md`).
8. **Conditional Backend DDD**: Load [references/ddd.md](./references/ddd.md) **only** for backend domain/service architecture work (`Api -> Application -> Domain`); skip it for frontend/UI, scripts, or config tasks.
9. **Executable Over Prose**: Convert mechanically enforceable rules and recurring failure modes into types, linters, analyzers, hooks, or tests rather than Markdown prose (`MEMORY.md`, `AGENTS.md`). Keep only irreducible judgment calls, aliases, and non-automatable gotchas.
10. **Main-Context Read Budget & Lineage Isolation**: Read capability specs via `go-cli.mjs spec show <cap>` (lineage stripped); pass `--with-lineage` (and read the cited archived `SUMMARY.md`) only when the user asks *why*, review uncovers a conflict, or a delta overturns an existing requirement/constraint. Keep `.go/runbooks/` out of normal feature turns (load only in `/go debug`). For large research/discovery or flows with **≥3 subtasks** or any subtask inspecting **>8 source files**, dispatch isolated subagents.
