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
- **Tailwind CSS v4** — configured entirely in `app/globals.css` via `@import "tailwindcss"` and the `@theme inline` block. There is **no `tailwind.config`**; PostCSS wiring is in `postcss.config.mjs`. Design tokens (`--background`, `--foreground`, fonts) are CSS variables mapped to Tailwind color/font utilities; dark mode uses `prefers-color-scheme`.
- **Path alias**: `@/*` maps to the repo root (see `tsconfig.json`).
- TypeScript is `strict`; `next.config.ts` is currently empty.

The `app/page.tsx` content is still the create-next-app starter — expect to replace it.
