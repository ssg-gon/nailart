# Validation Workflow

A change is **not done** until it passes these gates. Run them in order; stop at the first
failure, fix, and restart from the failed gate. Reproducible by design — same commands every time.

## Gates

### Gate 1 — Types
```bash
bunx tsc --noEmit
```
Must exit `0`. TypeScript is `strict`; treat every error as blocking.

### Gate 2 — Lint
```bash
bun run lint
```
`eslint-config-next` (core-web-vitals + typescript). Fix warnings you introduced; don't
mass-disable rules.

### Gate 3 — Build
```bash
bun run build
```
Must compile and finish page generation. Watch the route table: confirm new routes appear and
their **rendering mode** is what you intended (`○` static vs `ƒ` dynamic). A page that reads
`await auth()`/cookies is expected to be `ƒ`.

### Gate 4 — Runtime probe (for behavior changes)
Static checks don't prove behavior. Drive the actual flow.

Server / route example:
```bash
bun run start &                 # or: bun run dev
sleep 4
curl -s http://localhost:3000/api/auth/providers        # endpoint wired?
curl -s -o /dev/null -w "%{http_code} -> %{redirect_url}\n" http://localhost:3000/create   # gate works?
pkill -f "next start"           # clean up
```
Confirm the observed behavior matches the plan's done-signal (correct status, redirect,
rendered content). For richer UI flows, prefer the **/run** or **/verify** skill to launch and
exercise the app.

## Definition of Done

- [ ] Matches the execution plan's stated goal and done-signal.
- [ ] Gates 1–3 pass; Gate 4 run for any behavior change, with observed output noted.
- [ ] No new `TODO`/stub silently left unlisted (call them out in the summary).
- [ ] Conventions honored ([conventions.md](conventions.md)); new patterns documented.
- [ ] Secrets stay in `.env.local`; nothing sensitive committed.
- [ ] Harness/docs updated if a convention or architecture fact changed.

## Reporting

Report outcomes faithfully: paste the failing output when a gate fails; say plainly when a
gate was skipped and why. "Build passes, `/create` returns 307 → `/auth`" beats "done".

## When tests exist

There is no test runner yet. If one is added, insert it as **Gate 2.5** (`bun run test`) here
and in `package.json`, and update this doc in the same change.
