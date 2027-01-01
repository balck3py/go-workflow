# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.3.3] - 2027-01-01

### Added
- **Runtime Model-Check Reminders** (`skills/go/SKILL.md`, `skills/go-new/SKILL.md`, `skills/go-review/SKILL.md`, `skills/go-ui/SKILL.md`, `skills/go-run/SKILL.md`, `skills/go-archive/SKILL.md`, `skills/go/references/execute.md`): added one-line runtime model checks — design tasks (`/go`, `/go-new`, `/go plan`, `/go-review`, `/go-ui`) expect `Claude` / `GPT` / `Gemini 4 Carbon` / `Gemini 4 Neon` (proceeding by default if matched, otherwise prompting the user to switch), while execution tasks (`/go-run`, `/go-archive`) prompt to switch away from those models, defaulting to `Helium high` when unspecified or the `high` tier for any user-specified model.

## [1.3.2] - 2026-12-30

### Added
- **Pure Frontend Skill Router (`/go-ui`)** (`skills/go-ui/SKILL.md`, `skills/go/SKILL.md`, `README.md`): added a 20-line zero-design-ability router that selects and delegates to exactly one external UI skill (`impeccable`, `design-taste-frontend`, or `frontend-design`) plus optional `awesome-design-md` (`DESIGN.md`) guidance, stopping with exact on-demand install commands and repository links when the selected skill is not installed.

## [1.3.1] - 2026-12-30

### Added
- **Push-Back Rule in Brainstorming** (`skills/go/references/brainstorm.md`): explicitly instructs the agent to push back directly and propose a simpler path when a request or approach overcomplicates the problem.
- **Surgical Diff Discipline** (`skills/go/references/execute.md`, `skills/go/references/review.md`): enforces that every changed line traces directly to `design.md` or the user's request — avoiding drive-by edits to adjacent code/comments/formatting, cleaning up only newly orphaned imports/symbols, and mentioning (not deleting) pre-existing unrelated dead code.
- **Scale & Evidence Bar in Code Review** (`skills/go/references/review.md`): added multi-process/pod scale checks (check-then-write races, duplicate pod work, unbounded memory, N+1 queries, unshared process state), a **"no concrete case, no finding"** rule that respects `shortcut:` ceiling decisions unless crossed, and a `Not checked:` gap line when verification is incomplete.

## [1.3.0] - 2026-12-30

### Added
- **Backend & Ops Hard-Bug Diagnosis + On-Demand Runbooks** (`skills/go/references/debug.md`, `skills/go/SKILL.md`): added `/go debug <symptom>` tailored to backend services and infrastructure (`k8s`, `nginx`, `iam`, `db`, performance regressions, and browser-triggered flows) with read-only-first safety redlines, `.go/runbooks/INDEX.md` prior-case lookup (zero token overhead in `probe`), observable repro probe ladder, cross-layer bisection, 3–5 ranked falsifiable hypotheses, tagged `[DEBUG-<4hex>]` cleanup, lightweight `.go/runbooks/wip-<slug>.md` mid-debug continuity, and selective ≤35-line sanitized runbook archiving.
- **Parallel Two-Axis Code Review & Fowler Smell Baseline** (`skills/go/references/review.md`, `skills/go-review/SKILL.md`): upgraded large-diff reviews (`>5 files OR >200 lines`) to dispatch **2 parallel isolated subagents** — **Axis A (Spec Fulfillment & Bugs)** and **Axis B (Architecture Alignment & Code Quality)** — reported under separate headings without cross-axis reranking, covering `git diff --merge-base` + untracked files and a compact Fowler code smell baseline (judgement calls overridden by repo standards).
- **Zero-Read Fast Handoff & Handoff-Ready `design.md`** (`skills/go/references/brainstorm.md`, `skills/go/references/execute.md`):
  - Added compact `## Rejected Options & Research Pointers` (strictly 1–2 sentences max per rejected option) to `design.md` plus isolated research/exploration subagent guidance so high-context (≥75–80%) sessions can transition directly from `design.md` to a fresh `/go plan` session without lossy `/compact`.
  - Upgraded `/go handoff` to **Zero-Read Fast Handoff** (zero new source reads, single write + CLI sync, safe at ≥80% context), added `Updated: YYYY-MM-DD HH:MM` timestamps with live git/env verification on resume, mid-brainstorm handoff support, and a 4-step phase-boundary decision order.
- **Deep Modules, Vertical Slicing & `Expand–Contract` Rules** (`brainstorm.md`, `execute.md`, `review.md`): integrated Deletion Test, 1/2-adapter seam rule, 4-tier dependency seam classification, optional Design It Twice for high-risk interfaces, `git log` hotspot scanning for refactors, tracer-bullet vertical slicing, `Expand–Contract` sequencing for wide refactors, **Mock Drift** rejection, and replace-don't-layer test cleanup.
- **Archive Risk Line, Micro-Visual Budget & Conditional Environment Check** (`skills/go/references/archive.md`): capped `SUMMARY.md` at **≤35 lines** with `Door: two-way | one-way` + `Blast Radius`, optional ≤8–10 line visual only when clearer than prose, and a conditional environment friction check (only when `Dead Ends` or multi-round rework occurred) without adding a separate `/go retro` command.

### Changed
- **Frontier Grilling & 3-Part `[Irreversible]` Criteria** (`brainstorm.md`): upgraded brainstorming to frontier rounds with `"yes"`-accepts-default phrasing, explicit fact-lookup vs. user-decision split, and 3-part `[Irreversible]` qualification.
- **Execution-to-Review Standards Offload & Skill Doc Tightening** (`SKILL.md`, `execute.md`, `skills/go-*/SKILL.md`, `plugin.json`, `.claude-plugin/plugin.json`, `README.md`): offloaded style/smell policing from high-pressure execution to low-pressure Review Subagent B, tightened shortcut skill descriptions to reduce permanent context load, sharpened completion criteria, and bumped version to `1.3.0`.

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
