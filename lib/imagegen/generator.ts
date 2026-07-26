import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export const OUT_SVG = "out.svg";

export class GeneratorError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GeneratorError";
  }
}

/** Writes out.svg into a work dir and returns its contents (no stdout parsing). */
export interface VectorGenerator {
  generate(prompt: string, workdir: string): Promise<string>;
}

function log(message: string): void {
  console.log(`[imagegen] ${message}`);
}

/**
 * Runs `claude -p` with the job dir as CWD and the Write tool enabled, so Claude
 * creates `out.svg` directly. Streams the CLI's output to the server console for
 * live tracing, and falls back to stdout if Claude printed the SVG instead of
 * writing the file.
 */
export class ClaudeCliGenerator implements VectorGenerator {
  constructor(
    private bin: string,
    private model: string,
    private extraArgs: string[],
    private timeoutMs: number,
  ) {}

  generate(prompt: string, workdir: string): Promise<string> {
    const outPath = path.join(workdir, OUT_SVG);
    fs.rmSync(outPath, { force: true }); // start clean so stale files aren't reused

    const args = ["-p", ...this.extraArgs];
    if (this.model) args.push("--model", this.model);
    log(`spawn: ${this.bin} ${args.join(" ")} (cwd=${workdir})`);

    return new Promise<string>((resolve, reject) => {
      const child = spawn(this.bin, args, { cwd: workdir });
      let stdout = "";
      let stderr = "";

      const timer = setTimeout(() => {
        child.kill("SIGKILL");
        reject(new GeneratorError("Claude CLI timed out"));
      }, this.timeoutMs);

      child.stdout.on("data", (chunk) => {
        const s = chunk.toString();
        stdout += s;
        process.stdout.write(`[claude] ${s}`); // live stream to server console
      });
      child.stderr.on("data", (chunk) => {
        const s = chunk.toString();
        stderr += s;
        process.stderr.write(`[claude:err] ${s}`);
      });
      child.on("error", (err) => {
        clearTimeout(timer);
        log(`spawn error: ${err.message}`);
        reject(new GeneratorError(`Claude CLI failed to start: ${err.message}`));
      });
      child.on("close", (code) => {
        clearTimeout(timer);
        // Persist raw output for post-mortem debugging of the job.
        try {
          fs.writeFileSync(path.join(workdir, "claude.stdout.log"), stdout);
          fs.writeFileSync(path.join(workdir, "claude.stderr.log"), stderr);
        } catch {
          /* best effort */
        }
        const hasFile = fs.existsSync(outPath);
        log(
          `claude exited code=${code} stdout=${stdout.length}B stderr=${stderr.length}B out.svg=${hasFile}`,
        );

        if (code !== 0) {
          reject(new GeneratorError(stderr.trim() || `Claude CLI exited ${code}`));
          return;
        }
        if (hasFile) {
          resolve(fs.readFileSync(outPath, "utf8"));
          return;
        }
        // Fallback: Claude printed the SVG instead of writing the file.
        if (stdout.includes("<svg")) {
          log("out.svg not found — using SVG from stdout instead");
          resolve(stdout);
          return;
        }
        reject(
          new GeneratorError(
            "Claude produced neither out.svg nor an SVG on stdout (check claude auth / --allowedTools)",
          ),
        );
      });

      child.stdin.write(prompt);
      child.stdin.end();
    });
  }
}
