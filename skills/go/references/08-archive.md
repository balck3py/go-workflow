# Stage 8: Delivery Summary, Mandatory Archive & Memory Distillation

**Archiving is mandatory and cannot be skipped** (even after quick bug fixes or explicitly skipped reviews). It converts active task state into clean evolution lineage so future iterations build on `A1` rather than regressing to `A`.

## 1. Context-Free Reconstruction (Works Across Any Session / Model / Agent)

Even with zero prior conversation history:
1. Read `.go/active/<topic>/state.json`, `design.md`, and `plan.md` (if present).
2. If in a Git repository, run `git status --short` and `git diff --stat` (plus `git log -n 5 --oneline` if already committed) to verify actual landed changes.
3. Run `node "<SKILL_DIR>/scripts/go-cli.mjs" debt` if `shortcut:` comments may have been introduced.
4. Check gates in `state.json`:
   - If `verifyStatus === "pending"` → stop and ask whether to run Stage 6 verification first.
   - If `reviewStatus === "pending"` → stop and remind the user to run `/go-review` or explicitly confirm `--review skipped_by_user`.
   - If incomplete tasks `- [ ]` remain → list them and confirm whether to finish or archive with explicit notes.

## 2. Optional Git Delivery Helper (Only When User Wants)

Before archiving, if the user wants help landing the branch (never commit, merge, or push unprompted):
- Suggest a clean Conventional Commit subject (`<type>: <message>`, imperative, lowercase, no scope, no AI trailers) or PR summary.
- If a dedicated Git worktree was created in Stage 4, remind the user to merge/clean it up once satisfied.

## 3. Author `.go/active/<topic>/SUMMARY.md` (Required & Sanitized)

Write a concise, factual, strictly redacted `SUMMARY.md` (15–35 lines; zero secrets/tokens):

```markdown
# Archive Summary: <Title>

- **Topic**: `<topic>` | **Track**: `<feature|bugfix|quick>` | **Date**: `<YYYY-MM-DD>`
- **Verify**: `<passed>` | **Review**: `<passed|skipped_by_user>`
- **Supersedes / Builds On**: `<prev-topic or none>`

## Background
Why this work happened and prior system state (including prior iteration context if evolving A -> A1).

## Approach
Chosen design, reused modules, and key trade-offs (preserve any `[Irreversible]` tags and rationales).

## Conclusion
Actual code/config changes landed, verification evidence (commands & results), key modified files, and any `shortcut:` deferred debt or follow-up caveats.
```

## 4. Execute Archive via CLI

```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" archive "<topic>" [--supersedes <prev-topic>]
```

The CLI deterministically:
1. Enforces `verifyStatus !== "pending"`, `reviewStatus !== "pending"`, required `SUMMARY.md` sections, and secret-pattern sanitization.
2. Marks `state.json` as `phase: "archived"` with timestamp and archive path.
3. Moves `.go/active/<topic>/` → `.go/archive/YYYY-MM-DD-<topic>/`.
4. Prepends a reverse-chronological lineage entry to `.go/DECISIONS.md` (preserving `[Irreversible]` and `Supersedes` flags).

## 5. Distill Durable Workspace Memory (`.go/MEMORY.md`)

Before adding anything to `.go/MEMORY.md` (distinct from task-level `DECISIONS.md`; strictly redacted), classify each candidate with the **Executable-Over-Prose filter**:
- **Restates code or types** → do **not** write (prune if an old line is now redundant or stale).
- **Mechanically enforceable** (naming, layer imports, formatting, recurring bug pattern) → prefer turning it into a linter, compiler/analyzer rule, hook, or test rather than prose.
- **Irreducible judgment call / alias / non-automatable gotcha** → keep concisely in `.go/MEMORY.md`:
  - Project aliases (in multi-project parent folders) or agreed domain terms (`## Project Aliases & Terms`)
  - Non-automatable build/test/deploy conventions (`## Workspace Rules`)
  - Environment traps or recurring caveats (`## Environment & Gotchas`)

If irreducible items remain, propose 1–3 concise bullets (plus any stale lines to prune) and, once confirmed (or requested), persist via:
```bash
node "<SKILL_DIR>/scripts/go-cli.mjs" memory add \
  --section "<Project Aliases & Terms|Workspace Rules|Environment & Gotchas>" \
  --text "<concise rule>"
```

Finish by confirming the clickable archive path and updated `.go/DECISIONS.md` link.
