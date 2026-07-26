import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

import { imagegenConfig } from "./config";
import { SvgCache } from "./cache";
import { ClaudeCliGenerator } from "./generator";
import { SvgHarness } from "./harness";
import { JobStore } from "./jobs";
import { renderRaster } from "./renderer";
import { SupabaseStorage } from "./storage";
import type { GenerateRequest, GenerateResult } from "./types";

const HEX = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/g;

function palette(svg: string, limit = 8): string[] {
  const seen: string[] = [];
  for (const match of svg.match(HEX) ?? []) {
    const c = match.toLowerCase();
    if (!seen.includes(c)) seen.push(c);
    if (seen.length >= limit) break;
  }
  return seen;
}

// Shared singletons (stateless aside from fs dirs).
const jobs = new JobStore(imagegenConfig.jobsDir);
const cache = new SvgCache(imagegenConfig.cacheDir);
const harness = new SvgHarness(
  new ClaudeCliGenerator(
    imagegenConfig.claudeBin,
    imagegenConfig.claudeModel,
    imagegenConfig.claudeExtraArgs,
    imagegenConfig.claudeTimeoutMs,
  ),
  imagegenConfig.maxAttempts,
);

/**
 * Full generation pipeline as a job directory:
 *   input.json → prompt.md → Claude → out.svg → validate → sharp
 *   → render.<fmt> + thumb.png → metadata.json → Supabase upload + DB row.
 */
export async function generateThumbnail(
  client: SupabaseClient,
  userId: string,
  req: GenerateRequest,
): Promise<GenerateResult> {
  const started = Date.now();
  const jobId = randomUUID().replace(/-/g, "");
  const job = jobs.new(jobId);
  job.writeJson("input.json", req);
  job.appendLog(
    `job created — "${req.prompt.slice(0, 60)}" ${req.width}x${req.height} ${req.format}`,
  );

  // 1) SVG (cache → harness → out.svg + validation + retry)
  const cacheKey = SvgCache.key(
    req.prompt,
    req.width,
    req.height,
    req.style,
    req.background,
  );
  let svg = cache.get(cacheKey);
  if (svg) {
    job.writeText("out.svg", svg);
    job.appendLog(`cache hit (+${Date.now() - started}ms)`);
  } else {
    job.appendLog("generating svg via claude…");
    const result = await harness.generateSvg(job, req);
    svg = result.svg;
    job.writeText("out.svg", svg);
    cache.put(cacheKey, svg);
    job.appendLog(
      `svg ready in ${result.attempts} attempt(s) (+${Date.now() - started}ms)`,
    );
  }

  // 2) Raster + thumbnail (sharp)
  const imageBytes = await renderRaster(svg, req.width, req.height, req.format);
  job.writeBytes(`render.${req.format}`, imageBytes);
  const thumbBytes = await renderRaster(
    svg,
    imagegenConfig.thumbSize,
    imagegenConfig.thumbSize,
    "png",
  );
  job.writeBytes("thumb.png", thumbBytes);
  job.appendLog(
    `render + thumbnail done (${imageBytes.length}B, +${Date.now() - started}ms)`,
  );

  // 3) Metadata
  const metadata = {
    prompt: req.prompt,
    style: req.style ?? null,
    background: req.background,
    width: req.width,
    height: req.height,
    format: req.format,
    colors: palette(svg),
  };
  job.writeJson("metadata.json", metadata);

  // 4) Upload to Supabase + DB row (RLS via the user-scoped client)
  const storage = new SupabaseStorage(client);
  const urls = await storage.store({
    userId,
    imageId: jobId,
    imageBytes,
    thumbBytes,
    fmt: req.format,
    prompt: req.prompt,
  });

  const elapsedMs = Date.now() - started;
  await storage.setElapsed(jobId, userId, elapsedMs);
  job.appendLog(`uploaded + db row done (total ${elapsedMs}ms)`);

  return {
    job_id: jobId,
    status: "completed",
    svg_url: urls.svg_url,
    png_url: urls.png_url,
    thumb_url: urls.thumb_url,
    elapsed_ms: elapsedMs,
  };
}
