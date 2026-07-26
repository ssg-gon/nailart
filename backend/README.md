# Nail Art — Image Generation Backend

A separate Python service that generates thumbnail images. **Claude generates an
SVG (the intermediate representation); the server renders it to PNG/WebP with
CairoSVG** and stores it in Supabase. Swapping the LLM (Claude → Gemini/OpenAI) or
the renderer (CairoSVG → resvg) touches only one module each.

## Pipeline (job-directory based)

Each request becomes a self-contained job folder — inspect or replay any single job:

```
POST /v1/images
   → .jobs/job-<id>/
        input.json     the request
        prompt.md      the exact prompt (from templates/svg_generation.md)
        out.svg        Claude writes THIS FILE (no stdout parsing)
        render.<fmt>   CairoSVG raster
        thumb.png      256px preview
        metadata.json  style / background / palette
        log.txt        worker log
   → validate out.svg (retry up to SVG_MAX_ATTEMPTS)
   → upload svg + raster + thumb to Supabase `thumbnails` bucket (<user_id>/<id>.*)
   → insert a public.thumbnails row
```

The **harness** (`app/harness/`) owns the Output Contract + validation + retry; the
**generator** (`app/llm/claude_cli.py`) just runs `claude -p` in the job dir with the
Write tool enabled so Claude creates `out.svg` directly.

## API

- `GET  /health` → `{ "status": "ok" }`
- `POST /v1/images` — body `{ prompt, width?, height?, format?(png|webp), style?, background? }`,
  header `Authorization: Bearer <supabase access token>`. Returns
  `{ job_id, status, svg_url, png_url, thumb_url, elapsed_ms }` (signed URLs).
- `GET  /v1/images/{job_id}` — same auth; fetches a stored image.

Auth: the bearer token is the signed-in user's Supabase access token. The backend
verifies it (→ user id) and writes files under that user's folder.

## Setup

Needs system Cairo libraries for CairoSVG, plus the Claude CLI installed & authenticated.

```bash
# system deps (Debian/Ubuntu)
sudo apt-get install -y libcairo2 libpango-1.0-0 libgdk-pixbuf-2.0-0 libffi-dev

cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env    # fill SUPABASE_SERVICE_ROLE_KEY (Supabase dashboard → API)

uvicorn app.main:app --reload --port 8000
```

Smoke test:

```bash
curl -s localhost:8000/health
curl -s -X POST localhost:8000/v1/images \
  -H "Authorization: Bearer <supabase access token>" \
  -H "Content-Type: application/json" \
  -d '{"prompt":"cute red dragon mascot","width":1024,"height":1024,"format":"png"}'
```

## Notes

- `SUPABASE_SERVICE_ROLE_KEY` is required (server-only secret). It bypasses RLS, so
  the backend always sets `user_id` from the verified token.
- `CLAUDE_EXTRA_ARGS` may need adjusting for your Claude CLI version (the flags that
  allow non-interactive file writes).
- Identical `(prompt,width,height,style,background)` requests are served from the
  local SVG cache without calling Claude.
- MVP is synchronous. The job-directory design drops into a queue + worker later
  without changing the REST API.
