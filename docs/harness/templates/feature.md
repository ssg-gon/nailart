<!--
COPY to docs/features/<slug>.md and fill every section. Delete these comments.
A feature spec describes WHAT and WHY; the execution plan describes HOW.
Write this before planning a new user-facing capability.
-->

# Feature: <name>

- **Status**: draft | approved | building | shipped
- **Owner agent/session**: <…>
- **Plan**: <link to docs/plans/… once it exists>

## Problem
<Who has what need, in one short paragraph. No solution yet.>

## Outcome
<What the user can do once this ships. The success story, in their words.>

## User flow
1. <entry point — where they start (route, CTA)>
2. <step>
3. <result / where they land>

## Routes & surfaces
- **Pages**: `app/<segment>/page.tsx` — <purpose, server or client>
- **APIs**: `app/<segment>/route.ts` — <purpose>
- **Shared UI**: <components/main/… to add or reuse (reuse ShaderBackground / glass / gradient)>

## Data & state
- <session/auth needs (server `auth()`?), external services, env vars by name>

## Design notes
- Reuse the design system in [conventions.md](../conventions.md) §4 (shader bg, glass, brand
  gradient, Indie Flower + Noto Sans KR, SVG-only marks). Note any intentional deviation.

## Acceptance criteria
- [ ] <observable behavior 1>
- [ ] <observable behavior 2>
- [ ] Signed-out / error / empty states handled
- [ ] Passes [validation-workflow.md](../validation-workflow.md)

## Out of scope
- <explicitly deferred>

## Open questions
- <blocking unknowns for the user, or "none">
