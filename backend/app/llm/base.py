"""Vector (SVG) generator interface.

File-based contract: the generator writes `out.svg` into the job's work
directory and returns its contents. No stdout parsing — swap Claude for another
LLM without touching the API, harness, or renderer.
"""
from __future__ import annotations

from abc import ABC, abstractmethod

OUT_SVG = "out.svg"


class GeneratorError(Exception):
    """Raised when the generator fails to produce the output file."""


class VectorGenerator(ABC):
    @abstractmethod
    def generate(self, prompt: str, workdir: str) -> str:
        """Run the model so it writes `out.svg` in workdir; return its contents."""
        raise NotImplementedError
