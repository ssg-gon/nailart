<!--
COPY to docs/plans/<YYYY-MM-DD>-<slug>.md and fill every section.
Delete these comments. One plan = one branch = one logical change.
Status markers: [ ] todo · [~] in progress · [x] done · [!] blocked
-->

# Plan: <title>

- **Date**: <YYYY-MM-DD>
- **Branch**: `feat/<slug>`
- **Author agent**: <model/session>
- **Related**: <feature spec / handoff / issue links, or "none">

## Goal
<One sentence. What outcome does this produce?>

## Done-signal
<The concrete, observable proof of success — the command output, status code, redirect,
rendered text, or behavior that must be true. This is what Gate 4 checks.>

## Scope
- **In**: <what this change covers>
- **Out**: <explicitly excluded, to prevent scope creep>
- **Files to touch**: `<path>`, `<path>` (anything else is out of scope)

## Assumptions & decisions
- <default chosen where the request was ambiguous, and why>

## Steps
1. [ ] <atomic change> — **verify**: <how you confirm this step alone works>
2. [ ] <atomic change> — **verify**: <…>
3. [ ] <…>

## Validation gate
Run [validation-workflow.md](../validation-workflow.md): `tsc --noEmit` → `lint` → `build`
→ runtime probe. Record observed output for the done-signal below.

- Gate 1 (types): <result>
- Gate 2 (lint): <result>
- Gate 3 (build): <result + route-mode check>
- Gate 4 (runtime): <observed output>

## Risks / rollback
- <what could break; how to revert (usually: reset the branch)>

## Follow-ups
- <deferred work, TODOs left in code, or "none">
