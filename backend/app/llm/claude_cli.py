"""Claude CLI generator (file output).

Runs `claude -p` with the job directory as CWD and the Write tool enabled, so
Claude creates `out.svg` directly. The worker then reads that file — no stdout
parsing, no markdown stripping.
"""
from __future__ import annotations

import os
import shlex
import subprocess

from .base import OUT_SVG, GeneratorError, VectorGenerator


class ClaudeCliGenerator(VectorGenerator):
    def __init__(
        self,
        binary: str = "claude",
        model: str = "",
        timeout: int = 180,
        extra_args: str = "",
    ):
        self.binary = binary
        self.model = model
        self.timeout = timeout
        self.extra_args = shlex.split(extra_args) if extra_args else []

    def generate(self, prompt: str, workdir: str) -> str:
        cmd = [self.binary, "-p", *self.extra_args]
        if self.model:
            cmd += ["--model", self.model]

        out_path = os.path.join(workdir, OUT_SVG)
        # Start clean so a stale file from a previous attempt can't be reused.
        if os.path.exists(out_path):
            os.remove(out_path)

        try:
            proc = subprocess.run(
                cmd,
                input=prompt,
                capture_output=True,
                text=True,
                cwd=workdir,
                timeout=self.timeout,
            )
        except FileNotFoundError as exc:
            raise GeneratorError(f"Claude CLI not found: {self.binary}") from exc
        except subprocess.TimeoutExpired as exc:
            raise GeneratorError("Claude CLI timed out") from exc

        if proc.returncode != 0:
            raise GeneratorError(proc.stderr.strip() or "Claude CLI exited non-zero")
        if not os.path.exists(out_path):
            raise GeneratorError(f"Claude did not create {OUT_SVG}")

        with open(out_path, "r", encoding="utf-8") as fh:
            return fh.read()
