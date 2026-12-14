# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0-alpha.1] - 2026-12-06

### Fixed
- **Enforced Plan-Before-Code Gate & Main-Context Read Budget** (`SKILL.md`, `01-probe.md`, `04-plan.md`, `05-execute.md`, `go-run/SKILL.md`, `README.md`): bare `/go` is strictly read-only (zero source scans or edits); creating `plan.md` never bulk-reads source files and always stops for user confirmation before code edits; `/go-run` enforces Just-in-Time single-subtask reading with CodeGraph/line slices and mandates isolated subagent dispatch for `M`/`L` tasks with ≥3 subtasks or >8 source files.

### Added
- **Canonical handoff protocol** (`references/04-plan.md`, `references/05-execute.md`, `skills/go-handoff/SKILL.md`, `README.md`): enforces 5 high-signal handoff rules—1-line `Rejected Options`, `Key Facts & Pointers` (`file:line`/commands filtered by recompute cost), verbatim whitelist (IDs, paths, versions, commands, exact errors, decisions), canonical in-place overwrite (no log appending), and a cold-start zero-question exit check—plus standalone `.go/handoff-latest.md` support for ad-hoc sessions without an active task.
- **Executable-Over-Prose guardrail** across `SKILL.md`, `references/07-review.md`, `references/08-archive.md`, and `README.md`: enforces converting mechanically checkable rules and recurring failure modes into types, linters, analyzers, hooks, or tests instead of piling up Markdown prose, and applies a 3-way filter (restates code → skip/prune, enforceable → automate, irreducible → keep) when updating `.go/MEMORY.md`.
- **3 Adaptive Tracks x 8 Orthogonal Stages architecture** (`v2/workflow-redesign` branch):
  - Tracks: `feature` (full 8 stages), `bugfix` (systematic root-cause diagnosis instead of feature brainstorming), and `quick` (`S`-sized fast lane).
  - Numbered on-demand stage guides under `skills/go/references/`: `01-probe.md`, `02-discover.md`, `03-design.md`, `04-plan.md`, `05-execute.md`, `06-verify.md`, `07-review.md`, `08-archive.md`, plus conditional `ddd.md`.
- **Three new shortcut skills**: `go-debug` (systematic bugfix diagnosis), `go-plan` (dedicated Task DAG & disjoint file ownership), and `go-handoff` (sanitized mid-task handoff), bringing the bundle to 9 skills (`go` + 8 shortcuts).
- **Upgraded `go-cli.mjs` v2 engine**:
  - Added `--track feature|bugfix|quick` and `verifyStatus` (`pending`/`passed`) tracking in `state.json` (`schemaVersion: 2`).
  - Added `handoff` command to record `nextStep` and deduplicated `deadEnds` directly in `state.json`.
  - Added `debt` command to scan `shortcut:` deferred-debt comments across the workspace.
  - Added deterministic secret-pattern guard (`assertSanitized`) blocking tokens, private keys, API keys, and credentialed connection strings from being written to `MEMORY.md`, `SUMMARY.md`, or `state.json` handoffs (exit code `4`).
  - Archive gate now enforces `verifyStatus !== "pending"` in addition to `reviewStatus`, `SUMMARY.md` structure, and sanitization, and tags `[Irreversible]` entries in `DECISIONS.md` metadata.

### Changed
- Reorganized all phase reference files into numbered single-responsibility stage guides (`01-probe.md` through `08-archive.md`).
- Separated Task DAG planning (`04-plan.md`, with disjoint `Owned Files` per parallel group and optional Git worktree guidance) from execution (`05-execute.md`) and post-implementation boundary verification (`06-verify.md`).
- Rewrote `README.md` as the single authoritative reference for the v2 architecture, updated `plugin.json` and `.claude-plugin/plugin.json` (`2.0.0-alpha.1`), and expanded `test/go-cli.test.mjs`.

## [1.1.0] - 2026-12-06

### Added
- **Conditional Backend DDD reference** (`skills/go/references/ddd.md`): enforces ubiquitous language, `Api -> Application -> Domain` layer boundaries, and aggregate/seam discipline strictly when working on backend domain layers (never loaded for frontend/UI, scripts, or config work).
- **Mid-task `/go handoff` route** in `SKILL.md` and `references/execute.md` plus **`Dead Ends`** tracking inside `## Resume Snapshot` to prevent subsequent sessions or models from repeating ruled-out paths.
- **Mandatory sanitization redline** across `SKILL.md`, `references/execute.md`, `references/archive.md`, and the default `MEMORY.md` template forbidding secrets, tokens, credentials, or sensitive data in `.go/` files.
- **`[Irreversible]` decision tagging** in `references/brainstorm.md` and `references/archive.md` so hard-to-reverse architectural decisions remain visible in `SUMMARY.md` and `DECISIONS.md` without adding separate ADR files.

### Changed
- **Decision-tree brainstorming** (`references/brainstorm.md`): questions now prioritize upstream root forks and attach a concrete recommended default answer to every question (keeping the ≤3-round cap).
- **Implementation-first boundary testing** (`references/execute.md`, `references/review.md`): explicitly forbids writing tests before implementation and speculative tests; requires implementing against `design.md` first, then adding focused tests anchored to public seams while rejecting mirror/tautological tests and fragile internal mocks.
- **Unified aliases & domain terms** (`skills/go/scripts/go-cli.mjs`, `references/archive.md`): expanded `## Project Aliases` in `MEMORY.md` to `## Project Aliases & Terms` rather than introducing a separate glossary file.
- Updated `README.md` and `.claude-plugin/plugin.json` (`1.1.0`) to reflect all additions and guardrails.

## [1.0.2] - 2026-12-05

### Changed
- Configured installation commands in `README.md` and plugin metadata in `plugin.json` for `https://github.com/balck3py/go-workflow`.

## [1.0.1] - 2026-12-05

### Added
- Created `CHANGELOG.md` to track all repository releases and modifications.

### Changed
- Rewrote root `README.md` as the single authoritative reference covering project purpose, architectural pillars, adaptive `S/M/L` sizing, cross-agent installation, end-to-end usage, `.go/MEMORY.md` vs. `.go/DECISIONS.md` semantics, guardrails, and CLI reference.

## [1.0.0] - 2026-12-05

### Added
- **Core `go` workflow skill** (`skills/go/SKILL.md`) with progressive-disclosure phase references:
  - `references/brainstorm.md`: environment-aware probing (empty, single-project, multi-project), capped clarifying questions (≤3 rounds), 2–4 ranked approaches, `S/M/L` sizing, `design.md` template, and hard planning gate.
  - `references/execute.md`: `plan.md` with `## Resume Snapshot`, adaptive inline batch vs. parallel subagent execution, Ponytail minimalism, tiered CodeGraph usage with graceful fallback, per-subtask checkpointing, and post-execution review/archive reminders.
  - `references/review.md`: dual specification-alignment and quality/safety review protocol with explicit-only skip handling.
  - `references/archive.md`: context-free mandatory archiving, required `SUMMARY.md` (`Background`, `Approach`, `Conclusion`, `Supersedes`), reverse-chronological `.go/DECISIONS.md` lineage, and `.go/MEMORY.md` updates.
- **Zero-dependency state engine** (`skills/go/scripts/go-cli.mjs`) implementing `probe`, `status`, `init`, `update`, `archive`, and `memory` commands with cross-platform Windows/Unix support (`where`/`which` CodeGraph detection without shell deprecation warnings).
- **Five lightweight shortcut skills**: `go-new`, `go-run`, `go-review`, `go-archive`, and `go-status`.
- **Cross-host plugin manifests**: Antigravity `plugin.json` and Claude Code `.claude-plugin/plugin.json`.
- **Automated unit tests** (`test/go-cli.test.mjs`) covering empty workspace probing, topic slug & ≤10-word validation, review/summary archive enforcement, `A -> A1` lineage ordering, multi-project workspace discovery, and hierarchical `MEMORY.md` resolution.
- MIT `LICENSE` and `.gitignore`.
