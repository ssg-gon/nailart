import fs from "node:fs";
import path from "node:path";

/**
 * A self-contained folder per generation:
 *   .jobs/job-<id>/ { input.json, prompt.md, out.svg, render.<fmt>, thumb.png,
 *                     metadata.json, log.txt }
 * so any job can be inspected or replayed on its own.
 */
export class JobDirectory {
  readonly dir: string;

  constructor(root: string, readonly jobId: string) {
    this.dir = path.join(root, `job-${jobId}`);
  }

  create(): this {
    fs.mkdirSync(this.dir, { recursive: true });
    return this;
  }

  path(name: string): string {
    return path.join(this.dir, name);
  }

  writeText(name: string, text: string): void {
    fs.writeFileSync(this.path(name), text, "utf8");
  }

  writeBytes(name: string, data: Buffer): void {
    fs.writeFileSync(this.path(name), data);
  }

  writeJson(name: string, obj: unknown): void {
    this.writeText(name, JSON.stringify(obj, null, 2));
  }

  appendLog(message: string): void {
    const line = message.replace(/\s+$/, "");
    fs.appendFileSync(this.path("log.txt"), line + "\n");
    // Mirror to the server console so progress is traceable in real time.
    console.log(`[imagegen job-${this.jobId}] ${line}`);
  }
}

export class JobStore {
  constructor(private root: string) {
    fs.mkdirSync(this.root, { recursive: true });
  }

  new(jobId: string): JobDirectory {
    return new JobDirectory(this.root, jobId).create();
  }
}
