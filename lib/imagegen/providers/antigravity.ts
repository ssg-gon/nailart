import fs from "node:fs";
import path from "node:path";
import { runAgentCli } from "../cli";
import { imagegenConfig } from "../config";
import { GeneratorError } from "../generator";
import type { JobDirectory } from "../jobs";
import { convertRaster } from "../renderer";
import type { GenerateRequest } from "../types";
import type { ImageProvider, ProviderResult } from "./base";

const OUT_PNG = "out.png";

function buildPrompt(req: GenerateRequest, outPath: string): string {
  const style = req.style ? ` Style: ${req.style}.` : "";
  return [
    `Create a ${req.width}x${req.height} PNG thumbnail and save it to this exact`,
    "absolute path (do not use any other location):",
    outPath,
    `Background: ${req.background}.${style}`,
    "",
    "Thumbnail request:",
    req.prompt,
  ].join("\n");
}

/**
 * Antigravity (`agy`): produces a PNG directly, so the SVG renderer is skipped.
 * `agy` writes out.png into the job dir; we use those bytes as-is (converting
 * only if a non-png format was requested).
 */
export class AntigravityProvider implements ImageProvider {
  readonly name = "antigravity";

  async generate(job: JobDirectory, req: GenerateRequest): Promise<ProviderResult> {
    const outPath = path.join(job.dir, OUT_PNG);
    fs.rmSync(outPath, { force: true });

    const prompt = buildPrompt(req, outPath);
    job.writeText("prompt.md", prompt);
    job.appendLog("generating png via antigravity (agy)…");

    // agy ignores cwd and needs the target dir added to its workspace to write there.
    const args = ["-p", prompt, "--add-dir", job.dir, ...imagegenConfig.agyExtraArgs];
    if (imagegenConfig.agyModel) args.push("--model", imagegenConfig.agyModel);

    const { stdout, stderr, code } = await runAgentCli(
      imagegenConfig.agyBin,
      args,
      job.dir,
      imagegenConfig.agyTimeoutMs,
      "agy",
    );
    try {
      fs.writeFileSync(path.join(job.dir, "agy.stdout.log"), stdout);
      fs.writeFileSync(path.join(job.dir, "agy.stderr.log"), stderr);
    } catch {
      /* best effort */
    }

    const hasFile = fs.existsSync(outPath);
    console.log(`[imagegen] agy exited code=${code} out.png=${hasFile}`);
    if (code !== 0) {
      throw new GeneratorError(stderr.trim() || `agy exited ${code}`);
    }
    if (!hasFile) {
      throw new GeneratorError(
        "agy did not produce out.png (its model may not support image output)",
      );
    }

    let imageBytes: Buffer = fs.readFileSync(outPath);
    // agy already emitted PNG — no SVG rasterization. Convert only if needed.
    if (req.format !== "png") {
      imageBytes = await convertRaster(imageBytes, req.format);
    }
    job.writeBytes(`render.${req.format}`, imageBytes);
    return { imageBytes };
  }
}
