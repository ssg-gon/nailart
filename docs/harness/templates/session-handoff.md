<!--
COPY to docs/handoffs/<YYYY-MM-DD>-<slug>.md at a session boundary or when context runs low.
Delete these comments. Goal: a fresh agent resumes from THIS doc + CLAUDE.md alone.
-->

# Handoff: <task title>

- **Date**: <YYYY-MM-DD>
- **Session**: <model/id>
- **Branch**: `<branch>` · **Plan**: <link or "none">
- **Status**: in progress | blocked | ready-for-review | done

## Goal (unchanged from plan)
<One sentence.>

## Current state
<What is true right now. What works, what's stubbed, what's half-done.>

## Validation status
- Gate 1 types: <pass/fail> · Gate 2 lint: <…> · Gate 3 build: <…> · Gate 4 runtime: <observed>
- Working tree: <clean / uncommitted changes described / committed at `<sha>`>

## Next steps (ordered, do first → last)
1. [ ] <the very next action, concrete>
2. [ ] <…>

## Files in play
- `<path>` — <what's changed / why it matters>
- `<path>` — <…>

## Gotchas & decisions
- <trap already hit, non-obvious constraint, or decision made and why — so it isn't relitigated>

## Blockers / needs from user
- <e.g. real Google OAuth credentials in .env.local, a product decision — or "none">

## Pointers
- Memory updated: <yes/no — what>
- Related handoffs/plans: <links>
