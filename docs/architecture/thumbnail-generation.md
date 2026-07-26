# Thumbnail Generation Architecture

AI thumbnail generation, **integrated into the Next.js app** (TypeScript). Claude
produces an **SVG** (the intermediate representation); the server rasterizes it to
PNG/WebP with **sharp** and stores it in Supabase. Ported from an earlier standalone
Python/FastAPI + CairoSVG service (removed; see git `92ccbd2`).

## Why integrated (vs a separate service)

- **`sharp` is already a dependency** → SVG→PNG/WebP with no system Cairo libs.
- **`@supabase/supabase-js` already used** → uploads/DB with the request's
  **user-scoped** client, so RLS enforces ownership — **no service-role key**.
- One language, one deploy, and no proxy hop: `/api/generate` runs the whole pipeline.

## Flow

```
PromptBox (client)
      │  POST /api/generate  { prompt, width?, height?, format?, style?, background? }
      ▼
app/api/generate/route.ts        (Node runtime)
      │  await supabase.auth.getUser()   → 401 if signed out
      ▼
lib/imagegen/pipeline.ts  generateThumbnail(client, userId, req)
      │
      ├─ JobStore.new()  →  .jobs/job-<id>/
      │     input.json
      │
      ├─ SvgCache (SHA256 of prompt+params) ── hit ─────────────┐
      │     miss                                                 │
      ├─ SvgHarness ─ template (Output Contract) → prompt.md     │
      │     └─ ClaudeCliGenerator: `claude -p` in job dir        │
      │           writes out.svg (Write tool, no stdout parsing) │
      │     └─ extract + validate → retry (≤ SVG_MAX_ATTEMPTS)   │
      │                                                          │
      ├─ out.svg  ◄──────────────────────────────────────────────┘
      ├─ sharp → render.<fmt>  +  thumb.png
      ├─ metadata.json (style, background, palette)
      └─ SupabaseStorage.store()
            upload svg + raster + thumb → bucket `thumbnails/<userId>/<id>.*`
            insert public.thumbnails row
            return signed URLs
      ▼
{ job_id, status, svg_url, png_url, thumb_url, elapsed_ms }
```

## Module map (`lib/imagegen/`)

| File | Responsibility |
|---|---|
| `pipeline.ts` | Orchestrates one job end-to-end. |
| `jobs.ts` | `JobDirectory` / `JobStore` — the per-generation folder. |
| `harness.ts` | Output Contract + validation + **retry** around the generator. |
| `prompt.ts` | Inlined prompt template + `{{var}}` renderer. |
| `generator.ts` | `VectorGenerator` interface + `ClaudeCliGenerator` (child_process, file output). |
| `validator.ts` | `extractSvg` + `validateSvg` (rejects script/foreignObject/iframe/event handlers/external URLs; requires `viewBox`). |
| `renderer.ts` | `renderRaster` — **sharp** SVG→PNG/WebP (swap for `@resvg/resvg-js` later). |
| `cache.ts` | `SvgCache` — SHA256(prompt+params) → svg on disk. |
| `storage.ts` | `SupabaseStorage` — bucket upload + `thumbnails` row + signed URLs. |
| `config.ts` | Env-driven settings. |
| `types.ts` | `GenerateRequest` / `GenerateResult`. |

## Job directory

Each generation is a replayable unit — zip one folder to reproduce input, prompt,
SVG, rasters and log:

```
.jobs/job-<id>/
    input.json      the request
    prompt.md       exact prompt handed to Claude
    out.svg         Claude's output file (the IR)
    render.<fmt>    sharp raster
    thumb.png       256px preview
    metadata.json   style / background / palette
    log.txt         worker log
```

## Design principles

1. **Claude generates SVG only.** All post-processing (raster, thumb, metadata,
   upload) is the worker's job.
2. **File-based interface** — Claude writes `out.svg`; the worker never parses stdout.
3. **SVG is the standard IR** — one source, many outputs (PNG/WebP/…).
4. **LLM and renderer are swappable** behind `VectorGenerator` / `renderRaster`
   (Claude → Gemini/OpenAI, sharp → resvg) without touching the API.
5. **Every run is a job directory** — inspectable and replayable in isolation.

## Config (env, all optional)

`CLAUDE_CLI_BIN` (`claude`), `CLAUDE_MODEL`, `CLAUDE_EXTRA_ARGS`
(`--permission-mode acceptEdits --allowedTools Write`), `CLAUDE_TIMEOUT_MS`,
`SVG_MAX_ATTEMPTS` (3), `THUMB_SIZE` (256), `THUMBNAILS_BUCKET` (`thumbnails`),
`SIGNED_URL_TTL` (3600), `JOBS_DIR` (`.jobs`), `CACHE_DIR` (`.cache/svg`).

## Requirements & deployment

- The **`claude` CLI** must be installed and authenticated on the host (the Node
  process spawns it). `sharp` is bundled (`serverExternalPackages: ["sharp"]`).
- **Writable filesystem** for the job dir (`.jobs`) — Claude writes `out.svg` there.
  Fine on a **Node server / container**. On read-only serverless FS, point
  `JOBS_DIR`/`CACHE_DIR` at `/tmp`.
- Generation takes tens of seconds → `runtime = "nodejs"`, `maxDuration = 300`.
  For scale, extract the pipeline into a queue + worker (interfaces already isolate it).
```
