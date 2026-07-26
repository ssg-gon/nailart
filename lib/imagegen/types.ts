export type ImageFormat = "png" | "webp";

export interface GenerateRequest {
  prompt: string;
  width: number;
  height: number;
  format: ImageFormat;
  style?: string;
  background: string;
}

export interface GenerateResult {
  job_id: string;
  status: "completed";
  svg_url: string | null;
  png_url: string | null;
  thumb_url: string | null;
  elapsed_ms: number;
}
