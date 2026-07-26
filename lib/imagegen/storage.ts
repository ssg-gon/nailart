import type { SupabaseClient } from "@supabase/supabase-js";
import { imagegenConfig } from "./config";
import { MIME_BY_FORMAT } from "./renderer";
import type { ImageFormat } from "./types";

interface StoreInput {
  userId: string;
  imageId: string;
  imageBytes: Buffer;
  thumbBytes: Buffer;
  fmt: ImageFormat;
  prompt: string;
}

interface StoredUrls {
  svg_url: string | null;
  png_url: string | null;
  thumb_url: string | null;
}

/**
 * Uploads files to the `thumbnails` bucket under `<userId>/<imageId>.*` and
 * inserts a public.thumbnails row. Uses the request's user-scoped Supabase
 * client, so RLS enforces that a user only writes to their own folder/rows —
 * no service-role key needed.
 */
export class SupabaseStorage {
  // Loose client type to avoid generic-variance friction with the typed server client.
  constructor(private client: SupabaseClient) {}

  private async signedUrl(objectPath: string): Promise<string | null> {
    const { data } = await this.client.storage
      .from(imagegenConfig.bucket)
      .createSignedUrl(objectPath, imagegenConfig.signedUrlTtl);
    return data?.signedUrl ?? null;
  }

  private async upload(objectPath: string, body: Buffer, contentType: string): Promise<void> {
    const { error } = await this.client.storage
      .from(imagegenConfig.bucket)
      .upload(objectPath, body, { contentType, upsert: true });
    if (error) throw new Error(`Upload failed (${objectPath}): ${error.message}`);
  }

  async store(input: StoreInput): Promise<StoredUrls> {
    const base = `${input.userId}/${input.imageId}`;
    const imgPath = `${base}.${input.fmt}`;
    const thumbPath = `${base}.thumb.png`;

    // Storage holds only rasters (the bucket serves images). The SVG source and
    // metadata stay in the job directory on the server.
    await this.upload(imgPath, input.imageBytes, MIME_BY_FORMAT[input.fmt]);
    await this.upload(thumbPath, input.thumbBytes, "image/png");

    const { error } = await this.client.from("thumbnails").insert({
      id: input.imageId,
      user_id: input.userId,
      prompt: input.prompt,
      storage_path: imgPath,
    });
    if (error) throw new Error(`DB insert failed: ${error.message}`);

    return {
      svg_url: null,
      png_url: await this.signedUrl(imgPath),
      thumb_url: await this.signedUrl(thumbPath),
    };
  }

  /** Records the end-to-end generation time on the row (after upload completes). */
  async setElapsed(imageId: string, userId: string, elapsedMs: number): Promise<void> {
    const { error } = await this.client
      .from("thumbnails")
      .update({ elapsed_ms: elapsedMs })
      .eq("id", imageId)
      .eq("user_id", userId);
    if (error) throw new Error(`Failed to record elapsed_ms: ${error.message}`);
  }
}
