# Stage 2: Discovery — Brainstorm (Track F) or Systematic Diagnose (Track B)

Goal: eliminate ambiguity and root-cause guesswork **before** designing or editing code.

---

## Track F (Feature / Greenfield): Grounded Brainstorming

### 1. Ground in Reality First (Single Batched Turn)
- **Empty directory (`isEmpty: true`)**: Use web search (if available) + engineering judgment to survey proven stacks/patterns and avoid reinventing wheels.
- **Existing repository**: Batch-read project manifests, entry points, and—when `codegraph.available` is true—run `codegraph explore` / `query` (`init` first if uninitialized) to map existing conventions and reusable modules. Never ask questions the codebase or `MEMORY.md` already answers.
- **Conditional Backend DDD**: If—and **only** if—the change designs or modifies backend Domain/Application/API layers, read [ddd.md](./ddd.md) now. Never load it for frontend/UI, scripts, or pure config work.

### 2. Decision-Tree Grilling (≤ 3 Rounds Hard Cap)
- Identify only unresolved forks that materially change architecture, contracts, or data flow.
- Walk the decision tree **upstream first** (root constraints before downstream details), asking at most **1–2 questions per turn**.
- **Attach a concrete recommended default answer to every question** so the user can approve all defaults in one word or override a single item.
- For minor non-architectural details, make sensible assumptions and document them in `design.md`.

### 3. Present 2–4 Ranked Options
Once key forks are clear, present **2 to 4 concrete approaches** ranked from **most recommended to least recommended**:
- Core mechanism & **existing modules reused** (mandatory for existing repos)
- Trade-offs (complexity, risk, reversibility)
- **Ponytail minimalism verdict** (smallest complete diff? any new dependency?)

Wait for the user to pick an option, then move to [03-design.md](./03-design.md).

---

## Track B (Bugfix / Incident): Systematic Root-Cause Diagnosis

Never jump to speculative patches. Isolate the actual root cause first:

1. **Reproduce & Capture Evidence**: Identify exact repro steps, failing command/test, stack trace, or observed vs. expected behavior.
2. **Trace Callers & Data Flow**: Use `codegraph callers` / `node` / `impact` (if available) or targeted reads in one batched turn to locate where the bad state originates—not merely where the symptom surfaces.
3. **Rule Out Hypotheses Explicitly**: Record disproved hypotheses as `Dead Ends` so no future session repeats them.
4. **Assess Blast Radius**: List every caller, test, and config affected by fixing the root cause in shared code.
5. **Present Root Cause & Minimal Fix Options**:
   - If one obvious minimal root fix exists, explain the root cause + blast radius concisely and move straight to [03-design.md](./03-design.md).
   - If fixing it involves trade-offs (e.g., compatibility vs. schema fix), present **2–3 ranked options** and let the user pick.
