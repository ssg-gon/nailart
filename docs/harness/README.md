# Claude Code Harness

The operating system for agent work in this repo. Read this index, then load only
the workflow or template you need — files are **linked, not auto-imported**, to keep
per-session context small.

## Why this exists

Optimize every session for six properties:

| Property | How the harness delivers it |
|---|---|
| **Context persistence** | Session handoff docs + memory carry state across sessions. |
| **Deterministic execution** | Execution plans list ordered, verifiable steps with explicit gates. |
| **Architecture consistency** | Conventions codify the one right way; templates enforce it. |
| **Minimal context consumption** | Lean `CLAUDE.md`, on-demand docs, delegate wide searches to subagents. |
| **Reproducibility** | Validation workflow pins exact commands and a definition of done. |
| **Agent legibility** | Uniform structure, checklists, and status markers a future agent can parse. |

## Map

- **[conventions.md](conventions.md)** — repository conventions (stack rules, structure, component & design patterns, git, secrets).
- **[planning-workflow.md](planning-workflow.md)** — intake → survey → plan → approval → execute.
- **[validation-workflow.md](validation-workflow.md)** — the gates every change passes and the definition of done.
- **[session-handoff.md](session-handoff.md)** — how to open and close a session so state never evaporates.
- **templates/**
  - **[execution-plan.md](templates/execution-plan.md)** — one plan per task.
  - **[feature.md](templates/feature.md)** — one spec per feature.
  - **[session-handoff.md](templates/session-handoff.md)** — one handoff per session boundary.

## The loop (at a glance)

```
open session (session-handoff.md ▸ start)
   └─ plan (planning-workflow.md → templates/execution-plan.md)
        └─ execute step-by-step
             └─ validate (validation-workflow.md)   ← gate; do not skip
                  └─ close session (session-handoff.md ▸ end)
```

## Rules of engagement

1. **Plan before non-trivial code.** Anything beyond a one-file mechanical edit gets an execution plan first.
2. **Never skip validation.** A change is not "done" until the gates in [validation-workflow.md](validation-workflow.md) pass.
3. **Persist state at the boundary.** Before context runs low or a session ends, write a handoff.
4. **Conventions win over preference.** If unsure how to do something, [conventions.md](conventions.md) is the source of truth.
5. **This is the first deliverable.** Keep the harness current: when a convention changes, update the doc in the same change.
