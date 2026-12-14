---
name: go
description: >
  Engineered, low-token, resumable 8-stage AI development workflow with 3
  adaptive tracks (Feature, Bugfix/Debug, Quick). Unites decision-tree
  discovery, systematic debugging, hard design gates, task-DAG planning with
  file ownership, Ponytail minimalism, tiered CodeGraph search, post-code
  boundary verification, dual code review, sanitized mid-task handoff,
  mandatory lineage archiving, and hierarchical workspace memory.
license: MIT
---

# `go` (v2) — Engineered 8-Stage Resumable Workflow

Three adaptive tracks (**Feature**, **Bugfix**, **Quick**) across **8 orthogonal stages** so every engineering concern has one crisp home—without bureaucracy or token bloat.

## 0. First Action (Always 1 Call)

Resolve `<SKILL_DIR>` to the directory containing this `SKILL.md` and run:

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" probe
```

This single call surfaces workspace mode (empty / single-project / multi-project), CodeGraph readiness, hierarchical `.go/MEMORY.md`, recent `.go/DECISIONS.md` lineage (`A -> A1 -> A2`), and all unarchived tasks under `.go/active/`.

- Load any discovered `.go/MEMORY.md` immediately (parent → root → target child).
- Scan top `.go/DECISIONS.md` entries before proposing changes so work builds on the latest revision (`A1`), never outdated `A`.
- If unarchived tasks exist when starting new work, show a concise status table and ask whether to **resume**, **archive** the old task first, or **start alongside it**.

## 1. Adaptive Tracks (Skip Unneeded Ceremony)

| Track | When to Use | Active Stages |
| :--- | :--- | :--- |
| **`feature`** (`M`/`L`) | New features, refactors, greenfield builds | `1 Probe → 2 Brainstorm → 3 Design (gate) → 4 Plan DAG → 5 Execute → 6 Verify → 7 Review → 8 Archive` |
| **`bugfix`** (`S`/`M`) | Bugs, regressions, production incidents | `1 Probe → 2 Systematic Diagnose → 3 Fix Design (gate) → [4 Plan if M] → 5 Execute → 6 Verify → 7 Review → 8 Archive` |
| **`quick`** (`S`) | Localized tweaks, small well-defined edits | `1 Probe → 3 Compact Design+Plan (gate) → 5 Execute → 6 Verify → 7 Light Review → 8 Archive` |

## 2. Progressive Phase Routing (Load Only the Active Stage)

Never preload all references. Read **only** the file for the current stage:

| Shortcut / Intent | Stage | Reference File |
| :--- | :--- | :--- |
| `/go` (smart router) | Auto-route | [references/01-probe.md](./references/01-probe.md) |
| `/go-new`, `/go:new` | 1–3 · Feature Discovery & Design Gate | [references/02-discover.md](./references/02-discover.md) → [references/03-design.md](./references/03-design.md) |
| `/go-debug`, `/go:debug` | 1–3 · Bugfix Systematic Diagnosis & Fix Gate | [references/02-discover.md](./references/02-discover.md) → [references/03-design.md](./references/03-design.md) |
| `/go-plan`, `/go:plan` | 4 · Task DAG, File Ownership & Isolation | [references/04-plan.md](./references/04-plan.md) |
| `/go-run`, `/go:run` | 5–6 · Execute / Resume & Boundary Verify | [references/05-execute.md](./references/05-execute.md) → [references/06-verify.md](./references/06-verify.md) |
| `/go-review`, `/go:review` | 7 · Dual Code Review & Fix Loop | [references/07-review.md](./references/07-review.md) |
| `/go-archive`, `/go:archive` | 8 · Delivery, Mandatory Archive & Memory | [references/08-archive.md](./references/08-archive.md) |
| `/go-handoff`, `/go handoff` | Mid-Task Sanitized Handoff | [references/05-execute.md](./references/05-execute.md) §5 |
| `/go-status`, `/go:status` | Instant Status & Debt Snapshot | Run `go-cli.mjs status` (and `debt` if asked) directly |
| `/go remember <note>` | Persist Workspace Memory | Run `go-cli.mjs memory add --text "<note>" --section "<section>"` |

## 3. Non-Negotiable Guardrails

1. **Ponytail Minimalism**: Smallest complete diff; reuse existing codebase modules first; zero speculative abstractions or unasked features. Tag deferred limits with `shortcut: <limit>, <when to upgrade>`.
2. **Tiered CodeGraph + Graceful Fallback**: If `codegraph.available: true`, use `codegraph` (`init` once, `sync` only after code changes) for cross-file symbols, `callers`/`callees`, and `impact`. Skip for known paths, configs, docs, or literal strings. Silently fall back to native search if absent.
3. **Batched Calls (`agy-fast` Principle)**: Issue independent read-only inspections in parallel within one turn. Keep replies scannable in one read.
4. **Hard Design & Plan Gates**: Zero source code edits until `design.md` is approved **and** (for `M`/`L` tasks) `plan.md` exists and has been reviewed. Never generate `plan.md` and edit source code in the same turn.
5. **Implementation-First Boundary Testing**: Implement against `design.md` first, then add focused tests against public seams/contracts—**never write tests before implementation, never write speculative tests, and never write tautological/mirror tests**.
6. **Evidence Before Claims**: Never claim tests, builds, or checks pass without running them and recording real output in Stage 6.
7. **Conditional Backend DDD**: Load [references/ddd.md](./references/ddd.md) **only** for backend service/domain work (`Api -> Application -> Domain`). Never load or apply it to frontend/UI, scripts, or config tasks.
8. **No Forgotten Review or Archive**: Review (`Stage 7`) can only be skipped on explicit user confirmation (`--review skipped_by_user`). **Archiving (`Stage 8`) is mandatory and cannot be skipped.**
9. **Sanitization Redline**: Never write secrets, tokens, passwords, API keys, connection strings, or sensitive customer data into any `.go/` file (`go-cli.mjs` also blocks common secret patterns deterministically).
10. **Executable Over Prose**: Never add prose rules (`MEMORY.md`, `AGENTS.md`, docs) for anything types, linters, analyzers, hooks, or tests can enforce mechanically. Convert recurring failure modes into executable checks; keep only irreducible judgment calls, aliases, and non-automatable gotchas.
11. **Main-Context Read Budget**: Bare `/go` is strictly read-only (never scans source files or edits code). Creating `plan.md` uses `.go/` docs (plus targeted `codegraph` lookups if needed) — zero bulk file reads. During execution, read only the active subtask's exact slices (`StartLine`/`EndLine` or `codegraph node`); for `M`/`L` tasks with ≥3 subtasks or >8 source files to inspect, **mandatorily dispatch isolated subagents** so the main context stays lean.
