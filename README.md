# go

**A lean, token-efficient, capability-driven engineering workflow built for real-world delivery.**

`go` distills the highest-leverage practices from current-truth capability specifications, structured brainstorming, isolated subagent execution, minimalist engineering, graph-assisted code intelligence, and batched tool execution into a single coherent skill suite. It eliminates arbitrary `S/M/L` sizing ceremony while guaranteeing continuity across sessions, models, and coding agents.

---

## Table of Contents

- [Purpose & Philosophy](#purpose--philosophy)
- [Architecture & Lifecycle](#architecture--lifecycle)
- [Installation](#installation)
- [Usage](#usage)
- [Workspace Artifacts & Capability Specs](#workspace-artifacts--capability-specs)
- [Guardrails & Continuity](#guardrails--continuity)
- [CLI Reference](#cli-reference)
- [Verification & Changelog](#verification--changelog)

---

## Purpose & Philosophy

Modern agent workflows often fail at one of two extremes: either **zero structure** (context loss, ungrounded architecture, forgotten reviews, regression to outdated assumptions) or **excessive ceremony** (forcing a 5-file spec pipeline on a button-color tweak, or forcing humans to guess `S / M / L` sizes and piece together old archive summaries to figure out current behavior).

`go` solves both with **current-truth capability specs** and **automatic capability triage**:

| Pillar | What `go` Enforces | What `go` Eliminates |
| :--- | :--- | :--- |
| **Capability Triage** | `/go <request>` classifies work by one rule: *does capability truth change?* Non-capability tweaks (CSS/color, bug restoring spec behavior, pure refactor, copy) take a zero-`.go/` git-only fast path; `/go-new <request>` commits directly to the full workflow. | Guessing `S / M / L` tiers, creating throwaway `.go/` folders for trivial fixes, or losing track of real behavioral changes. |
| **Current-Truth Specs** | `.go/specs/<capability>.md` stores only the latest behavior contracts and constraints (`R*`/`C*`), with per-item `<!-- by: <archive-folder> -->` provenance stripped automatically by `go-cli.mjs spec show`. | Reconstructing current state from stacked `SUMMARY.md` snapshots or polluting agent context with historical archive trails. |
| **Hard Design & Delta Gate** | Handoff-ready `design.md` with explicit `## Capability Delta` (`ADDED` / `MODIFIED` / `REMOVED`), 3-part `[Irreversible]` tags, compact `Rejected Options` (1–2 sentences max) + `Research Pointers`, and mandatory user sign-off before editing code. | Silent scope creep, premature implementation, re-running research after session switches, and after-the-fact spec guessing. |
| **Minimalist Delivery** | Smallest complete diff, Deep Modules (Deletion Test + 1/2-adapter seam rule), tracer-bullet vertical slices (`Expand–Contract` for wide refactors), implementation-first boundary tests (anti-Mock-Drift, replace-don't-layer), and conditional backend DDD (`references/ddd.md`). | Speculative abstractions, horizontal layer plans, test-first boilerplate, unnecessary dependencies, and applying backend DDD to frontend/scripts. |
| **Zero-Loss Continuity** | Machine-readable `state.json` (with `--caps` overlap detection), timestamped `Resume Snapshot`, **Zero-Read Fast Handoff** safe at ≥80% context, parallel two-axis review, mandatory archiving (≤35L `SUMMARY.md`), hierarchical `MEMORY.md`, and on-demand `.go/runbooks/` for hard backend/ops debugging. | Lost progress or auto-compact blowups across sessions/models/agents, concurrent capability collisions, masked review issues, and repeating hard infra/bug investigations. |

---

## Architecture & Lifecycle

```text
  /go debug <symptom> ──► Backend & Ops Diagnosis (read-only first → .go/runbooks/ lookup → repro probe →
                          layer bisection → ranked hypotheses → fix & selective ≤35L runbook archive)

  /go <request> ────────► Triage: changes capability truth?
                            ├─ Same intent as active flow ──► Fold into active flow
                            ├─ No  (style / simple fix) ───► Git-only fast path (zero .go/ files)
                            └─ Yes (ADDED / MODIFIED / REMOVED)
                                    │
  /go-new <request> ────────────────┴─► Full 5-Stage Workflow:
    ├─ 1. Probe & Ground      (1 call: active tasks, overlaps, repo mode, CodeGraph, MEMORY.md, specs index;
    │                         heavy exploration/research isolated in subagents; .go/runbooks/ excluded)
    ├─ 2. Brainstorm & Design (Frontier rounds ≤3 turns, 2–4 ranked options → handoff-ready design.md)
    │       └─ [HARD GATE] Present design.md path; wait for approval (fresh session safe for /go plan)
    ├─ 3. Plan & Execute      (≤3 tasks & ≤5 files: inline ## Plan; else standalone plan.md vertical slices /
    │                         Expand–Contract; ≥3 subtasks or >8 files: mandatory isolated subagents)
    ├─ 4. Two-Axis Review     (>5 files or >200L: 2 parallel subagents — Axis A: Spec & Bugs; Axis B:
    │                         Architecture & Quality + Fowler smell baseline — reported separately)
    └─ 5. Mandatory Archive   (Merge delta into .go/specs/ with `by: pending` → ≤35L SUMMARY.md with Door/
                              Blast Radius → CLI validates, stamps lineage, updates DECISIONS.md & MEMORY.md)
```

### Objective Thresholds (Replaces `S / M / L`)

Every tracked workflow runs all five stages, while document and subagent overhead scales by objective metrics:

| Decision | Inline / Lightweight | Dedicated Artifact / Isolated Subagent |
| :--- | :--- | :--- |
| **Implementation Plan** | **≤ 3 tasks AND ≤ 5 files**: inline `## Plan` + `## Resume Snapshot` at bottom of `design.md` (approved in one gate) | **> 3 tasks OR > 5 files**: standalone `.go/active/<topic>/plan.md` with vertical slices (`Expand–Contract` for wide refactors) and its own confirmation stop |
| **Task Execution** | **1–2 tasks AND ≤ 8 source files**: inline batched edits in main context | **≥ 3 subtasks OR any subtask > 8 source files**: mandatory isolated implementer subagents |
| **Code Review** | **≤ 5 files AND ≤ 200 changed lines**: inline two-axis review (separate headings) | **> 5 files OR > 200 changed lines**: **2 parallel isolated reviewer subagents** (Axis A: Spec & Bugs; Axis B: Architecture & Quality) |

---

## Installation

### Requirements

- **Node.js 18+** (zero external runtime dependencies; used by `skills/go/scripts/go-cli.mjs`).

### 1. Universal Installation via `skills` CLI (Recommended)

Works across **Antigravity, Claude Code, Cursor, Codex CLI, Gemini CLI, Windsurf, and GitHub Copilot**:

```bash
# Global installation (available in all workspaces)
npx skills add balck3py/go-workflow --skill '*' -g

# Workspace-local installation (scoped to the current repository)
npx skills add balck3py/go-workflow --skill '*'
```

Target a specific agent explicitly if desired:

```bash
npx skills add balck3py/go-workflow --skill '*' -g -a antigravity
npx skills add balck3py/go-workflow --skill '*' -g -a claude-code
npx skills add balck3py/go-workflow --skill '*' -g -a cursor
```

### 2. Local Installation (Before Publishing)

Install directly from a local clone:

```bash
npx skills add /path/to/go-workflow --skill '*' -g
```

### 3. Native Plugin Installation

This repository ships both `plugin.json` (Antigravity) and `.claude-plugin/plugin.json` (Claude Code):

- **Antigravity**: Place or link this repository under `~/.gemini/config/plugins/go` (global) or `.agents/plugins/go` (workspace).
- **Claude Code**: Install as a plugin to expose namespaced commands (`/go:new`, `/go:run`, `/go:review`, `/go:archive`, `/go:status`, `/go:ui`).

### 4. Optional Accelerators

`go` requires no third-party plugins, but automatically integrates with optional tooling when present:

- **CodeGraph** (`codegraph` CLI): Automatically detected by `go-cli.mjs probe`. Used selectively for cross-file symbol search, caller/callee tracing, and change-impact analysis; bypassed for known paths, configs, and literal strings; silently falls back to native tools when absent.
- **Batched MCP tools** (e.g., `agy-fast`): Complements `go`'s single-call probe and batched-read protocol.

---

## Usage

### Command Reference

| Command | Plugin Alias | Purpose |
| :--- | :--- | :--- |
| `/go` | `/go` | Read-only briefing when invoked with no request: inspects active tasks and `Resume Snapshot` without scanning source files or editing code, reports current stage, and asks how to proceed. |
| `/go <request>` | `/go <request>` | **Auto-triaged entry**: folds into a matching active flow, opens a full workflow if capability specs change, or executes the git-only fast path (zero `.go/` files) for styling/simple bug-fix tweaks that do not alter capabilities. |
| `/go-new <request>` | `/go:new` | **Mandatory full workflow**: skips triage, probes workspace & capability specs, conducts frontier brainstorming (isolating heavy research in subagents), and writes a handoff-ready `design.md` up to the approval gate. |
| `/go plan` | `/go plan` | Generates standalone `plan.md` (tracer-bullet vertical slices, or `Expand–Contract` for wide refactors) from an approved `design.md` without bulk source reading, sets `planned`, and stops for confirmation. |
| `/go-run` | `/go:run` | Executes or resumes an **approved** plan (verifying live git/env state against `Resume Snapshot` timestamp; writes `plan.md` and stops if needed). Enforces Just-in-Time reads and mandatory subagent isolation for ≥3 subtasks or >8 files. |
| `/go-review` | `/go:review` | Runs **two-axis code review** across tracked diff + untracked files (2 parallel subagents when >5 files or >200 lines: Axis A Spec & Bugs; Axis B Architecture & Quality + Fowler smell baseline), reported separately without merging. |
| `/go-archive` | `/go:archive` | Merges `## Capability Delta` into `.go/specs/`, writes `SUMMARY.md` (**≤35 lines** with `Door` & `Blast Radius`), validates & stamps lineage, moves artifacts to `.go/archive/`, updates `.go/DECISIONS.md`, and checks `.go/MEMORY.md` (plus 1–2 environment fixes if rework/dead ends occurred). |
| `/go debug <symptom>` | `/go debug` | **Backend & ops hard-bug diagnosis**: read-only first, checks `.go/runbooks/INDEX.md`, builds an observable repro probe (curl/trace-id, k8s, Nginx, IAM, DB/perf, code), bisects across layers, tests 3–5 ranked falsifiable hypotheses, and selectively archives multi-round cases into `.go/runbooks/`. |
| `/go handoff` | `/go handoff` | **Zero-Read Fast Handoff** safe at ≥80% context: performs zero new source reads, overwrites a timestamped, sanitized `Resume Snapshot` (with 1–2 sentence `Rejected Options`, `Dead Ends`, and pointers; writes `.go/handoff-latest.md` or `.go/runbooks/wip-<slug>.md` when no feature task is active). |
| `/go-status` | `/go:status` | Prints a compact status table for all active tasks (including capability overlap warnings) and indexed capability specs across root and child projects. |
| `/go-ui <request>` | `/go:ui` | **Pure frontend design skill router** (zero built-in design rules): selects and delegates to exactly one external UI skill (`impeccable`, `design-taste-frontend`, or `frontend-design`) plus optional `DESIGN.md` reference, or prompts on-demand installation if missing. |
| `/go remember <rule>` | `/go remember <rule>` | Persists a durable project alias, domain term, workspace rule, or environment gotcha to `.go/MEMORY.md`. |

---

## Workspace Artifacts & Capability Specs

All runtime state is isolated inside `.go/`, supporting both single repositories and **multi-project parent folders**:

```text
.go/
├── specs/
│   ├── INDEX.md                     # 1-line capability directory (`<slug>` — summary)
│   └── <capability>.md              # Latest capability truth (≤60L; R*/C* items + `<!-- by: ... -->`)
├── runbooks/                        # On-demand troubleshooting KB (excluded from probe; loaded only by /go debug)
│   ├── INDEX.md                     # 1-line symptom/tag index (`<file>` [tags] — symptom -> root cause)
│   └── YYYY-MM-DD-<slug>.md         # Sanitized multi-round diagnosis case card (≤35L)
├── MEMORY.md                        # Durable folder-level memory (project aliases, rules, gotchas)
├── DECISIONS.md                     # Human-facing reverse-chronological archive timeline
├── active/
│   └── <english-kebab-topic>/       # Topic folder (1–10 words)
│       ├── state.json               # Machine-readable phase, capabilities, review status, progress
│       ├── design.md                # Approved handoff-ready design + ## Capability Delta (+ inline ## Plan if ≤3T & ≤5F)
│       ├── plan.md                  # Standalone Resume Snapshot + vertical-slice tasks (>3T or >5F)
│       └── SUMMARY.md               # Required archive summary (≤35L: Risk Door/Blast Radius + Background/Approach/Conclusion)
└── archive/
    └── YYYY-MM-DD-<topic>/          # Immutable archived task record
```

### Four Distinct Knowledge Layers

1. **`.go/specs/` (Current Capability Truth — Agent Default)**:
   - Holds **only what is true right now** for each capability (≤60 lines per capability; behavior contracts `R1, R2...`, constraints/decisions `C1, C2...`, and out-of-scope boundaries — never restating code implementation details).
   - IDs are unique per capability and **never reused** once removed.
   - Each item carries an HTML provenance comment (`<!-- by: 2026-12-29-date-picker -->`), stamped automatically by `go-cli.mjs archive`.
   - `go` and `go-new` read specs **exclusively via `go-cli.mjs spec show <capability>`**, which strips `<!-- by: ... -->` tags automatically so historical archive folder names never bloat normal context. `--with-lineage` is invoked only when investigating *why*, resolving a review conflict, overturning an existing constraint, or merging a delta during `/go-archive`.
   - **Lazy initialization**: Existing projects do not backfill specs upfront; a capability spec is created the first time a workflow touches that capability.
2. **`.go/MEMORY.md` (Workspace Rules & Aliases — Agent Default)**:
   - Holds stable folder-level facts: multi-project directory aliases (`api -> ./backend-service`), agreed domain terms, non-automatable build/deploy gotchas, and team conventions. Resolved hierarchically across parent, root, and child folders.
3. **`.go/runbooks/` (Troubleshooting Knowledge Base — `/go debug` Only)**:
   - Stores concise (≤35 lines), redacted postmortem cards for multi-round backend/ops bugs (`k8s`, `nginx`, `iam`, `db`, `backend`, `browser-trigger`) with an `INDEX.md` lookup table. Deliberately excluded from `go-cli.mjs probe` so normal feature work pays zero token cost.
4. **`.go/DECISIONS.md` (Archive Timeline — Human Reference)**:
   - Reverse-chronological log of archived workflows with affected capabilities (`Capabilities: \`booking-form (MODIFIED R1, ADDED R3)\``). Kept out of `probe` and normal agent turns to keep token usage flat as project history grows.

> **Version Control Choice**: Commit `.go/` to share capability specs, runbooks, and architectural memory across a team, or ignore `.go/` locally via `.gitignore` / `.git/info/exclude`.

---

## Guardrails & Continuity

- **Mechanical spec integrity**: `go-cli.mjs archive` cross-checks `design.md`'s `## Capability Delta` against `.go/specs/` (verifying every `ADDED`/`MODIFIED` item is merged with `<!-- by: pending -->`, every `REMOVED` item is gone, no undeclared `pending` edits or `(Previously: ...)` history leaked into specs, `INDEX.md` matches files on disk, and all `R*`/`C*` IDs are unique) before stamping the final archive ID.
- **Concurrent capability overlap warning**: Declaring `--caps` on active flows allows `probe` and `status` to warn immediately when two unarchived flows touch the same capability.
- **Parallel two-axis review**: Large diffs (>5 files or >200 lines) run two isolated subagents — **Axis A (Spec & Bugs)** and **Axis B (Architecture & Quality + Fowler smell baseline)** — reported separately without cross-axis reranking. Tasks stop at `pending_review`; `go-cli.mjs archive` blocks archiving unless `reviewStatus` is `passed` or explicitly `skipped_by_user`.
- **High-context safe handoff**: `design.md` captures 1–2 sentence `Rejected Options` and high-recompute-cost `Research Pointers`, letting high-context sessions jump straight to a fresh `/go plan` session without lossy `/compact`. Mid-phase `/go handoff` runs **Zero-Read Fast Handoff** (zero new source reads, timestamped snapshot with live-state verification on resume).
- **Mandatory context-free archiving**: Every task opened under `.go/active/` must be archived via `/go-archive` (≤35-line `SUMMARY.md` with `Door` & `Blast Radius`, plus conditional environment friction check when dead ends or rework occurred).
- **Implementation-first boundary tests & Deep Modules**: Code is implemented from `design.md` first using Deep Modules principles (Deletion Test, 1/2-adapter seam rule, 4-tier dependency classification); tests target pre-agreed public seams while rejecting tautological tests, **Mock Drift**, fragile internal mocks, and layered obsolete tests.
- **Conditional backend DDD**: `skills/go/references/ddd.md` (`Api -> Application -> Domain` boundaries, aggregates, ubiquitous language) loads strictly for backend domain work and is never loaded for frontend/UI, scripts, or config changes.
- **Sanitization redline**: Secrets, tokens, JWTs, passwords, connection strings, kubeconfig secrets, and sensitive personal/customer data are strictly redacted before writing any `.go/` file (including `.go/runbooks/`).
- **Executable over prose**: Rules that types, linters, analyzers, hooks, or tests can enforce mechanically are converted into executable checks rather than Markdown prose.

---

## CLI Reference

The bundled zero-dependency engine (`skills/go/scripts/go-cli.mjs`) powers state transitions and capability specs:

```bash
# Single-call workspace, CodeGraph, memory, capability-index, and active-task probe
node skills/go/scripts/go-cli.mjs probe [--root <dir>] [--table]

# Compact Markdown status table (or --json)
node skills/go/scripts/go-cli.mjs status [--root <dir>] [--json]

# Initialize a new active topic (lowercase kebab-case, <= 10 words)
node skills/go/scripts/go-cli.mjs init <topic> [--caps <a,b>] [--project <rel>] [--agent <name>] [--root <dir>]

# Update state.json atomically
node skills/go/scripts/go-cli.mjs update <topic> [--phase <phase>] [--review pending|passed|skipped_by_user] [--caps <a,b>] [--done N] [--total N]

# Read capability specs (lineage stripped by default; preserved with --with-lineage)
node skills/go/scripts/go-cli.mjs spec show <capability> [--with-lineage] [--root <dir>]
node skills/go/scripts/go-cli.mjs spec list [--root <dir>]

# Validate all capability specs, INDEX.md consistency, unique R*/C* IDs, and lineage tags
node skills/go/scripts/go-cli.mjs spec check [--root <dir>]

# Validate SUMMARY.md + Capability Delta, stamp `by: pending` in specs, prepend DECISIONS.md, and move to .go/archive/
node skills/go/scripts/go-cli.mjs archive <topic> [--force] [--root <dir>]

# Inspect or append to hierarchical .go/MEMORY.md
node skills/go/scripts/go-cli.mjs memory show [--root <dir>]
node skills/go/scripts/go-cli.mjs memory add --section "<section>" --text "<rule>" [--root <dir>]
```

---

## Verification & Changelog

Run the zero-dependency test suite using Node's built-in test runner:

```bash
node --test test/go-cli.test.mjs
```

See [CHANGELOG.md](./CHANGELOG.md) for the complete version history and breaking changes.

## License

Released under the [MIT License](./LICENSE).
