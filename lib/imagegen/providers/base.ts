import type { JobDirectory } from "../jobs";
import type { GenerateRequest } from "../types";

export interface ProviderResult {
  /** The main raster image, already in the requested format. */
  imageBytes: Buffer;
}

/**
 * An image provider owns generation up to a raster. Claude produces SVG and
 * rasterizes it; Antigravity produces PNG directly (renderer skipped). Both are
 * interchangeable behind this interface.
 */
export interface ImageProvider {
  readonly name: string;
  generate(job: JobDirectory, req: GenerateRequest): Promise<ProviderResult>;
}
