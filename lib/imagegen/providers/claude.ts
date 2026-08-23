import type { JobDirectory } from "../jobs";
import type { GenerateRequest } from "../types";
import { SvgHarness } from "../harness";
import { renderRaster } from "../renderer";
import type { ImageProvider, ProviderResult } from "./base";

/** Claude: generates an SVG (harness + retry), then rasterizes it with sharp. */
export class ClaudeProvider implements ImageProvider {
  readonly name = "claude";

  constructor(private harness: SvgHarness) {}

  async generate(job: JobDirectory, req: GenerateRequest): Promise<ProviderResult> {
    job.appendLog("generating svg via claude…");
    const { svg, attempts } = await this.harness.generateSvg(job, req);
    job.writeText("out.svg", svg);
    job.appendLog(`svg ready in ${attempts} attempt(s)`);

    const imageBytes = await renderRaster(svg, req.width, req.height, req.format);
    job.writeBytes(`render.${req.format}`, imageBytes);
    return { imageBytes };
  }
}
