import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

import { imagegenConfig } from "./config";
import { AssetCache } from "./cache";
import { JobStore } from "./jobs";
import { getProvider } from "./providers";
import { thumbnailFromRaster } from "./renderer";
import { SupabaseStorage } from "./storage";
import type { GenerateRequest, GenerateResult } from "./types";

const jobs = new JobStore(imagegenConfig.jobsDir);
const cache = new AssetCache(imagegenConfig.cacheDir);

/**
 * Full generation pipeline as a job directory:
 *   input.json → provider (Claude→SVG→raster | Antigravity→PNG) → out image
 *   → thumbnail → metadata.json → Supabase upload + DB row + elapsed_ms.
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
    `job created — provider=${req.provider} "${req.prompt.slice(0, 60)}" ${req.width}x${req.height} ${req.format}`,
  );

  // 1) Main raster (cache → provider)
  const cacheKey = AssetCache.key(
    req.provider,
    req.prompt,
    req.width,
    req.height,
    req.format,
    req.style,
    req.background,
  );
  let imageBytes = cache.get(cacheKey);
  if (imageBytes) {
    job.writeBytes(`render.${req.format}`, imageBytes);
    job.appendLog(`cache hit (+${Date.now() - started}ms)`);
  } else {
    const provider = getProvider(req.provider);
    const result = await provider.generate(job, req);
    imageBytes = result.imageBytes;
    cache.put(cacheKey, imageBytes);
    job.appendLog(`image ready (+${Date.now() - started}ms)`);
  }

  // 2) Thumbnail (cheap raster resize for either provider)
  const thumbBytes = await thumbnailFromRaster(imageBytes, imagegenConfig.thumbSize);
  job.writeBytes("thumb.png", thumbBytes);
  job.appendLog(`thumbnail done (${imageBytes.length}B, +${Date.now() - started}ms)`);

  // 3) Metadata
  job.writeJson("metadata.json", {
    prompt: req.prompt,
    provider: req.provider,
    style: req.style ?? null,
    background: req.background,
    width: req.width,
    height: req.height,
    format: req.format,
  });

  // 4) Upload + DB row (RLS via the user-scoped client)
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
    provider: req.provider,
    png_url: urls.png_url,
    thumb_url: urls.thumb_url,
    elapsed_ms: elapsedMs,
  };
}
