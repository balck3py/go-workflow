# go

**A lean, token-efficient, cross-agent engineering workflow built for real-world delivery.**

`go` distills the highest-leverage practices from specification-driven development, structured brainstorming, isolated subagent execution, minimalist engineering, graph-assisted code intelligence, and batched tool execution into a single coherent skill suite. It eliminates multi-stage ceremony while guaranteeing continuity across sessions, models, and coding agents.

---

## Table of Contents

- [Purpose & Philosophy](#purpose--philosophy)
- [Architecture & Lifecycle](#architecture--lifecycle)
- [Installation](#installation)
- [Usage](#usage)
- [Workspace Artifacts](#workspace-artifacts)
- [Guardrails & Continuity](#guardrails--continuity)
- [CLI Reference](#cli-reference)
- [Verification & Changelog](#verification--changelog)

---

## Purpose & Philosophy

Modern agent workflows often fail at one of two extremes: either **zero structure** (context loss, ungrounded architecture, forgotten reviews, regression to outdated assumptions) or **excessive ceremony** (10+ mandatory steps, heavy prompt payloads, redundant tool round-trips that burn tokens and wall-clock time).

`go` is designed as a single authoritative standard for day-to-day software engineering:

| Pillar | What `go` Enforces | What `go` Eliminates |
| :--- | :--- | :--- |
| **Focused Discovery** | Environment-aware probing (empty repo vs. existing codebase vs. multi-project workspace), decision-tree questioning (upstream first, recommended default per question, ≤3 turns), and 2–4 ranked options. | Open-ended brainstorming loops and ungrounded rewrites that ignore existing architecture. |
| **Hard Design Gate** | Concise `design.md` inside an English kebab-case topic folder (10 words max), tagging `[Irreversible]` decisions, requiring explicit user sign-off before any code is modified. | Silent scope creep and premature implementation. |
| **Minimalist Delivery** | Smallest complete diff, strict reuse of existing modules, adaptive `S / M / L` sizing, implementation-first boundary tests (no speculative/mirror tests), and conditional backend DDD (`references/ddd.md` loaded only for backend domain layers). | Speculative abstractions, test-first boilerplate, unnecessary dependencies, and applying backend DDD rules to frontend/script tasks. |
| **Low-Token Execution** | Single-call workspace probe (`go-cli.mjs`), progressive disclosure of phase references, batched parallel reads, and tiered CodeGraph queries. | Preloading hundreds of lines of unused instructions and sequential tool polling. |
| **Zero-Loss Continuity** | Machine-readable `state.json`, sanitized `Resume Snapshot` with `Dead Ends`, mid-task `/go handoff`, mandatory archiving with evolution lineage (`A -> A1 -> A2`), and folder-level `MEMORY.md`. | Lost progress when switching sessions, models, or agents, repeating dead ends, and regressions to superseded designs. |

---

## Architecture & Lifecycle

Every task flows through five disciplined stages. All workflow state lives on disk under `.go/`, making the agent completely stateless and interchangeable.

```text
  /go (or /go-new)
    │
    ├─ 1. Probe & Preflight   (1 call: unarchived check, repo mode, CodeGraph, MEMORY.md, DECISIONS.md)
    ├─ 2. Brainstorm & Design (≤3 turns, 2–4 ranked options → .go/active/<topic>/design.md)
    │       └─ [HARD GATE] Present design.md path; wait for explicit user approval
    ├─ 3. Plan & Execute      (plan.md + Resume Snapshot; inline batch or parallel subagents; checkpoint per task)
    ├─ 4. Code Review         (Design alignment + quality/safety audit; skipped only on explicit user opt-out)
    └─ 5. Mandatory Archive   (SUMMARY.md → prepend DECISIONS.md → move to .go/archive/ → update MEMORY.md)
```

### Adaptive Sizing

| Size | Typical Work | Workflow Adaptation |
| :---: | :--- | :--- |
| **S** | Localized bug fix or small tweak | Combines concise design, `Resume Snapshot`, and task checklist into a single `design.md`. Executes inline with batched tool calls. |
| **M** | Feature addition or module change | 1–2 clarifying turns, 2–4 ranked options, dedicated `design.md` + `plan.md`, inline or parallel subagents depending on task independence. |
| **L** | Greenfield project or cross-module architecture | Up to 3 clarifying turns, web research (for empty folders) or graph-assisted audit (for existing repos), parallel subagent execution, full review cycle. |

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
npx skills add /path/to/go --skill '*' -g
```

### 3. Native Plugin Installation

This repository ships both `plugin.json` (Antigravity) and `.claude-plugin/plugin.json` (Claude Code):

- **Antigravity**: Place or link this repository under `~/.gemini/config/plugins/go` (global) or `.agents/plugins/go` (workspace).
- **Claude Code**: Install as a plugin to expose namespaced commands (`/go:new`, `/go:run`, `/go:review`, `/go:archive`, `/go:status`).

### 4. Optional Accelerators

`go` requires no third-party plugins, but automatically integrates with optional tooling when present:

- **CodeGraph** (`codegraph` CLI): Automatically detected by `go-cli.mjs probe`. Used selectively for cross-file symbol search, caller/callee tracing, and change-impact analysis; bypassed for known paths, configs, and literal strings; silently falls back to native tools when absent.
- **Batched MCP tools** (e.g., `agy-fast`): Complements `go`'s single-call probe and batched-read protocol.

---

## Usage

### Command Reference

| Command | Plugin Alias | Purpose |
| :--- | :--- | :--- |
| `/go` | `/go` | Read-only smart router: inspects unarchived tasks, loads `Resume Snapshot` without scanning source files or editing code, reports current stage, and asks how to proceed. |
| `/go-new` | `/go:new` | Runs preflight probe, conducts focused brainstorming, and generates `design.md` up to the approval gate. |
| `/go plan` | `/go plan` | Generates `plan.md` from an approved `design.md` without bulk source reading, sets `planned`, and stops for user confirmation. |
| `/go-run` | `/go:run` | Executes or resumes an **approved** plan (if `plan.md` is missing on `M`/`L` tasks, generates `plan.md` and stops instead of editing code). Enforces Just-in-Time reads and mandatory subagent isolation for ≥3 subtasks or >8 files. |
| `/go-review` | `/go:review` | Performs dual review (specification alignment + code quality, edge cases, security, minimalism). |
| `/go-archive` | `/go:archive` | Runs mandatory archiving: writes `SUMMARY.md`, updates `.go/DECISIONS.md`, moves artifacts to `.go/archive/`, and checks `.go/MEMORY.md`. |
| `/go handoff` | `/go handoff` | Overwrites a canonical, sanitized `Resume Snapshot` (with `Rejected Options`, `Dead Ends`, `file:line` pointers, and verbatim errors/IDs/commands; writes `.go/handoff-latest.md` when no task is active) for zero-question session/model/agent handoff. |
| `/go-status` | `/go:status` | Prints a compact status table for all active and unarchived tasks across root and child projects. |
| `/go remember <rule>` | `/go remember <rule>` | Persists a durable project alias, domain term, workspace rule, or environment gotcha to `.go/MEMORY.md`. |

### End-to-End Walkthrough

1. **Start a task**:
   Invoke `/go-new` with a rough idea or bug description. `go` probes the workspace in one call, alerts you if older tasks remain unarchived, checks `.go/MEMORY.md` and `.go/DECISIONS.md`, explores the codebase (or researches online for an empty directory), and presents 2–4 ranked options.
2. **Approve the design**:
   Once you pick an option, `go` writes `.go/active/<topic>/design.md` and stops. Review the file via the provided path; request adjustments or approve it.
3. **Execute & resume anytime**:
   Invoke `/go-run`. Each completed subtask updates `plan.md`, `## Resume Snapshot`, and `state.json`. If you close the session, switch models, or move to another agent, running `/go-run` resumes cleanly from disk.
4. **Review the changes**:
   After execution finishes, `go` marks the task `pending_review` and prompts `/go-review`. Address any Critical/Important findings, or explicitly instruct the agent to skip review.
5. **Archive (mandatory)**:
   Invoke `/go-archive`. Even with zero conversation history, `go` reconstructs outcomes from disk artifacts and `git diff`, writes `SUMMARY.md` (**Background**, **Approach**, **Conclusion**, plus `Supersedes`), prepends the lineage entry to `.go/DECISIONS.md`, and moves the folder to `.go/archive/YYYY-MM-DD-<topic>/`.

---

## Workspace Artifacts

All runtime state is isolated inside `.go/`, supporting both single repositories and **multi-project parent folders**:

```text
.go/
├── MEMORY.md                        # Durable folder-level memory (project aliases, rules, gotchas)
├── DECISIONS.md                     # Reverse-chronological evolution ledger (A2 -> A1 -> A)
├── active/
│   └── <english-kebab-topic>/       # Topic folder (1–10 words)
│       ├── state.json               # Machine-readable phase, size, review status, progress
│       ├── design.md                # Approved design (S tasks embed Resume Snapshot & checklist)
│       ├── plan.md                  # Resume Snapshot + verifiable subtasks (M/L tasks)
│       └── SUMMARY.md               # Required archive summary (Background / Approach / Conclusion)
└── archive/
    └── YYYY-MM-DD-<topic>/          # Immutable archived record
```

### `MEMORY.md` vs. `DECISIONS.md`

- **`.go/MEMORY.md`** holds **stable workspace facts**: multi-project directory aliases (e.g., `api -> ./backend-service`), agreed domain terms (`## Project Aliases & Terms`), build/test commands, team conventions, and recurring environment gotchas. Resolved hierarchically across parent, root, and child folders.
- **`.go/DECISIONS.md`** holds **chronological change history**: newest archived changes appear first with explicit `Supersedes` references and preserved `[Irreversible]` markers, ensuring future iterations build on the latest revision (`A1`) rather than reverting to an earlier design (`A`).

> **Version Control Choice**: Commit `.go/` to share architectural memory across a team, or ignore `.go/` locally via `.gitignore` / `.git/info/exclude`.

---

## Guardrails & Continuity

- **No silent skipping of review**: Tasks stop at `pending_review` after execution; `go-cli.mjs archive` blocks archiving unless `reviewStatus` is `passed` or explicitly marked `skipped_by_user`.
- **Mandatory archiving**: Archiving cannot be bypassed, including for bug fixes. Every new workflow preflight warns if previous tasks remain unarchived.
- **Context-free archiving**: Archiving relies solely on disk artifacts (`state.json`, `design.md`, `plan.md`, `git diff`) so a brand-new session or agent can always close out unfinished housekeeping.
- **Implementation-first boundary tests**: Code is implemented from `design.md` first; tests are added afterward against public seams/contracts—never test-first, never speculative, and never mirroring implementation formulas or over-mocking private internals.
- **Conditional backend DDD**: `skills/go/references/ddd.md` (`Api -> Application -> Domain` boundaries, aggregates, ubiquitous language) loads strictly for backend domain work and is never loaded for frontend/UI, scripts, or config changes.
- **Sanitization redline**: Secrets, tokens, passwords, connection strings, and sensitive personal/customer data are strictly redacted before writing any `.go/` file.
- **Executable over prose**: Rules that types, linters, analyzers, hooks, or tests can enforce mechanically are converted into executable checks rather than Markdown prose; `.go/MEMORY.md` retains only irreducible judgment calls, aliases, and non-automatable gotchas (and prunes stale lines).
- **Hard plan gate & read budget**: For `M`/`L` tasks, `plan.md` must exist and be confirmed before any source file is edited (creating `plan.md` never edits code in the same turn and never bulk-reads the codebase). During execution, reads are strictly Just-in-Time for the current subtask (preferring CodeGraph and line slices), and tasks with ≥3 subtasks or >8 source files mandatorily dispatch isolated subagents to prevent main-context blowup.
- **Progressive disclosure**: Core `SKILL.md` stays minimal; phase-specific instructions under `skills/go/references/` are loaded strictly on demand.

---

## CLI Reference

The bundled engine (`skills/go/scripts/go-cli.mjs`) is invoked automatically by agents and can also be run directly:

```bash
# Single-call workspace, CodeGraph, memory, decision, and active-task probe (JSON or table)
node skills/go/scripts/go-cli.mjs probe [--root <dir>] [--table]

# Compact Markdown status table (or --json)
node skills/go/scripts/go-cli.mjs status [--root <dir>] [--json]

# Initialize a new active topic (validates lowercase kebab-case, <= 10 words)
node skills/go/scripts/go-cli.mjs init <topic> [--size S|M|L] [--project <rel>] [--supersedes <prev>]

# Update state.json atomically
node skills/go/scripts/go-cli.mjs update <topic> [--phase <phase>] [--review pending|passed|skipped_by_user] [--done N] [--total N]

# Enforce review & SUMMARY.md, prepend DECISIONS.md, and move to .go/archive/
node skills/go/scripts/go-cli.mjs archive <topic> [--supersedes <prev>] [--force]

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

See [CHANGELOG.md](./CHANGELOG.md) for the complete version history and change log.

## License

Released under the [MIT License](./LICENSE).
