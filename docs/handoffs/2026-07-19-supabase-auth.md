# Handoff: landing + Supabase Google auth

- **Date**: 2026-07-19
- **Session**: Claude (Opus 4.8)
- **Branch**: `feat/landing-hero` · **Plan**: none (built iteratively)
- **Status**: done — verified end-to-end; ready for review/merge

## Goal
Ship the Nail Art landing page and a working Google login backed by Supabase, with
global auth state and a `users` table that auto-populates on signup.

## Current state
All three requested capabilities work and are committed. Verified end-to-end: a real
browser Google login created the matching `public.users` row via trigger.

**Shipped**
- **Landing** ([app/page.tsx](../../app/page.tsx)) — `AetherHero` over a shared WebGL
  `ShaderBackground` ([components/main/shader-background.tsx](../../components/main/shader-background.tsx)),
  `NailArtLogo` ([components/main/logo.tsx](../../components/main/logo.tsx)), and a pure-SVG
  thumbnail mockup. Fonts: Indie Flower (Latin) + Noto Sans KR (Korean). No icon libraries.
- **Auth (Supabase, Google-only)** — `signInWithOAuth('google')` on
  [app/auth/page.tsx](../../app/auth/page.tsx) → callback
  [app/auth/callback/route.ts](../../app/auth/callback/route.ts) → `/create`. Session refresh in
  root [proxy.ts](../../proxy.ts) (Next 16 renamed `middleware`→`proxy`). Clients in
  [lib/supabase/](../../lib/supabase/), typed with [lib/database.types.ts](../../lib/database.types.ts).
- **Global auth state** — [components/auth/auth-context.tsx](../../components/auth/auth-context.tsx)
  (`<AuthProvider>` in [app/layout.tsx](../../app/layout.tsx), `useAuth()` hook).
- **DB** — `public.users` mirrors `auth.users` (RLS: own-row read/update). Trigger
  `on_auth_user_created` → `handle_new_user()` copies email/full_name/avatar_url on signup;
  `users_set_updated_at` maintains `updated_at`. SECURITY DEFINER functions hardened; 0 security advisors.

## Validation status
- Gate 1 tsc: pass · Gate 2 lint: pass (1 pre-existing warning: `shader-background.tsx`
  useEffect missing `createProgram` dep) · Gate 3 build: pass (`/auth/callback`, `/create`
  dynamic; Proxy active) · Gate 4 runtime: `/create` unauth → 307 `/auth`; Google authorize →
  302 accounts.google.com; **real login created `public.users` row (confirmed via MCP)**.
- Working tree: clean. Commits: `21669ac`, `1c03ba1`, `faa5ff9` (this session) on `838d27e`.

## Next steps (ordered)
1. [ ] Build the AI thumbnail generation feature on `/create` (currently a placeholder card).
   Write a feature spec from `docs/harness/templates/feature.md` first.
2. [ ] Consider a `thumbnails` table (owner = `auth.uid()`, RLS) for generated results.
3. [ ] Merge `feat/landing-hero` → `main` (or rename the branch — it now covers more than the hero).

## Files in play
- `proxy.ts`, `lib/supabase/*`, `lib/database.types.ts` — Supabase wiring.
- `app/auth/*`, `app/create/*`, `components/auth/*` — auth UI + gating.
- `.mcp.json` — project-scoped Supabase MCP (committed).

## Gotchas & decisions
- **Next 16 breaking change**: `middleware.ts` → `proxy.ts` (function `proxy`). Confirmed in
  `node_modules/next/dist/docs/.../proxy.md`. Do not create `middleware.ts`.
- **next-auth was removed** in favor of Supabase Auth — do not reintroduce it (two session
  systems). `auth.ts` and `app/api/auth/[...nextauth]` were deleted.
- Env uses the **publishable key** (`sb_publishable_…`) as `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  (avoided a long JWT transcription error).
- **Google provider is configured in the Supabase dashboard** (not app env) and is already
  enabled — verified via the authorize endpoint. Google client id/secret live in the dashboard;
  the app only holds the Supabase URL + publishable key.
- Commits omit the `Co-Authored-By: Claude` trailer (user preference).

## Blockers / needs from user
- None. (Secrets stay in `.env.local`, which is gitignored — not committed.)

## Pointers
- Memory: `no-claude-coauthor-trailer`, `hero-style-source`.
- Architecture of record: [CLAUDE.md](../../CLAUDE.md); conventions: [docs/harness/conventions.md](../harness/conventions.md).
