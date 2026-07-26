import fs from "node:fs";
import path from "node:path";
import { runAgentCli } from "./cli";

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

/**
 * Runs `claude -p` with the job dir as CWD and the Write tool enabled, so Claude
 * creates `out.svg` directly. Falls back to stdout if Claude printed the SVG.
 */
export class ClaudeCliGenerator implements VectorGenerator {
  constructor(
    private bin: string,
    private model: string,
    private extraArgs: string[],
    private timeoutMs: number,
  ) {}

  async generate(prompt: string, workdir: string): Promise<string> {
    const outPath = path.join(workdir, OUT_SVG);
    fs.rmSync(outPath, { force: true }); // start clean so stale files aren't reused

    const args = ["-p", prompt, ...this.extraArgs];
    if (this.model) args.push("--model", this.model);

    const { stdout, stderr, code } = await runAgentCli(
      this.bin,
      args,
      workdir,
      this.timeoutMs,
      "claude",
    );
    try {
      fs.writeFileSync(path.join(workdir, "claude.stdout.log"), stdout);
      fs.writeFileSync(path.join(workdir, "claude.stderr.log"), stderr);
    } catch {
      /* best effort */
    }

    const hasFile = fs.existsSync(outPath);
    console.log(
      `[imagegen] claude exited code=${code} stdout=${stdout.length}B out.svg=${hasFile}`,
    );
    if (code !== 0) {
      throw new GeneratorError(stderr.trim() || `Claude CLI exited ${code}`);
    }
    if (hasFile) return fs.readFileSync(outPath, "utf8");
    if (stdout.includes("<svg")) {
      console.log("[imagegen] out.svg not found — using SVG from stdout instead");
      return stdout;
    }
    throw new GeneratorError(
      "Claude produced neither out.svg nor an SVG on stdout (check claude auth / --allowedTools)",
    );
  }
}
