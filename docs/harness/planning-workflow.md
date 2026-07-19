# Planning Workflow

Turn a request into a **deterministic, verifiable execution plan** before touching code.
Applies to anything beyond a single-file mechanical edit.

## Stages

### 1. Intake
Restate the goal in one sentence. Identify the deliverable and its acceptance signal
("done when …"). If the request is ambiguous in a way that changes *what you build*
(not just style), ask 1–3 sharp questions — otherwise pick the obvious default and note it.

### 2. Survey (cheaply)
Map the blast radius before planning edits.
- Prefer the **Explore** subagent for wide searches ("where is X used?", "how is Y done?") —
  it returns conclusions, not file dumps, protecting your context budget.
- Read in full **only** the files you will edit or whose exact contract you need.
- Confirm relevant [conventions.md](conventions.md) sections and any prior
  [handoff](session-handoff.md) that touches this area.

### 3. Draft the plan
Copy **[templates/execution-plan.md](templates/execution-plan.md)** into
`docs/plans/<YYYY-MM-DD>-<slug>.md`. Fill every section. A good plan is:
- **Ordered** — steps run top-to-bottom; later steps may depend on earlier, never the reverse.
- **Atomic** — each step is one coherent change with its own verification.
- **Bounded** — lists the exact files to touch; anything else is out of scope.
- **Gated** — ends with the [validation](validation-workflow.md) gate and the done-signal.

For a new user-facing capability, also fill **[templates/feature.md](templates/feature.md)**
first; the execution plan implements that spec.

### 4. Approval
Present the plan summary (goal, files, steps, risks). For anything hard to reverse or
outward-facing, get explicit approval before executing. In plan mode, use `ExitPlanMode`.

### 5. Execute
Work the steps in order. After each step, run its verification. If reality diverges from the
plan (a step is wrong, a new dependency appears), **stop and update the plan** rather than
improvising — the plan stays the source of truth.

## Determinism rules

- One plan = one branch = one logical change. Don't blend unrelated work.
- No hidden steps: if you did it, it's in the plan (or the plan is updated to say so).
- Pin versions/commands; never rely on "latest" resolving the same way twice.
- Surface silent limits (skipped cases, TODOs, stubs) explicitly in the plan and the summary.

## Context-economy rules

- Delegate breadth to subagents; keep depth (the decisions) in the main thread.
- Don't re-read a file the tools already confirmed you edited.
- Don't restate large file contents back to the user — link `path:line` instead.
- Load harness docs on demand; don't paste them wholesale into the conversation.

## Escalation

If the work is large enough to exceed one session, plan the **first slice** to a working,
validated state, then write a [handoff](session-handoff.md) describing the remaining slices.
