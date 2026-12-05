# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
