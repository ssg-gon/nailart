export type ImageFormat = "png" | "webp";

export type Provider = "claude" | "antigravity";

export const PROVIDERS: Provider[] = ["claude", "antigravity"];

export interface GenerateRequest {
  prompt: string;
  width: number;
  height: number;
  format: ImageFormat;
  style?: string;
  background: string;
  provider: Provider;
}

export interface GenerateResult {
  job_id: string;
  status: "completed";
  provider: Provider;
  png_url: string | null;
  thumb_url: string | null;
  elapsed_ms: number;
}
