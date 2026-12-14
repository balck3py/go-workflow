# Stage 1: Intake, Probe & Track Selection

Goal: gather complete workspace context in **one tool call** and route the user to the leanest valid track without wasting tokens.

## 1. Run Single-Call Probe

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" probe
```

Inspect the returned JSON in one pass:
- **`activeTasks`**: Any unarchived work across root and child projects.
- **`isEmpty` / `isMultiProject` / `projects`**: Determines greenfield vs. single-repo vs. multi-project parent workspace.
- **`codegraph`**: `{ available, initialized }` for tiered search decisions.
- **`memory`**: Paths to existing `.go/MEMORY.md` files (parent, root, child).
- **`decisions`**: Top 5 recent archived entries in `.go/DECISIONS.md`.

## 2. Unarchived Task Gate

- **If the user invoked `/go` (bare router — strictly read-only, zero source reads or code edits)**:
  - 1 active task exists → read ONLY `.go/active/<topic>/state.json` + `Resume Snapshot`, report current phase/progress/next step, and ask how to proceed (never start editing automatically).
  - Multiple active tasks exist → show `go-cli.mjs status` table and ask which task to resume/archive, or whether to open a new task.
  - No active tasks exist → classify the request and proceed below.
- **If starting a new task while `activeTasks` is non-empty**:
  - Highlight any task stuck in `pending_review` or `pending_archive` first.
  - Give three crisp choices: **(1) Archive finished old task first**, **(2) Resume old task**, or **(3) Open new task alongside it**.

## 3. Load Durable Context (Batched Parallel Reads)

In a single turn, batch read:
1. All relevant `.go/MEMORY.md` files (parent + root + target child project).
2. If the new request touches a topic appearing in `decisions.recent`, read the **latest** matching `.go/archive/YYYY-MM-DD-<topic>/SUMMARY.md` so the change evolves `A1 -> A2` instead of regressing to `A`.

## 4. Classify Track & Size

| Signal | Track | Size | Next Stage |
| :--- | :--- | :---: | :--- |
| Bug, crash, wrong output, regression, flaky test | `bugfix` | `S` or `M` | Stage 2B ([02-discover.md](./02-discover.md)) |
| Small localized edit with clear scope (1–2 files, no arch forks) | `quick` | `S` | Stage 3 ([03-design.md](./03-design.md)) |
| New feature, cross-module refactor, architecture change, empty repo | `feature` | `M` or `L` | Stage 2A ([02-discover.md](./02-discover.md)) |

For multi-project parent folders (`isMultiProject: true`), confirm the target child project(s) using aliases from `.go/MEMORY.md` (ask once only if ambiguous) before proceeding.
