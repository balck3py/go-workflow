# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.0] - 2026-12-29

### Added
- **Current-Truth Capability Specs** (`.go/specs/INDEX.md` + `.go/specs/<capability>.md`): added OpenSpec-inspired capability specifications holding only latest behavior contracts (`R*`), constraints/decisions (`C*`), and out-of-scope boundaries (≤60 lines per capability, lazy-initialized on first touch) with per-item `<!-- by: <archive-folder> -->` provenance.
- **CLI Capability Spec Engine** (`skills/go/scripts/go-cli.mjs`):
  - `spec show <capability> [--with-lineage]`: strips `<!-- by: ... -->` lineage tags by default so normal `/go` and `/go-new` turns never pull historical archive references into context.
  - `spec list` & `spec check`: validates 1-to-1 `INDEX.md` consistency, unique `R*`/`C*` IDs, per-item `by:` tags, absence of `(Previously: ...)` history leaks or leftover `pending` tags, and emits a split warning above 60 lines.
  - Concurrent capability overlap warnings (`--caps <a,b>` on `init`/`update`) surfaced automatically in `probe` and `status`.
- **Automatic Capability Triage & Git-Only Fast Path** (`skills/go/SKILL.md`, `skills/go/references/brainstorm.md`): `/go <request>` now classifies work by whether capability truth changes — folding into active flows, opening a full workflow for capability deltas, or handling non-capability tweaks (styling/color, bug fixes restoring promised behavior, pure refactors, copy) git-only with zero `.go/` files — while `/go-new <request>` always runs the full workflow (allowing `Capability Delta: none — <reason>` for large refactors).
- **Mandatory `## Capability Delta` Validation & Stamping on Archive**: `design.md` declares `ADDED` / `MODIFIED` / `REMOVED` items up front, `/go-review` checks code against the delta, and `go-cli.mjs archive` cross-checks merged `<!-- by: pending -->` entries in `.go/specs/` before stamping the final `YYYY-MM-DD-<topic>` archive ID.

### Changed
- **Objective Thresholds Replacing `S / M / L`** (`brainstorm.md`, `execute.md`, `review.md`): inline `## Plan` in `design.md` is used for `≤3` tasks and `≤5` files (standalone `plan.md` gate otherwise); isolated implementer subagents trigger at `≥3` subtasks or `>8` files; reviewer subagent triggers at `>5` files or `>200` changed lines.
- **Flat-Token `probe` Output**: `probe` and `status` now return the stripped `.go/specs/` capability index instead of recent `.go/DECISIONS.md` entries (`DECISIONS.md` remains as a human-facing timeline recording `Capabilities:` per archived flow).

### Removed
- **BREAKING**: Removed `--size` (`S|M|L`) and `--supersedes` flags from `go-cli.mjs init`, `update`, and `archive`, and removed the `Size` column from `go-cli.mjs status` (legacy `size`/`supersedes` fields in existing `state.json` files are ignored on read and cleaned on update/archive).

## [1.1.3] - 2026-12-14

### Fixed
- **Enforced Plan-Before-Code Gate** (`skills/go/SKILL.md`, `skills/go/references/execute.md`, `skills/go-run/SKILL.md`): `/go-run` no longer creates `plan.md` and edits project source code in the same turn. When `plan.md` is missing on `M`/`L` tasks, it writes `plan.md` from `.go/` docs (zero bulk source reading), sets `--phase planned`, and stops for user confirmation.
- **Prevented post-compact context blowup** (`skills/go/SKILL.md`, `skills/go/references/execute.md`): added strict **Main-Context Read Budget** — bare `/go` is strictly read-only (zero source reads or code edits); `/go-run` cold-start reads only `.go/` files first, enforces Just-in-Time single-subtask reading with CodeGraph/line slicing, and mandates isolated subagent dispatch when `M`/`L` tasks have ≥3 subtasks or require reading >8 source files.

## [1.1.2] - 2026-12-08

### Changed
- **Canonical handoff protocol** (`skills/go/references/execute.md`, `README.md`): upgraded `## Resume Snapshot` and `/go handoff` with 5 high-signal rules—1-line `Rejected Options`, `Key Facts & Pointers` (`file:line`/commands filtered by recompute cost), verbatim whitelist (IDs, paths, versions, commands, exact errors, decisions), canonical in-place overwrite (no log appending), and a cold-start zero-question exit check—plus standalone `.go/handoff-latest.md` support for ad-hoc sessions without an active task.

## [1.1.1] - 2026-12-07

### Added
- **Executable-Over-Prose guardrail** across `SKILL.md`, `references/review.md`, `references/archive.md`, and `README.md`: enforces converting mechanically checkable rules and recurring failure modes into types, linters, analyzers, hooks, or tests instead of piling up Markdown prose, and applies a 3-way filter (restates code → skip/prune, enforceable → automate, irreducible → keep) when updating `.go/MEMORY.md`.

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
