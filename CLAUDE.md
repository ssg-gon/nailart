# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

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
- **Shader background** — `components/main/shader-background.tsx` (`'use client'`) is the shared full-bleed WebGL2 shader + readability overlay, used by both the landing hero and the auth/create pages so they stay visually identical. It also self-imports the fonts (**Indie Flower** for Latin, **Noto Sans KR** for Korean) via `<style jsx global>`, separate from the `next/font` Geist setup in the layout. Style sourced from [21st.dev](https://21st.dev/).
- **Landing hero** — `app/page.tsx` renders `AetherHero` (`components/main/hero.tsx`), which wraps `ShaderBackground` with the marketing copy, `NailArtLogo` brand (`components/main/logo.tsx`), and a pure-SVG thumbnail mockup. The "무료로 시작하기" CTA links to `/auth`.
- **Auth (Google-only)** — Auth.js / next-auth v5 (`auth.ts` at repo root exports `handlers`/`auth`/`signIn`/`signOut`; route handler at `app/api/auth/[...nextauth]/route.ts`). `app/auth/page.tsx` calls client `signIn('google', { callbackUrl: '/create' })`; `app/create/page.tsx` is a server component that gates on `await auth()` and redirects to `/auth` when signed out. Requires env in `.env.local`: `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_SECRET` (generate the last with `openssl rand -base64 33`). Google console redirect URI: `http://localhost:3000/api/auth/callback/google`.
- **Tailwind CSS v4** — configured entirely in `app/globals.css` via `@import "tailwindcss"` and the `@theme inline` block. There is **no `tailwind.config`**; PostCSS wiring is in `postcss.config.mjs`. Design tokens (`--background`, `--foreground`, fonts) are CSS variables mapped to Tailwind color/font utilities; dark mode uses `prefers-color-scheme`.
- **Path alias**: `@/*` maps to the repo root (see `tsconfig.json`).
- TypeScript is `strict`; `next.config.ts` is currently empty.
