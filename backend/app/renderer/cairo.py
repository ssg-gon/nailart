"""CairoSVG renderer: SVG -> PNG (and WebP via Pillow)."""
from __future__ import annotations

from io import BytesIO

from .base import RenderError, Renderer


class CairoSvgRenderer(Renderer):
    def render(self, svg: str, width: int, height: int, fmt: str) -> bytes:
        try:
            import cairosvg  # imported lazily so the module loads without native deps
        except ImportError as exc:  # pragma: no cover
            raise RenderError(
                "cairosvg is not installed (needs system Cairo libraries)"
            ) from exc

        png_bytes = cairosvg.svg2png(
            bytestring=svg.encode("utf-8"),
            output_width=width,
            output_height=height,
        )

        if fmt == "png":
            return png_bytes
        if fmt == "webp":
            try:
                from PIL import Image
            except ImportError as exc:  # pragma: no cover
                raise RenderError("Pillow is required for WebP output") from exc
            img = Image.open(BytesIO(png_bytes))
            out = BytesIO()
            img.save(out, format="WEBP")
            return out.getvalue()

        raise RenderError(f"Unsupported format: {fmt}")
