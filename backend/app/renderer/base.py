"""Raster renderer interface — swap CairoSVG for resvg/skia later."""
from __future__ import annotations

from abc import ABC, abstractmethod

MIME_BY_FORMAT = {"png": "image/png", "webp": "image/webp"}


class RenderError(Exception):
    pass


class Renderer(ABC):
    @abstractmethod
    def render(self, svg: str, width: int, height: int, fmt: str) -> bytes:
        """Render SVG source to raster bytes in the given format."""
        raise NotImplementedError
