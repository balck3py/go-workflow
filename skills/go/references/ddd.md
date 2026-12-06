# Conditional Backend DDD Guide

**Activation gate**: Read and apply this guide **ONLY** when designing or modifying backend services / domain layers (e.g., `Api -> Application -> Domain` architectures). **NEVER** load or apply it to frontend/UI work, CLI scripts, build configs, or trivial infra tweaks.

## 1. Ubiquitous Language
- Reuse the project's established domain terms consistently across classes, methods, events, and docs.
- Record any ambiguous or newly agreed domain term in `.go/MEMORY.md` under `## Project Aliases & Terms` (never create a separate glossary file).

## 2. Layer Boundaries (`Api -> Application -> Domain`)
- **Api / Transport**: HTTP/gRPC/message serialization, auth, and input validation only. Map to/from DTOs; never leak Domain entities directly across transport boundaries.
- **Application**: Orchestrates use cases, transactions, and external ports/repositories. Keep business invariants out of Application handlers.
- **Domain**: Owns core business rules, value objects, entities, aggregates, and domain events. Keep Domain free of framework, ORM, and transport dependencies.

## 3. Aggregate & Seam Discipline
- Enforce invariants inside the owning aggregate root; modify state through explicit intention-revealing methods, not public property bags.
- Keep aggregates small: reference other aggregates by ID rather than deep object graphs.
- Design clean ports/interfaces (seams) at the Application/Infrastructure boundary so Domain and Application behavior can be verified cleanly without mocking internal Domain mechanics.
