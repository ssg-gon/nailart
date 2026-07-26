# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Harness — how to work in this repo

This project runs on a documented agent harness under [docs/harness/](docs/harness/README.md).
These files are **linked, not auto-imported**, so load only what a task needs (keeps context small).

- **[docs/harness/README.md](docs/harness/README.md)** — index + the working loop.
- **[conventions.md](docs/harness/conventions.md)** — the one right way (stack, structure, components, design, git). Source of truth.
- **[planning-workflow.md](docs/harness/planning-workflow.md)** — plan before non-trivial code.
- **[validation-workflow.md](docs/harness/validation-workflow.md)** — the gates; a change isn't done until they pass.
- **[session-handoff.md](docs/harness/session-handoff.md)** — persist state across sessions.
- **templates/** — [execution-plan](docs/harness/templates/execution-plan.md), [feature](docs/harness/templates/feature.md), [session-handoff](docs/harness/templates/session-handoff.md).

Non-negotiables: plan non-trivial work first · never skip validation · commit only when asked and **without** a `Co-Authored-By: Claude` trailer · update the harness when a convention changes.

## Next.js 16 — read the local docs first

This repo uses **Next.js 16.2** and **React 19.2**, which have breaking changes from older versions you may know. Before writing framework code (routing, data fetching, `params`/`searchParams`, caching, config), read the relevant guide under `node_modules/next/dist/docs/` (`01-app`, `02-pages`, `03-architecture`) and honor any deprecation notices. Do not rely on training-data assumptions about Next.js APIs.

## Package manager: Bun

Dependencies are locked with `bun.lock` — use **bun**, not npm/yarn/pnpm. `sharp` and `unrs-resolver` are in `ignoreScripts`/`trustedDependencies`, so install their native builds explicitly if needed.

## Commands

```bash
bun install      # install deps
bun run dev      # dev server at http://localhost:3000
bun run build    # production build
bun run start    # serve the production build
bun run lint     # eslint (flat config, eslint-config-next core-web-vitals + typescript)
```

There is no test runner configured yet.

## Architecture

- **App Router** only — all routes live in `app/`. `app/layout.tsx` is the root layout (loads Geist fonts via `next/font/google`, sets `<html>`/`<body>` shell); `app/page.tsx` is the home route. Add routes as `app/<segment>/page.tsx`.
- **Shader background** — `components/main/shader-background.tsx` (`'use client'`) is the shared full-bleed WebGL2 shader + readability overlay, used by the landing hero and the auth page so they stay visually identical. It also self-imports the fonts (**Indie Flower** for Latin, **Noto Sans KR** for Korean) via `<style jsx global>`, separate from the `next/font` Geist setup in the layout. Style sourced from [21st.dev](https://21st.dev/). (The `/dashboard` page does **not** use this — it has its own `#181818` checkered-tile look.)
- **Landing hero** — `app/page.tsx` (`'use client'`) renders `AetherHero` (`components/main/hero.tsx`), which wraps `ShaderBackground` with the marketing copy, `NailArtLogo` brand (`components/main/logo.tsx`), and a pure-SVG thumbnail mockup. The primary CTA is auth-aware via `useAuth()`: signed-out → "무료로 시작하기" → `/auth`; signed-in → "대시보드로 이동" → `/dashboard`.
- **Auth (Supabase, Google-only)** — Supabase Auth via `@supabase/ssr`. Clients: `lib/supabase/client.ts` (browser), `lib/supabase/server.ts` (server, async because `cookies()` is async in Next 16). Session cookies are refreshed by the root **`proxy.ts`** (Next 16 renamed `middleware` → `proxy`) using `lib/supabase/proxy.ts`. `app/auth/page.tsx` (3:2 split layout) calls client `signInWithOAuth({ provider: 'google', options: { redirectTo: origin + '/auth/callback' } })` and redirects already-signed-in users to `/dashboard`; the OAuth code is exchanged in `app/auth/callback/route.ts` (default `next` = `/dashboard`). `app/dashboard/page.tsx` is the post-login page — a server component that gates on `supabase.auth.getUser()` and redirects to `/auth` when signed out, rendering the client `DashboardShell`. Global login state is exposed by `components/auth/auth-context.tsx` (`<AuthProvider>` in `app/layout.tsx`, `useAuth()` hook). Env in `.env.local`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (publishable key). Google provider ID/secret are configured in the **Supabase dashboard** (not app env); Google redirect URI is `https://<ref>.supabase.co/auth/v1/callback`.
- **Database (Supabase)** — `public.users` mirrors `auth.users` (RLS: users read/update only their own row). A `SECURITY DEFINER` trigger `on_auth_user_created` → `handle_new_user()` auto-inserts a profile row on signup; `users_set_updated_at` maintains `updated_at`. `public.thumbnails` (`user_id`, `prompt`, `storage_path`, timestamps) stores generated thumbnails with full owner-scoped RLS. Generated `Database` types live in `lib/database.types.ts` (regenerate with `generate_typescript_types` after schema changes). Schema changes go through the Supabase MCP (`apply_migration`); run `get_advisors` after DDL.
- **Storage (Supabase)** — private bucket **`thumbnails`** (10 MB limit, `image/png|jpeg|webp`) holds the rendered raster (`<id>.<fmt>`) + a `.thumb.png` preview, namespaced per user as `<auth.uid()>/<filename>`. The SVG source and metadata stay in the server-side job dir (not uploaded — the bucket serves images only). `storage.objects` policies restrict each user to their own folder. Being private, display uses signed URLs (`createSignedUrl`) from the server client.
- **Image generation (integrated)** — `app/api/generate/route.ts` (Node runtime) runs the whole pipeline in `lib/imagegen/`, choosing a **provider** per request (user-selectable in the dashboard `PromptBox`): **Claude** (`claude` CLI writes an `out.svg`, harness validates with retry, **sharp** rasterizes to PNG/WebP) or **Antigravity** (`agy` CLI writes an `out.png` directly — sharp render skipped). Both live behind `lib/imagegen/providers/*` (`ImageProvider`). Each request is a job directory (`.jobs/job-<id>/`); the final raster + thumbnail upload to the Supabase `thumbnails` bucket and a `public.thumbnails` row (with `elapsed_ms`) is inserted using the **request's user-scoped client** (RLS — no service-role key). Needs the chosen CLI installed/authed on the host and a writable `JOBS_DIR`. Full design: [docs/architecture/thumbnail-generation.md](docs/architecture/thumbnail-generation.md). (Ported from an earlier Python/CairoSVG service, removed.)
- **Tailwind CSS v4** — configured entirely in `app/globals.css` via `@import "tailwindcss"` and the `@theme inline` block. There is **no `tailwind.config`**; PostCSS wiring is in `postcss.config.mjs`. Design tokens (`--background`, `--foreground`, fonts) are CSS variables mapped to Tailwind color/font utilities; dark mode uses `prefers-color-scheme`.
- **Path alias**: `@/*` maps to the repo root (see `tsconfig.json`).
- TypeScript is `strict`; `next.config.ts` is currently empty.
