"""The SVG generation harness.

Owns the policy around the generator:
  prompt template (Output Contract) → Claude writes out.svg → validate → retry.

Everything for a run is persisted in the job directory (prompt.md, out.svg, log).
"""
from __future__ import annotations

from typing import Optional, Tuple

from ..jobs import JobDirectory
from ..llm.base import VectorGenerator
from ..validator.svg import SvgValidationError, extract_svg, validate
from .templates import load_template, render_template


class SvgHarness:
    def __init__(
        self,
        generator: VectorGenerator,
        template_dir: str,
        template_name: str = "svg_generation.md",
        max_attempts: int = 3,
    ):
        self.generator = generator
        self.template_dir = template_dir
        self.template_name = template_name
        self.max_attempts = max(1, max_attempts)

    def generate_svg(
        self,
        *,
        job: JobDirectory,
        prompt: str,
        width: int,
        height: int,
        style: Optional[str] = None,
        background: str = "transparent",
    ) -> Tuple[str, int]:
        """Return (svg, attempts_used). Raises SvgValidationError on repeated failure."""
        base = load_template(self.template_dir, self.template_name)
        values = {
            "prompt": prompt,
            "width": width,
            "height": height,
            "style": style or "",
            "background": background,
        }

        last_error: Optional[str] = None
        for attempt in range(1, self.max_attempts + 1):
            rendered = render_template(base, values)
            if last_error:
                rendered += (
                    "\n\n# Previous attempt was rejected\n"
                    f"Reason: {last_error}\n"
                    "Rewrite out.svg so it satisfies the Output Contract."
                )
            job.write_text("prompt.md", rendered)
            job.append_log(f"attempt {attempt}: claude start")

            content = self.generator.generate(rendered, job.dir)
            try:
                svg = validate(extract_svg(content))
                job.append_log(f"attempt {attempt}: validation ok")
                return svg, attempt
            except SvgValidationError as exc:
                last_error = str(exc)
                job.append_log(f"attempt {attempt}: validation failed: {exc}")

        raise SvgValidationError(
            f"No valid SVG after {self.max_attempts} attempts: {last_error}"
        )
