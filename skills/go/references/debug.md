# Hard Bug & Ops Diagnosis (`/go debug`)

Disciplined investigation loop for hard, multi-round, or cross-layer failures (backend services, Kubernetes, Nginx/Ingress, IAM/auth, DB/MQ, performance regressions, and browser-triggered backend flows). Loaded only on `/go debug` — zero context overhead on normal feature work.

## Safety & Sanitization Redlines

- **Read-only first**: Start with strictly read-only inspection (`kubectl get/describe/logs/events`, `nginx -T`, `curl -v`, `EXPLAIN`, read-only DB queries). Ask for explicit user confirmation before mutating live cluster/Nginx/IAM/DB state, restarting pods, or applying live fixes.
- **Redact before quoting or saving**: Replace tokens, JWTs, cookies, auth headers, kubeconfig secrets, connection strings, and PII with `<REDACTED>`. Quote only signal-bearing lines.

## Phase 0: Check Local Runbooks First

If `.go/runbooks/INDEX.md` exists, read it first (and search by error code, HTTP status, k8s event, or layer tag such as `k8s`, `nginx`, `iam`, `db`). If a prior case matches, inspect `.go/runbooks/<file>.md` to verify whether the same root cause or diagnostic command applies before investigating from scratch.

*(Note: `go-cli.mjs probe` deliberately excludes `.go/runbooks/` so troubleshooting history never inflates normal feature turns.)*

## Phase 1: Establish an Observable Repro Probe (Hard Gate)

Build **one concrete, reproducible signal** that observes the exact user symptom before forming root-cause theories. Choose the tightest probe for the layer:

1. **Request / trace probe**: Sanitized `curl -v` carrying a `trace-id` (for browser-triggered flows, ask the user for Copy-as-cURL or failing request metadata and redact credentials).
2. **Infra / ops probe**: `kubectl describe/logs/events`, service/DNS connectivity check, `nginx -T` + targeted access/error log slice, IAM policy simulation / redacted JWT claims check.
3. **Data / perf probe**: `EXPLAIN ANALYZE`, lock/slow-query view, or timing/profiler baseline (**measure first, fix second** — logs mislead on perf regressions).
4. **Code-level probe**: Minimal failing integration/unit test, captured payload replay, `git bisect run`, or 100× stress loop to amplify intermittent flakes.
5. **Browser HITL fallback**: When auth/UI clicks cannot be scripted, give exact steps and request the failing HTTP status, `trace-id`, and redacted response snippet.

**Done when**: You have observed the exact failing symptom via a concrete command or captured artifact. If you cannot build a probe, stop, list what you tried, and ask for environment access, a redacted artifact, or temporary instrumentation approval — do not speculate blindly.

## Phase 2: Bisect Across Layers & Minimise

- **Isolate the failing hop before reading deep code**: Bisect along the request chain (e.g., `Browser -> Nginx/Ingress -> Service/DNS -> Pod App -> DB/IAM/Downstream`) to pinpoint which layer introduces the fault.
- **Minimise**: Remove inputs, headers, config, or steps one at a time until every remaining element is load-bearing for the failure.

## Phase 3: Ranked Falsifiable Hypotheses & Targeted Probes

- Generate **3–5 ranked hypotheses** before testing any single one. Each hypothesis must make a falsifiable prediction:
  - `If <X> is the cause, then checking/changing <Y> will show <Z>.`
- Present the ranked list briefly to the user (recent deploys or infra context often re-ranks immediately), then verify **one variable at a time**.
- Prefer debugger/read-only inspection over log spam. Tag every temporary debug log with a unique prefix (`[DEBUG-<4hex>]`) so cleanup is a single `grep`.

## Phase 4: Fix, Verify & Lock Down

- Apply the minimal fix (confirming first for any live infra/ops change) and re-run the Phase 1 probe against the original un-minimised scenario.
- **Cleanup checklist (required before declaring done)**:
  - [ ] Original Phase 1 probe confirms symptom is resolved
  - [ ] Zero `[DEBUG-...]` tags remain (`grep` verified) and throwaway scripts removed
  - [ ] Regression test added at a real public seam (if code bug); if no testable seam exists or the issue is infra/config, explicitly note the missing seam or recommended check/alert/CI guardrail
  - [ ] If the fix changes a user-visible capability contract, escalate to `/go-new` so `.go/specs/` stays accurate

## Phase 5: Multi-Round Handoff & Runbook Archiving (`.go/runbooks/`)

### Mid-Debug Handoff (Zero Feature-Workflow Ceremony)
If a hard investigation spans multiple rounds or hits high context usage, write a concise sanitized scratchpad to `.go/runbooks/wip-<slug>.md` (do **not** create `.go/active/` feature scaffolding unless escalating to a capability change):
- `Updated: YYYY-MM-DD HH:MM (verify live cluster/git/env state before acting)`
- Current repro probe command, isolated layer/hop, verified facts, `Dead Ends`, and remaining ranked hypotheses.
- Delete `wip-<slug>.md` once the issue is resolved.

### Selective Case Archiving (Avoid Runbook Bloat)
Skip archiving for trivial one-step fixes. When resolution required **multi-round debugging, cross-layer tracing, or exposed a non-obvious infra/code gotcha**, ask the user whether to archive a sanitized case card (**≤ 35 lines**) at `.go/runbooks/YYYY-MM-DD-<slug>.md` and add 1 line to `.go/runbooks/INDEX.md`:

```markdown
<!-- .go/runbooks/INDEX.md entry -->
- `2026-12-30-nginx-502-keepalive` [nginx,k8s] — intermittent 502 on POST -> upstream keepalive timeout shorter than Nginx
```

```markdown
# Runbook: <Short Title>

- **Date**: `<YYYY-MM-DD>` | **Tags**: `[k8s, nginx, iam, db, backend, browser-trigger]`

## Symptom & Signature
Exact error code, HTTP status, k8s event, or log signature (redacted).

## Diagnostic Commands
1–3 sanitized commands that confirmed the layer and root cause.

## Root Cause
2–3 lines stating the confirmed hypothesis.

## Dead Ends
- `<ruled-out lead> — why it wasn't the cause`

## Fix & Prevention
Exact code/config fix + regression test, CI/lint guardrail, alert, or missing seam noted.
```
