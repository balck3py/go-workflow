# `go` — Lean, Token-Efficient, Resumable AI Dev Workflow

A lightweight, cross-agent workflow skill bundle that combines the best ideas from **OpenSpec**, **Superpowers**, **Ponytail**, **CodeGraph**, and **batched-tool (`agy-fast`)** engineering—while stripping away 10-step ceremony and token bloat.

## Why `go`?

- **5 streamlined stages**: `Brainstorm → Design (gate) → Plan & Execute → Code Review → Mandatory Archive`.
- **Single-call workspace probe**: Zero-dependency `go-cli.mjs` inspects empty vs. existing vs. multi-project folders, unarchived tasks, CodeGraph availability, `MEMORY.md`, and `DECISIONS.md` in **one call**.
- **Cross-session, cross-model, cross-agent resume**: Switch sessions, upgrade models, or jump between Antigravity, Claude Code, Cursor, Codex, and Gemini CLI—`state.json` + `## Resume Snapshot` lets the next agent pick up immediately or archive without prior chat history.
- **Anti-regression archive lineage**: Every archive requires `SUMMARY.md` (**Background**, **Approach**, **Conclusion**, plus `Supersedes`) and prepends to `.go/DECISIONS.md` (newest first), so evolving `A → A1 → A2` builds on `A1` instead of reverting to `A`.
- **Folder-level durable memory (`.go/MEMORY.md`)**: Separate from `DECISIONS.md`—stores project aliases (for multi-project parent folders), workspace rules, and environment gotchas with hierarchical lookup.
- **Ponytail minimalism + tiered CodeGraph**: Smallest complete diff, reuse existing project architecture first, S/M/L adaptive sizing, progressive disclosure, and graceful fallback when `codegraph` is not installed.

---

## Installation

### 1. Universal One-Line Install (Recommended — Any Agent)

Works with **Antigravity, Claude Code, Cursor, Codex CLI, Gemini CLI, Windsurf, GitHub Copilot**, and any agent supported by [`skills.sh`](https://skills.sh/):

```bash
# Global install (all projects, all 6 commands: go, go-new, go-run, go-review, go-archive, go-status)
npx skills add <your-github-username>/go --skill '*' -g

# Or install only into the current workspace
npx skills add <your-github-username>/go --skill '*'
```

Target a specific agent if you prefer:

```bash
npx skills add <your-github-username>/go --skill '*' -g -a antigravity
npx skills add <your-github-username>/go --skill '*' -g -a claude-code
npx skills add <your-github-username>/go --skill '*' -g -a cursor
```

### 2. Install as a Native Plugin (Antigravity / Claude Code)

Because this repo includes both `plugin.json` and `.claude-plugin/plugin.json`:

- **Antigravity**: Clone into `~/.gemini/config/plugins/go` (or workspace `.agents/plugins/go`).
- **Claude Code**: Install as a plugin to unlock namespaced slash commands (`/go:new`, `/go:run`, `/go:review`, `/go:archive`, `/go:status`).

### 3. Optional Enhancements (Zero Hard Dependencies)

`go` runs with **only Node.js 18+** (already present if you use `npx skills`). Optional tools are automatically detected and used when installed:

- **[CodeGraph](https://github.com/colbymchenry/codegraph)** (`codegraph` CLI): Enables tiered symbol/caller/impact queries on existing repositories. Silently falls back to native search if absent.
- **Batched MCP accelerators** (such as `agy-fast`): Pairs naturally with `go`'s batched probing and progressive-disclosure design.

---

## Quick Commands

| Shortcut | Plugin Alias | Purpose |
| :--- | :--- | :--- |
| `/go` | `/go` | Smart router: checks unarchived tasks, resumes active work, or starts new |
| `/go-new` | `/go:new` | Probe workspace, brainstorm (≤3 rounds, 2–4 ranked options), write `design.md` & pause for approval |
| `/go-run` | `/go:run` | Create `plan.md` (if needed), execute (inline batch or parallel subagents), checkpoint per subtask |
| `/go-review` | `/go:review` | Dual review: design alignment + Ponytail quality/safety audit |
| `/go-archive` | `/go:archive` | Mandatory archive: write `SUMMARY.md`, prepend `.go/DECISIONS.md`, move to `.go/archive/` |
| `/go-status` | `/go:status` | Instant status table of all active/unarchived tasks across root & child projects |
| `/go remember ...` | `/go remember ...` | Add a project alias, workspace rule, or gotcha to `.go/MEMORY.md` |

---

## Workspace Layout (`.go/`)

When you work in a single project or a **multi-project parent folder**, `go` maintains a clean `.go/` directory:

```text
.go/
├── MEMORY.md                        # Durable folder-level memory (project aliases, rules, gotchas)
├── DECISIONS.md                     # Reverse-chronological archive ledger (A2 → A1 → A lineage)
├── active/
│   └── add-oauth-login/             # English kebab-case topic (<= 10 words)
│       ├── state.json               # Machine-readable phase, review status & progress
│       ├── design.md                # Approved design (S tasks also embed Resume Snapshot & checklist)
│       ├── plan.md                  # Resume Snapshot + verifiable subtasks (M/L tasks)
│       └── SUMMARY.md               # Written right before archiving
└── archive/
    └── 2026-12-05-add-oauth-login/  # Archived snapshot with full SUMMARY.md
```

> Tip: Commit `.go/` to Git if you want shared team memory and decision history, or add `.go/` to `.gitignore` (or `.git/info/exclude`) to keep it local.

---

## Bundled CLI Reference (`go-cli.mjs`)

Agents invoke `skills/go/scripts/go-cli.mjs` automatically, and humans can run it directly too:

```bash
node skills/go/scripts/go-cli.mjs probe                 # Single-call JSON workspace & task probe
node skills/go/scripts/go-cli.mjs status                # Human-readable status table
node skills/go/scripts/go-cli.mjs init my-topic --size M
node skills/go/scripts/go-cli.mjs update my-topic --phase pending_review --done 3 --total 3
node skills/go/scripts/go-cli.mjs archive my-topic --supersedes old-topic
node skills/go/scripts/go-cli.mjs memory show
node skills/go/scripts/go-cli.mjs memory add --section "Project Aliases" --text "`web`: `./frontend`"
```

---

## Development & Tests

```bash
node --test test/go-cli.test.mjs
```

## License

[MIT](./LICENSE)
