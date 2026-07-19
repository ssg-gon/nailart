# Session Handoff Workflow

State must survive a context reset or a new session. This workflow makes every session
resumable by the next agent with minimal re-derivation.

## Where state lives

| Store | Holds | Lifetime |
|---|---|---|
| **Memory** (`.claude/.../memory/`) | Durable facts & preferences (e.g. "no Co-Authored-By trailer"). | Permanent, cross-session. |
| **Handoff docs** (`docs/handoffs/<date>-<slug>.md`) | The state of one in-flight task: what's done, what's next, gotchas. | Until the task closes. |
| **Execution plans** (`docs/plans/…`) | The intended steps for a task. | Until the task closes. |
| **Git** | The actual code + history. | Permanent. |

Rule of thumb: **preferences → memory; task progress → handoff; intended steps → plan; code → git.**

## Start of session

1. Read `CLAUDE.md` and any recalled memories (they reflect what was true when written —
   verify a named file/flag still exists before relying on it).
2. Check `docs/handoffs/` for the newest unresolved handoff; if resuming, adopt its "Next steps".
3. `git status` / `git log --oneline -5` to see the real working state.
4. Confirm the branch: if on `main`, branch before editing.

## During the session

- Keep the active execution plan updated as reality shifts (see [planning-workflow.md](planning-workflow.md)).
- Save a **new durable fact** to memory the moment it's learned — don't defer to session end.

## End of session (or when context runs low)

1. Bring the change to a **validated, coherent stopping point** ([validation-workflow.md](validation-workflow.md)) —
   ideally green gates; if not, say exactly what's red.
2. Write a handoff from **[templates/session-handoff.md](templates/session-handoff.md)** into
   `docs/handoffs/<YYYY-MM-DD>-<slug>.md`.
3. Update memory with any new durable preference/decision.
4. Commit **only if asked**; otherwise leave a clean, described working tree and note it in the handoff.
5. Give the user a 3–5 line summary: what changed, validation status, what's next, any blockers.

## What a good handoff guarantees

A fresh agent, reading only the handoff + `CLAUDE.md`, can continue **without re-reading the
whole conversation**: it knows the goal, the current state, the exact next action, the files in
play, and the traps already discovered.
