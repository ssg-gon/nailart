import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/**
 * Local cache of the final raster, keyed by SHA256(provider + prompt + params).
 * Identical requests skip the agent CLI entirely.
 */
export class AssetCache {
  constructor(private dir: string) {
    fs.mkdirSync(this.dir, { recursive: true });
  }

  static key(...parts: unknown[]): string {
    const raw = parts
      .map((p) => (p === undefined || p === null ? "" : String(p)))
      .join("|");
    return crypto.createHash("sha256").update(raw).digest("hex");
  }

  private filePath(key: string): string {
    return path.join(this.dir, `${key}.bin`);
  }

  get(key: string): Buffer | null {
    const p = this.filePath(key);
    return fs.existsSync(p) ? fs.readFileSync(p) : null;
  }

  put(key: string, data: Buffer): void {
    fs.writeFileSync(this.filePath(key), data);
  }
}
