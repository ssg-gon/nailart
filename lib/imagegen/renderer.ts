import sharp from "sharp";
import type { ImageFormat } from "./types";

export class RenderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RenderError";
  }
}

export const MIME_BY_FORMAT: Record<ImageFormat, string> = {
  png: "image/png",
  webp: "image/webp",
};

/**
 * Rasterize SVG → PNG/WebP with sharp (librsvg under the hood — no system Cairo,
 * this replaces the Python CairoSVG renderer).
 */
export async function renderRaster(
  svg: string,
  width: number,
  height: number,
  fmt: ImageFormat,
): Promise<Buffer> {
  try {
    const pipeline = sharp(Buffer.from(svg), { density: 96 }).resize(
      width,
      height,
      { fit: "fill" },
    );
    return fmt === "webp"
      ? await pipeline.webp().toBuffer()
      : await pipeline.png().toBuffer();
  } catch (err) {
    throw new RenderError(`SVG render failed: ${(err as Error).message}`);
  }
}
