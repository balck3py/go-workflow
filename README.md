# go (v2)

**An engineered, low-token, cross-agent 8-stage development workflow with 3 adaptive tracks.**

`go` v2 separates distinct engineering concerns—feature discovery vs. systematic debugging, architectural design vs. conflict-free task DAG planning, implementation vs. post-code boundary verification, dual code review, and mandatory lineage archiving—into **8 crisp, orthogonal stages** routed by **3 adaptive tracks** (`feature`, `bugfix`, `quick`). Small fixes stay fast; complex features stay rigorous; every task survives session resets, model upgrades, and agent switches without losing state.

---

## Table of Contents

- [Why v2?](#why-v2)
- [3 Adaptive Tracks x 8 Orthogonal Stages](#3-adaptive-tracks-x-8-orthogonal-stages)
- [Design Principles](#design-principles)
- [Installation](#installation)
- [Usage](#usage)
- [Workspace Artifacts](#workspace-artifacts)
- [CLI Reference](#cli-reference)
- [Verification & Changelog](#verification--changelog)

---

## Why v2?

Compressed 4- or 5-step workflows tend to merge fundamentally different cognitive modes (brainstorming features vs. isolating production bugs, writing code vs. verifying public seams, planning file ownership vs. executing tasks). Conversely, 15-step frameworks burn tokens and wall-clock time on routine changes.

`go` v2 resolves that tension by pairing **8 single-responsibility stages** with **3 adaptive tracks** and **progressive disclosure**:

- **Bugfixes never waste turns on feature brainstorming** — they enter `Track B (bugfix)` for evidence-based root-cause diagnosis before designing a minimal fix.
- **Parallel subagents never collide on the same files** — `Stage 4 (Plan)` assigns disjoint `Owned Files` per parallel group and an explicit Task DAG.
- **Verification is never quietly skipped** — `Stage 6 (Verify)` enforces implementation-first boundary testing and real command output before review.
- **Sanitization is enforced in code, not just prose** — `go-cli.mjs` deterministically blocks common secret patterns from entering `.go/` files.
- **Deferred shortcuts remain auditable** — `go-cli.mjs debt` scans `shortcut:` comments across the workspace in one call.

---

## 3 Adaptive Tracks x 8 Orthogonal Stages

```text
                        ┌──────────────────────────────────────────────┐
                        │  Stage 1 · Probe & Intake (1 CLI call)       │
                        │  Unarchived check · Repo mode · CodeGraph    │
                        │  MEMORY.md · DECISIONS.md · Track routing    │
                        └──────────────────────┬───────────────────────┘
                                               │
            ┌──────────────────────────────────┼──────────────────────────────────┐
            ▼                                  ▼                                  ▼
   Track F (feature · M/L)            Track B (bugfix · S/M)             Track Q (quick · S)
   Stage 2A · Brainstorm              Stage 2B · Systematic Diagnose     (Skips Stage 2 & 4)
   (Decision-tree, ≤3 turns,          (Repro, CodeGraph callers,                  │
    2–4 ranked options)                root cause, Dead Ends)                     │
            │                                  │                                  │
            └──────────────────────────────────┴──────────────────────────────────┘
                                               │
                                               ▼
                        ┌──────────────────────────────────────────────┐
                        │  Stage 3 · Design Gate [HARD STOP]           │
                        │  .go/active/<topic>/design.md (≤10 words)    │
                        │  [Irreversible] tags · User sign-off needed  │
                        └──────────────────────┬───────────────────────┘
                                               │
                                               ▼ (M/L tasks; skipped on Track Q)
                        ┌──────────────────────────────────────────────┐
                        │  Stage 4 · Task DAG & File Ownership         │
                        │  plan.md · Parallel groups · Resume Snapshot │
                        │  Optional Git worktree isolation             │
                        └──────────────────────┬───────────────────────┘
                                               │
                                               ▼
                        ┌──────────────────────────────────────────────┐
                        │  Stage 5 · Adaptive Execution                │
                        │  Inline batch (S) or Parallel Subagents (M/L)│
                        │  Ponytail minimalism · Checkpoint per task   │
                        │  Mid-task /go-handoff anytime                │
                        └──────────────────────┬───────────────────────┘
                                               │
                                               ▼
                        ┌──────────────────────────────────────────────┐
                        │  Stage 6 · Boundary Verification & Evidence  │
                        │  Post-code seam tests (no test-first/mirror) │
                        │  Real build/lint/test output required        │
                        └──────────────────────┬───────────────────────┘
                                               │
                                               ▼
                        ┌──────────────────────────────────────────────┐
                        │  Stage 7 · Dual Code Review & Fix Loop       │
                        │  Pass A: Design/Scope/DDD · Pass B: Quality  │
                        │  Test integrity audit · Explicit skip only   │
                        └──────────────────────┬───────────────────────┘
                                               │
                                               ▼
                        ┌──────────────────────────────────────────────┐
                        │  Stage 8 · Delivery, Archive & Memory        │
                        │  Mandatory context-free archive · SUMMARY.md │
                        │  Prepend DECISIONS.md · Distill MEMORY.md    │
                        └──────────────────────────────────────────────┘
```

### Stage Reference Map (Loaded Strictly on Demand)

| Stage | Guide | Responsibility | Exit Gate |
| :---: | :--- | :--- | :--- |
| 1 | `references/01-probe.md` | Single-call workspace probe, unarchived gate, memory/lineage load, track routing | Track & scope confirmed |
| 2 | `references/02-discover.md` | Track F: decision-tree brainstorm (2–4 ranked options) / Track B: root-cause diagnosis | Option chosen or root cause proven |
| 3 | `references/03-design.md` | Author concise `design.md` with reused modules, non-goals, and `[Irreversible]` tags | **Hard stop: explicit user approval** |
| 4 | `references/04-plan.md` | Author `plan.md` Task DAG, disjoint file ownership, optional worktree, `Resume Snapshot` | Task graph persisted (`M`/`L`) |
| 5 | `references/05-execute.md` | Inline batch or parallel subagents, Ponytail minimalism, per-task checkpoints, `/go-handoff` | All implementation tasks `[x]` |
| 6 | `references/06-verify.md` | Post-implementation public-seam tests + real build/test command execution | `verifyStatus: passed` with evidence |
| 7 | `references/07-review.md` | Two-pass audit (Spec/DDD + Quality/Security/Test Integrity), ≤2 fix rounds | `reviewStatus: passed` or explicit `skipped_by_user` |
| 8 | `references/08-archive.md` | Optional Git delivery helper, sanitized `SUMMARY.md`, `DECISIONS.md` prepend, `MEMORY.md` check | Moved to `.go/archive/YYYY-MM-DD-<topic>/` |
| *Cond.* | `references/ddd.md` | `Api -> Application -> Domain` boundaries, aggregate invariants, ubiquitous language | Loaded **only** for backend domain work |

---

## Design Principles

1. **Progressive Disclosure**: Core `SKILL.md` stays compact; each numbered stage reference is read strictly when entering that stage.
2. **Single-Call Probing & Batched Reads**: `go-cli.mjs probe` consolidates empty/single/multi-project detection, CodeGraph readiness, hierarchical `MEMORY.md`, `DECISIONS.md`, and active task scans into one zero-dependency call.
3. **Ponytail Minimalism & Reuse First**: Smallest complete diff; reuse existing codebase modules before inventing abstractions; mark intentional limits with `shortcut: <limit>, <when to upgrade>` and audit them via `go-cli.mjs debt`.
4. **Implementation-First Boundary Testing**: Implement against `design.md` first, then add focused tests against public seams/contracts—never test-first, never speculative, never tautological/mirror tests, and never over-mocking private internals.
5. **Conditional Backend DDD**: `references/ddd.md` applies strictly to backend service/domain work and is never loaded for frontend/UI, scripts, or config changes.
6. **Zero-Loss Continuity & Sanitization**: `state.json`, `Resume Snapshot` (with `Dead Ends`), `/go-handoff`, and deterministic secret-pattern blocking guarantee safe handoffs across sessions, models, and agents.
7. **Executable Over Prose**: Rules that types, linters, analyzers, hooks, or tests can enforce mechanically are converted into executable checks rather than bloated Markdown prose; `.go/MEMORY.md` retains only irreducible judgment calls, aliases, and non-automatable gotchas (and prunes stale lines).

---

## Installation

### Requirements

- **Node.js 18+** (zero external runtime dependencies).

### Install from This Branch (`v2/workflow-redesign`)

```bash
# Install all 9 v2 skills globally from the v2 branch
npx skills add https://github.com/balck3py/go-workflow/tree/v2/workflow-redesign --skill '*' -g

# Or clone locally and install from disk
git clone -b v2/workflow-redesign https://github.com/balck3py/go-workflow.git
npx skills add ./go-workflow --skill '*' -g
```

### Install from `main` (v1 Stable)

```bash
npx skills add balck3py/go-workflow --skill '*' -g
```

### Native Plugin Installation

Includes both `plugin.json` (Antigravity) and `.claude-plugin/plugin.json` (Claude Code):

- **Antigravity**: Place or link the repo under `~/.gemini/config/plugins/go` (global) or `.agents/plugins/go` (workspace).
- **Claude Code**: Install as a plugin to expose namespaced commands (`/go:new`, `/go:debug`, `/go:plan`, `/go:run`, `/go:review`, `/go:archive`, `/go:handoff`, `/go:status`).

### Optional Accelerators

- **CodeGraph** (`codegraph` CLI): Auto-detected by `go-cli.mjs probe` and used selectively for symbol lookup, `callers`/`callees`, and `impact`; silently falls back to native search if absent.
- **Batched MCP tools** (e.g., `agy-fast`): Pairs cleanly with `go`'s batched read protocol.

---

## Usage

### Command Reference (1 Core Skill + 8 Shortcuts)

| Command | Plugin Alias | Stages | Purpose |
| :--- | :--- | :---: | :--- |
| `/go` | `/go` | Auto | Read-only smart router: loads `Resume Snapshot` without scanning source files or editing code, reports stage/progress, and asks how to proceed. |
| `/go-new` | `/go:new` | 1–3 | Feature / greenfield discovery, decision-tree brainstorm, and `design.md` approval gate. |
| `/go-debug` | `/go:debug` | 1–3 | Systematic bugfix track: repro, CodeGraph root-cause isolation, `Dead Ends`, minimal fix design gate. |
| `/go-plan` | `/go:plan` | 4 | Decompose approved `design.md` into a conflict-free Task DAG (`plan.md`) without bulk source reads, then **stop for plan confirmation**. |
| `/go-run` | `/go:run` | 5–6 | Execute or resume an **approved** plan (if `plan.md` is missing on `M`/`L`, creates `plan.md` and stops). Enforces Just-in-Time reads and mandatory subagent isolation for ≥3 subtasks or >8 files, then runs Stage 6 verification. |
| `/go-review` | `/go:review` | 7 | Two-pass code review (Spec/DDD + Quality/Security/Test Integrity) with ≤2-round fix loop. |
| `/go-archive` | `/go:archive` | 8 | Optional delivery summary, mandatory context-free archiving, `DECISIONS.md` lineage, and `MEMORY.md` check. |
| `/go-handoff` | `/go:handoff` | 5 | Overwrites a canonical, sanitized `Resume Snapshot` (`Rejected Options`, `Dead Ends`, `file:line` pointers, verbatim errors/IDs/commands; or `.go/handoff-latest.md` for ad-hoc sessions) for zero-question model/agent switching. |
| `/go-status` | `/go:status` | — | Instant status table (track, phase, verify, review, task progress) and optional `shortcut:` debt ledger. |
| `/go remember <rule>` | `/go remember <rule>` | — | Persist a project alias, domain term, workspace rule, or gotcha to `.go/MEMORY.md`. |

---

## Workspace Artifacts

All runtime state lives under `.go/` and works in both single repositories and **multi-project parent folders**:

```text
.go/
├── MEMORY.md                        # Durable folder-level memory (aliases, terms, rules, gotchas)
├── DECISIONS.md                     # Reverse-chronological evolution ledger (A2 -> A1 -> A)
├── active/
│   └── <english-kebab-topic>/       # Topic folder (1–10 words)
│       ├── state.json               # Track, phase, size, verifyStatus, reviewStatus, deadEnds, handoff
│       ├── design.md                # Approved design (S tasks also embed Resume Snapshot & checklist)
│       ├── plan.md                  # Resume Snapshot + Task DAG with disjoint Owned Files (M/L tasks)
│       └── SUMMARY.md               # Sanitized archive summary (Background / Approach / Conclusion)
└── archive/
    └── YYYY-MM-DD-<topic>/          # Immutable archived record
```

---

## CLI Reference

`skills/go/scripts/go-cli.mjs` (zero external dependencies):

```bash
# Single-call workspace, CodeGraph, memory, decision, and active-task probe
node skills/go/scripts/go-cli.mjs probe [--root <dir>] [--table]

# Compact Markdown status table (or --json)
node skills/go/scripts/go-cli.mjs status [--root <dir>] [--json]

# Initialize a new active topic (validates kebab-case, <= 10 words)
node skills/go/scripts/go-cli.mjs init <topic> [--track feature|bugfix|quick] [--size S|M|L] [--project <rel>] [--supersedes <prev>]

# Update state.json atomically
node skills/go/scripts/go-cli.mjs update <topic> [--phase <phase>] [--verify pending|passed] [--review pending|passed|skipped_by_user] [--done N] [--total N]

# Record sanitized mid-task handoff & dead ends
node skills/go/scripts/go-cli.mjs handoff <topic> --next "<exact next step>" [--dead-end "<ruled-out path>"]

# Enforce verifyStatus, reviewStatus, sanitization & SUMMARY.md; prepend DECISIONS.md; archive
node skills/go/scripts/go-cli.mjs archive <topic> [--supersedes <prev>] [--force]

# Inspect or append to hierarchical .go/MEMORY.md (secret-checked)
node skills/go/scripts/go-cli.mjs memory show [--root <dir>]
node skills/go/scripts/go-cli.mjs memory add --section "<section>" --text "<rule>" [--root <dir>]

# Scan workspace for "shortcut:" deferred debt comments
node skills/go/scripts/go-cli.mjs debt [--root <dir>] [--json]
```

---

## Verification & Changelog

Run the zero-dependency test suite:

```bash
node --test test/go-cli.test.mjs
```

See [CHANGELOG.md](./CHANGELOG.md) for the complete version history.

## License

Released under the [MIT License](./LICENSE).
