# Repository Conventions

The single source of truth for *how* code is written here. When a request and a
convention conflict, follow the convention or flag the conflict — do not silently diverge.

## 1. Stack constraints (non-negotiable)

- **Next.js 16 / React 19, App Router only.** Before writing framework code (routing,
  `params`/`searchParams`, caching, `route.ts`, config), read the matching guide under
  `node_modules/next/dist/docs/`. Do not trust training-data assumptions — this version
  has breaking changes. `params`/`searchParams` are async (Promises) in this version.
- **Bun is the package manager.** Use `bun add` / `bun install` / `bun run`. Never
  introduce `package-lock.json`, `yarn.lock`, or `pnpm-lock.yaml`. `bun.lock` is authoritative.
- **TypeScript is `strict` and `noEmit`.** No `any` escape hatches without a written reason.
  Type errors are build failures.
- **Tailwind CSS v4, no config file.** Theme tokens live in `app/globals.css`
  (`@import "tailwindcss"` + `@theme inline`). There is intentionally **no `tailwind.config.*`**.

## 2. Where things go

```
app/                      route segments (App Router)
  <segment>/page.tsx      a route
  api/**/route.ts         route handlers
  layout.tsx              root shell + next/font (Geist)
  globals.css             Tailwind v4 theme tokens
components/main/          shared UI (hero, shader-background, logo, ...)
auth.ts                   Auth.js config (repo root)
docs/harness/             this harness
```

- New shared UI → `components/main/` (or a new `components/<domain>/` folder for a new domain).
- New route → `app/<segment>/page.tsx`. New API → `app/<segment>/route.ts`.
- Import with the `@/*` alias (maps to repo root), not long relative paths.

## 3. Component conventions

- **Server by default; `'use client'` only when needed** (state, effects, browser APIs,
  event handlers, the browser Supabase client). Auth gating and data reads belong in **server**
  components via `await auth()`.
- **Reuse `ShaderBackground`** (`components/main/shader-background.tsx`) for any full-screen
  branded page. Do not re-implement the WebGL shader or re-declare the shader source string.
- **No icon libraries. SVG only.** Every glyph/mark is hand-written `<svg>` (see `logo.tsx`,
  the Google mark in `app/auth/page.tsx`, the thumbnail mockup in `app/page.tsx`). Reuse a
  shape via `<defs>` + `<use>`; give gradient/`id`s a unique prefix to avoid collisions.
- **Styling**: inline `style` objects for one-offs; `<style jsx>` (scoped) for pseudo-states
  (`:hover`, `:focus`, `::placeholder`) inside client components. `<style jsx global>` is only
  for the font `@import` and lives in `ShaderBackground`. `<style jsx>` does **not** work in
  server components — keep styled-jsx in client components.
- **Passing ReactNode into a client component from a server component** is fine for static
  SVG/markup (it's serializable) — used for `brand`/`visual` slots on the hero.

## 4. Design system

Keep new surfaces visually identical to the landing page.

- **Brand gradient**: `linear-gradient(... #F97316 → #DB2777 → #7C3AED)` (orange → pink → violet).
  Used for the logo mark, thumbnail accents, checkbox `accent-color: #db2777`.
- **Glass surfaces**: `background: rgba(255,255,255,0.10)`, border via
  `inset 0 0 0 1px rgba(255,255,255,0.22)`, `backdrop-filter: blur(16px) saturate(120%)`,
  `border-radius: 12–20px`.
- **Readability overlay** over the shader: a top-to-bottom black gradient (`overlayGradient` prop).
- **Text color** on shader pages is `#ffffff`; secondary text uses `opacity`.
- **Fonts**: `'Indie Flower'` (Latin) → `'Noto Sans KR'` (Korean) → system fallback, in that order.
  Latin/numerals render handwritten; Korean falls back to Noto Sans KR. Loaded once in
  `ShaderBackground`. Indie Flower ships weight 400 only (700 is faux-bold).

## 5. Naming

- Components: `PascalCase` files export a `PascalCase` component (`shader-background.tsx` → `ShaderBackground`).
- CSS classes in `<style jsx>`: `na-` prefix, BEM-ish (`na-btn`, `na-btn--google`).
- Env vars: Auth.js convention (`AUTH_*`).

## 6. Auth & data (Supabase)

- **Supabase Auth** via `@supabase/ssr`, Google-only. Never re-introduce next-auth.
- Get a client from `lib/supabase/`: `client.ts` in Client Components, `server.ts`
  (await it — `cookies()` is async in Next 16) in Server Components / Route Handlers / actions.
- Session refresh runs in the root **`proxy.ts`** (Next 16's `middleware`). Keep `getUser()`
  the first await in the proxy helper.
- Client sign-in: `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: origin + '/auth/callback' } })`.
- Protect a page server-side: `const { data: { user } } = await supabase.auth.getUser(); if (!user) redirect('/auth')`.
- Global login state: `useAuth()` from `components/auth/auth-context.tsx`; provider is in `app/layout.tsx`.
- **DB changes go through the Supabase MCP** (`apply_migration` for DDL, `execute_sql` for queries).
  Enable RLS on every new `public` table and add owner-scoped policies. Run `get_advisors`
  (security + performance) after DDL and clear the lints. `SECURITY DEFINER` functions:
  `set search_path = ''`, schema-qualify names, and `revoke execute` from `anon`/`authenticated`
  if they're trigger-only.

## 7. Secrets & env

- Secrets live in `.env.local` (gitignored via `.env*`). **Never commit secrets** or paste
  them into tracked files/docs. Reference variable *names* only.
- Required: `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_SECRET` (`openssl rand -base64 33`).

## 8. Git conventions

- **Commit only when the user asks.** If on `main` (the default branch), create a
  `feat/…` / `fix/…` branch first.
- **Conventional commit** subject (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`); body as
  `-` bullets describing what changed and why.
- **Do NOT add a `Co-Authored-By: Claude` trailer.** (User preference — overrides default harness guidance.)
- Do not push unless asked.

## 9. Keeping conventions honest

When you introduce a new pattern (a folder, a shared component, an env var, a workflow),
update this file in the **same** change. An undocumented convention is a future inconsistency.
