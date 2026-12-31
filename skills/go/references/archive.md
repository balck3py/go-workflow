# Phase 6: Mandatory Archive, Capability Spec Merge & Workspace Memory

**Archiving cannot be skipped** for any task in `.go/active/`. It merges `design.md`'s `## Capability Delta` into `.go/specs/` (the single source of current capability truth), stamps per-item provenance (`<!-- by: <archive-folder> -->`), and records the human-facing timeline in `.go/DECISIONS.md`.

## 1. Context-Free Archive Capability

This phase MUST work even if the conversation was reset, the model changed, or a different agent runs it. Reconstruct everything deterministically from disk:
1. Read `.go/active/<topic>/state.json`, `design.md` (especially `## Capability Delta`), and `plan.md` (if present).
2. Run `git status --short` and `git diff --stat` (or `git log -n 5 --oneline`) if inside a Git repo to verify what actually landed.
3. Check `state.json` and task checklist:
   - If `reviewStatus === "pending"`, **stop and remind the user**: ask whether to run `/go-review` first or explicitly confirm skipping review (`--review skipped_by_user`).
   - If incomplete tasks `- [ ]` remain in `plan.md` (or `design.md` inline `## Plan`), list them and ask whether to finish them or archive as-is with notes.

## 2. Merge `Capability Delta` into `.go/specs/`

Skip this step **only** when `design.md`'s `## Capability Delta` is explicitly `none — <reason>`.

Otherwise, for each `### <capability>` in `## Capability Delta`:
1. **Read existing spec (with lineage)** if `.go/specs/<capability>.md` already exists:
   ```bash
   node "<SKILL_DIR>/scripts/go-cli.mjs" spec show "<capability>" --with-lineage
   ```
   *(Archiving is one of the few places where `--with-lineage` is used, so untouched items keep their existing `<!-- by: ... -->` tags intact.)*
2. **Create or update `.go/specs/<capability>.md`** keeping only **latest current truth** (**≤ 60 lines** per capability; split into two capabilities if outgrowing 60 lines; write only behavior contracts, key decisions/constraints, and out-of-scope boundaries — never restate implementation code):

   ```markdown
   # Capability: booking-form
   > Users create and edit bookings

   ## Requirements
   - **R1 Date selection**: Date picker limited to 90 days from today <!-- by: pending -->
   - **R3 Card editor**: Inline card editing with per-card save <!-- by: pending -->

   ## Constraints & Decisions
   - **C1** [Irreversible] Store booking timestamps in UTC <!-- by: 2026-12-01-booking-form -->

   ## Out of Scope
   - Bulk multi-booking editing
   ```

   **Strict merge rules (enforced mechanically by `go-cli.mjs archive`)**:
   - Every `ADDED` and `MODIFIED` item declared in `## Capability Delta` MUST appear in `.go/specs/<capability>.md` ending with `<!-- by: pending -->`.
   - **Never** copy `(Previously: ...)` history into `.go/specs/<capability>.md` — specs hold current truth only.
   - Untouched items MUST keep their existing IDs and existing `<!-- by: <older-archive> -->` tags unchanged.
   - Every `REMOVED` item MUST be deleted from `.go/specs/<capability>.md`, and its `R<n>`/`C<n>` number is **permanently retired** (never reused). If all items in a capability are removed, delete `<capability>.md` and remove its line from `.go/specs/INDEX.md`.
3. **Sync `.go/specs/INDEX.md`**: Ensure every capability file in `.go/specs/` has a matching one-line entry in `.go/specs/INDEX.md`:
   ```markdown
   - `booking-form` — Users create and edit bookings
   ```

## 3. Write `SUMMARY.md` (Hard Budget: ≤ 35 Lines)

Create `.go/active/<topic>/SUMMARY.md` with these exact sections — concise, factual, high-signal, **strictly ≤ 35 lines total**:

```markdown
# Archive Summary: <Title>

- **Topic**: `<topic>` | **Date**: `<YYYY-MM-DD>` | **Review**: `<passed|skipped_by_user>`
- **Capabilities**: `<cap1, cap2 or none>`
- **Risk**: `Door: two-way | one-way (<reason>)` | `Blast Radius: <short scope>`

## Background
Why this change was needed and prior state (2–4 lines).

## Approach
Chosen design, key trade-offs/decisions (preserve `[Irreversible]` tags and rationales), and reused modules. Optional: at most **1 tiny visual** (≤ 8–10 lines: minimal call tree, diff-sketch, or small Mermaid) ONLY when shorter and clearer than prose — omit for simple changes.

## Conclusion
What changed in code/specs, before/after verification evidence, key modified files, and any `shortcut:` deferred limits or caveats.
```

## 4. Execute Archive, Spec Validation & Lineage Stamping via CLI

Run:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" archive "<topic>"
```

The CLI automatically (and rejects archiving if any check fails):
1. Enforces `reviewStatus !== "pending"` and validates `SUMMARY.md` has `Background`, `Approach`, and `Conclusion`.
2. Parses `## Capability Delta` in `design.md` and cross-checks it 1-to-1 against `.go/specs/` (`ADDED`/`MODIFIED` items marked `<!-- by: pending -->`, `REMOVED` items absent, no undeclared `pending` edits, `INDEX.md` consistent, IDs unique, no `(Previously: ...)` leaks).
3. Stamps every `<!-- by: pending -->` with the final archive folder name (`<!-- by: YYYY-MM-DD-<topic> -->`) and re-runs `spec check` (emitting a warning if any spec exceeds 60 lines).
4. Marks `state.json` as `phase: "archived"`, moves `.go/active/<topic>/` → `.go/archive/YYYY-MM-DD-<topic>/`, and prepends `.go/DECISIONS.md`.

## 5. Workspace Memory & Conditional Environment Check (`.go/MEMORY.md`)

Classify any candidate memory item (strictly redacted) with the **Executable-Over-Prose filter**:
- **Restates code, types, or capability specs** → skip (prune stale/redundant lines).
- **Mechanically enforceable** (naming, layer imports, formatting, recurring bug pattern) → convert into a linter, analyzer, hook, or test instead of prose.
- **Irreducible judgment call / alias / non-automatable gotcha** → keep concisely in `.go/MEMORY.md` (project aliases & domain terms, non-automatable build/deploy gotchas, team conventions).

**Conditional environment friction check (zero extra commands)**: Only when this task encountered **`Dead Ends` or multi-round rework** (skip on smooth runs), also propose 1–2 concrete environment upgrades (e.g., an unwired/missing lint, typecheck, test, or CI guardrail, or a missing navigation pointer).

If irreducible `.go/MEMORY.md` items remain, propose 1–3 concise bullets (plus any stale lines to prune) and—once confirmed—save via:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" memory add --section "<Project Aliases & Terms|Workspace Rules|Environment & Gotchas>" --text "<concise rule>"
```

**Done when**: `go-cli.mjs archive` succeeded and you have reported the archive path, updated `.go/specs/` capabilities, any >60-line split warnings, and (if applicable) memory/environment proposals.
