import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/** Local SVG cache keyed by SHA256(prompt + params). Identical requests skip Claude. */
export class SvgCache {
  constructor(private dir: string) {
    fs.mkdirSync(this.dir, { recursive: true });
  }

  static key(...parts: unknown[]): string {
    const raw = parts.map((p) => (p === undefined || p === null ? "" : String(p))).join("|");
    return crypto.createHash("sha256").update(raw).digest("hex");
  }

  private filePath(key: string): string {
    return path.join(this.dir, `${key}.svg`);
  }

  get(key: string): string | null {
    const p = this.filePath(key);
    return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null;
  }

  put(key: string, svg: string): void {
    fs.writeFileSync(this.filePath(key), svg, "utf8");
  }
}
