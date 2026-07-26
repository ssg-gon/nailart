import { spawn } from "node:child_process";

export interface CliRunResult {
  stdout: string;
  stderr: string;
  code: number | null;
}

/**
 * Runs an agentic CLI (`claude`, `agy`, …) non-interactively. The prompt must be
 * included in `args` (as the value after `-p`), which works for both:
 *   claude -p "<prompt>" [flags]   (prompt is positional)
 *   agy    -p "<prompt>" [flags]   (prompt is the value of -p)
 * Output is streamed to the server console for live tracing.
 */
export function runAgentCli(
  bin: string,
  args: string[],
  cwd: string,
  timeoutMs: number,
  label: string,
): Promise<CliRunResult> {
  console.log(`[imagegen] spawn ${label}: ${bin} (cwd=${cwd})`);
  return new Promise<CliRunResult>((resolve, reject) => {
    const child = spawn(bin, args, { cwd });
    let stdout = "";
    let stderr = "";

    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`${label} timed out`));
    }, timeoutMs);

    child.stdout.on("data", (chunk) => {
      const s = chunk.toString();
      stdout += s;
      process.stdout.write(`[${label}] ${s}`);
    });
    child.stderr.on("data", (chunk) => {
      const s = chunk.toString();
      stderr += s;
      process.stderr.write(`[${label}:err] ${s}`);
    });
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(new Error(`${label} failed to start: ${err.message}`));
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ stdout, stderr, code });
    });

    child.stdin.end(); // no interactive input
  });
}
