# Thumbnail Generation Architecture

AI thumbnail generation, **integrated into the Next.js app** (TypeScript). Two
interchangeable **providers** produce the image; the user picks one per request:

| Provider | CLI | Model output | Renderer |
|---|---|---|---|
| **Claude** | `claude` | **SVG** (`out.svg`) | rasterized to PNG/WebP with **sharp** |
| **Antigravity** | `agy` | **PNG** (`out.png`) directly | **skipped** (already raster) |

Both sit behind one `ImageProvider` interface, so the pipeline, storage, and API
don't change when you switch providers.

## Flow

```
PromptBox (client)  — 생성 엔진: [Claude · SVG] [Antigravity · PNG]
      │  POST /api/generate  { prompt, provider, width?, height?, format?, style?, background? }
      ▼
app/api/generate/route.ts        (Node runtime)
      │  await supabase.auth.getUser()   → 401 if signed out
      ▼
lib/imagegen/pipeline.ts  generateThumbnail(client, userId, req)
      │
      ├─ JobStore.new()  →  .jobs/job-<id>/ (input.json)
      │
      ├─ AssetCache (SHA256 of provider+prompt+params) ── hit ────────────┐
      │     miss                                                           │
      ├─ getProvider(req.provider)                                         │
      │     ├─ ClaudeProvider:  harness → prompt.md → `claude -p` writes   │
      │     │     out.svg → validate + retry → sharp render → PNG/WebP     │
      │     └─ AntigravityProvider: prompt.md → `agy -p` writes out.png    │
      │           → used as-is (renderer skipped)                          │
      │                                                                    │
      ├─ imageBytes ◄──────────────────────────────────────────────────────┘
      ├─ thumbnailFromRaster (sharp resize → thumb.png)
      ├─ metadata.json (provider, prompt, dims)
      └─ SupabaseStorage.store()
            upload raster + thumb → bucket `thumbnails/<userId>/<id>.*`
            insert public.thumbnails row → setElapsed(elapsed_ms)
      ▼
{ job_id, status, provider, png_url, thumb_url, elapsed_ms }
```

## Module map (`lib/imagegen/`)

| File | Responsibility |
|---|---|
| `pipeline.ts` | Orchestrates one job; provider-agnostic. |
| `providers/base.ts` | `ImageProvider` interface (returns raster `imageBytes`). |
| `providers/claude.ts` | Claude → SVG (harness) → sharp raster. |
| `providers/antigravity.ts` | `agy` → `out.png` directly (renderer skipped). |
| `providers/index.ts` | `getProvider(name)`. |
| `cli.ts` | Shared `runAgentCli` — spawns `claude`/`agy` `-p`, streams output. |
| `generator.ts` | `ClaudeCliGenerator` (writes out.svg; stdout fallback). |
| `harness.ts` | Output Contract + validation + **retry** (SVG path only). |
| `prompt.ts` | Inlined SVG prompt template + `{{var}}` renderer. |
| `validator.ts` | `extractSvg` + `validateSvg` (safety + `viewBox`). |
| `renderer.ts` | `renderRaster` (SVG→raster), `thumbnailFromRaster`, `convertRaster` — all **sharp**. |
| `cache.ts` | `AssetCache` — SHA256(provider+prompt+params) → raster bytes on disk. |
| `storage.ts` | `SupabaseStorage` — raster + thumb upload, `thumbnails` row, `elapsed_ms`. |
| `config.ts` | Env-driven settings (per-provider CLI bin/model/args/timeout). |
| `types.ts` | `Provider`, `GenerateRequest`, `GenerateResult`. |

## Job directory

```
.jobs/job-<id>/
    input.json               the request (incl. provider)
    prompt.md                exact prompt handed to the CLI
    out.svg | out.png        the model's output file (the IR)
    claude.*.log | agy.*.log  raw CLI stdout/stderr
    render.<fmt>             final raster
    thumb.png               preview
    metadata.json           provider / prompt / dims
    log.txt                 worker log (mirrored to the server console)
```

## Design principles

1. **The model only generates the asset** (SVG or PNG); the worker does thumbnail,
   metadata and upload.
2. **File-based interface** — the CLI writes `out.svg`/`out.png`; no stdout parsing.
3. **Providers are swappable** behind `ImageProvider`. Claude adds a render step;
   Antigravity skips it because `agy` already emits raster.
4. **SVG is the IR for the Claude path** — one source, many outputs.
5. **Every run is a job directory** — inspectable and replayable in isolation.

## Config (env, all optional)

- Selection: `IMAGE_PROVIDER` (default `claude`).
- Claude: `CLAUDE_CLI_BIN`, `CLAUDE_MODEL`, `CLAUDE_EXTRA_ARGS`
  (`--dangerously-skip-permissions --strict-mcp-config`), `CLAUDE_TIMEOUT_MS`, `SVG_MAX_ATTEMPTS`.
- Antigravity: `AGY_CLI_BIN` (`agy`), `AGY_MODEL`, `AGY_EXTRA_ARGS`
  (`--dangerously-skip-permissions`), `AGY_TIMEOUT_MS`.
- Shared: `THUMB_SIZE`, `THUMBNAILS_BUCKET`, `SIGNED_URL_TTL`, `JOBS_DIR`, `CACHE_DIR`.

## Requirements & notes

- The chosen CLI (`claude` and/or `agy`) must be installed and authenticated on the
  host (the Node process spawns it). `--strict-mcp-config` on `claude` avoids a
  headless startup hang from loading remote MCP servers.
- **Antigravity image output depends on `agy`'s model supporting raster images.**
  `agy`'s listed models are text/agent models — if it can't emit a PNG, the provider
  errors with "agy did not produce out.png". Tune `AGY_MODEL`/`AGY_EXTRA_ARGS` accordingly.
- `sharp` is bundled (`serverExternalPackages`). Needs a writable `JOBS_DIR`
  (Claude/agy write their output file there). Point it at `/tmp` on read-only FS.
- Generation takes tens of seconds → `runtime = "nodejs"`, `maxDuration = 300`.
```
