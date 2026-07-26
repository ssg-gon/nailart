import path from "node:path";

/** Server-side image-generation config (all optional; sensible defaults). */
export const imagegenConfig = {
  bucket: process.env.THUMBNAILS_BUCKET ?? "thumbnails",
  signedUrlTtl: Number(process.env.SIGNED_URL_TTL ?? 3600),

  // Which provider to use when the request doesn't specify one.
  defaultProvider: process.env.IMAGE_PROVIDER ?? "claude",

  // Claude CLI — writes out.svg into the job dir (file output, not stdout).
  claudeBin: process.env.CLAUDE_CLI_BIN ?? "claude",
  claudeModel: process.env.CLAUDE_MODEL ?? "",
  // Headless flags: skip permission prompts, and IGNORE all discovered MCP
  // servers (project .mcp.json + user config) — loading the remote supabase MCP
  // in a spawned CLI stalls startup (it wants OAuth), which caused timeouts.
  claudeExtraArgs: (
    process.env.CLAUDE_EXTRA_ARGS ??
    "--dangerously-skip-permissions --strict-mcp-config"
  )
    .split(/\s+/)
    .filter(Boolean),
  claudeTimeoutMs: Number(process.env.CLAUDE_TIMEOUT_MS ?? 300_000),

  // Antigravity CLI (`agy`) — writes out.png directly, so the SVG renderer is skipped.
  agyBin: process.env.AGY_CLI_BIN ?? "agy",
  agyModel: process.env.AGY_MODEL ?? "",
  agyExtraArgs: (process.env.AGY_EXTRA_ARGS ?? "--dangerously-skip-permissions")
    .split(/\s+/)
    .filter(Boolean),
  agyTimeoutMs: Number(process.env.AGY_TIMEOUT_MS ?? 300_000),

  maxAttempts: Number(process.env.SVG_MAX_ATTEMPTS ?? 3),
  thumbSize: Number(process.env.THUMB_SIZE ?? 256),

  jobsDir: process.env.JOBS_DIR ?? path.join(process.cwd(), ".jobs"),
  cacheDir: process.env.CACHE_DIR ?? path.join(process.cwd(), ".cache", "svg"),
};
