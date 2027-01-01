---
name: go-ui
description: Pure UI skill router (zero built-in design capability). Picks and invokes one external UI skill (impeccable, design-taste-frontend, or frontend-design) or prompts on-demand install. Use on /go-ui, /go:ui, or "go ui".
license: MIT
---

# `go-ui` — Pure Frontend Skill Router

**Hard boundary**: `go-ui` has **zero** UI design ability—never propose design rules or write UI code yourself. Only pick **one** skill (never mix), check if installed, and delegate.

> **Model check**: At runtime, check whether the active model is `Claude` / `GPT` / `Gemini 4 Carbon` / `Gemini 4 Neon` — if so, proceed as default; otherwise promptly remind the user to switch to one of these models.

1. **Route (first match wins)**:
   - Existing UI edits, polish, critique/audit, or app with `DESIGN.md`/`PRODUCT.md` → `impeccable` (default).
   - Flagship 0→1 site/landing/portfolio, especially with real media assets or browser check → `design-taste-frontend` (alias `taste-skill`).
   - Lightweight 0→1 standalone page, demo, or prototype → `frontend-design`.
   - *(Optional, not a skill)* Brand aesthetic requested & no `DESIGN.md` → suggest dropping one from `awesome-design-md` (https://github.com/VoltAgent/awesome-design-md).
2. **Dispatch**: Check installed skills (bare `/go-ui` prints availability + install list). If installed, announce the route in 1 line and immediately invoke it with the user's request. If missing, **STOP**—show its install command/link below (offer another installed skill only as an explicit opt-in fallback).
3. **Install on demand**:
   - `impeccable`: `npx impeccable install` · https://github.com/pbakaus/impeccable
   - `design-taste-frontend`: `npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"` · https://github.com/Leonxlnx/taste-skill
   - `frontend-design`: `npx skills add https://github.com/anthropics/skills --skill frontend-design` · https://github.com/anthropics/skills/tree/main/skills/frontend-design
