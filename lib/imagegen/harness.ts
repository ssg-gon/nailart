import type { JobDirectory } from "./jobs";
import type { VectorGenerator } from "./generator";
import { SvgValidationError, extractSvg, validateSvg } from "./validator";
import { SVG_TEMPLATE, renderTemplate } from "./prompt";

interface HarnessInput {
  prompt: string;
  width: number;
  height: number;
  style?: string;
  background: string;
}

/**
 * Owns the policy around the generator:
 *   prompt template (Output Contract) → Claude writes out.svg → validate → retry.
 */
export class SvgHarness {
  constructor(
    private generator: VectorGenerator,
    private maxAttempts: number,
  ) {}

  async generateSvg(
    job: JobDirectory,
    input: HarnessInput,
  ): Promise<{ svg: string; attempts: number }> {
    const values = {
      prompt: input.prompt,
      width: input.width,
      height: input.height,
      style: input.style ?? "",
      background: input.background,
    };

    const attempts = Math.max(1, this.maxAttempts);
    let lastError: string | null = null;

    for (let attempt = 1; attempt <= attempts; attempt++) {
      let rendered = renderTemplate(SVG_TEMPLATE, values);
      if (lastError) {
        rendered +=
          "\n\n# Previous attempt was rejected\n" +
          `Reason: ${lastError}\n` +
          "Rewrite out.svg so it satisfies the Output Contract.";
      }
      job.writeText("prompt.md", rendered);
      job.appendLog(`attempt ${attempt}: claude start`);

      const content = await this.generator.generate(rendered, job.dir);
      try {
        const svg = validateSvg(extractSvg(content));
        job.appendLog(`attempt ${attempt}: validation ok`);
        return { svg, attempts: attempt };
      } catch (err) {
        if (err instanceof SvgValidationError) {
          lastError = err.message;
          job.appendLog(`attempt ${attempt}: validation failed: ${err.message}`);
        } else {
          throw err;
        }
      }
    }

    throw new SvgValidationError(
      `No valid SVG after ${attempts} attempts: ${lastError}`,
    );
  }
}
