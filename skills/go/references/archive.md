# Phase 6: Mandatory Archive, Evolution Lineage & Workspace Memory

**Archiving cannot be skipped** (even after quick bug fixes or skipped reviews). It turns short-lived task folders into clean, searchable project memory so future changes build on `A1` instead of reverting to `A`.

## 1. Context-Free Archive Capability

This phase MUST work even if the conversation was reset, the model changed, or a different agent runs it. Reconstruct everything deterministically from disk:
1. Read `.go/active/<topic>/state.json`, `design.md`, and `plan.md` (if present).
2. Run `git status --short` and `git diff --stat` (or `git log -n 5 --oneline`) if inside a Git repo to verify what actually landed.
3. Check `state.json`:
   - If `reviewStatus === "pending"`, **stop and remind the user**: ask whether to run `/go-review` first or explicitly confirm skipping review (`--review skipped_by_user`).
   - If incomplete tasks `- [ ]` remain in `plan.md`, list them and ask the user whether to finish them or archive as-is with notes.

## 2. Write `SUMMARY.md` (Required for Future Lineage)

Create `.go/active/<topic>/SUMMARY.md` with these exact sections (concise, factual, high-signal — usually 15–30 lines):

```markdown
# Archive Summary: <Title>

- **Topic**: `<topic>` | **Date**: `<YYYY-MM-DD>` | **Review**: `<passed|skipped_by_user>`
- **Supersedes / Builds On**: `<prev-topic or none>`

## Background
Why this change was needed and what state the system was in beforehand (including prior iteration context if evolving A → A1).

## Approach
The chosen design, key trade-offs/decisions (preserve any `[Irreversible]` tags and rationales), and existing modules reused.

## Conclusion
What actually changed in code/config, verified outcomes, key modified files, and any `shortcut:` deferred limits or follow-up caveats.
```

## 3. Execute Archive via CLI

Run:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" archive "<topic>" [--supersedes <prev-topic>]
```

The CLI automatically:
1. Enforces `reviewStatus !== "pending"` and validates `SUMMARY.md` has Background, Approach, and Conclusion.
2. Marks `state.json` as `phase: "archived"` with timestamp and archive path.
3. Moves `.go/active/<topic>/` → `.go/archive/YYYY-MM-DD-<topic>/`.
4. Prepends a compact lineage entry to the **top** of `.go/DECISIONS.md` (newest first, preserving `A → A1 → A2` evolution order).

## 4. Workspace Memory Check (`.go/MEMORY.md`)

Before adding anything to `.go/MEMORY.md` (distinct from task-level `DECISIONS.md`; strictly redacted—never store secrets/tokens/credentials), classify each candidate with the **Executable-Over-Prose filter**:
- **Restates code or types** → do **not** write (prune if an old line is now redundant or stale).
- **Mechanically enforceable** (naming, layer imports, formatting, recurring bug pattern) → prefer turning it into a linter, compiler/analyzer rule, hook, or test rather than prose.
- **Irreducible judgment call / alias / non-automatable gotcha** → keep concisely in `.go/MEMORY.md`:
  - New project aliases or agreed domain terms (especially in multi-project parent folders or backend DDD codebases)
  - Non-automatable build/test/deploy rules or environment gotchas
  - Team/user conventions that tools cannot check

If irreducible items remain, propose 1–3 concise bullet items (plus any stale lines to prune) and—once confirmed (or if the user asked to remember them)—save via:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" memory add --section "<Project Aliases & Terms|Workspace Rules|Environment & Gotchas>" --text "<concise rule>"
```

Finish by confirming the archive path and updated `.go/DECISIONS.md` link.
