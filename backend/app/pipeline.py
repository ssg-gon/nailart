"""Worker pipeline: orchestrates a single generation as a job directory.

    input.json → prompt.md → Claude → out.svg → validate → CairoSVG
    → render.<fmt> + thumb.png → metadata.json → Supabase upload
"""
from __future__ import annotations

import re
import time
import uuid
from typing import List

from .cache.local import SvgCache
from .config import settings
from .harness.svg_harness import SvgHarness
from .jobs import JobStore
from .llm.claude_cli import ClaudeCliGenerator
from .models import ImageRequest
from .renderer.cairo import CairoSvgRenderer
from .storage.supabase_storage import SupabaseStorage

_HEX = re.compile(r"#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b")


def _palette(svg: str, limit: int = 8) -> List[str]:
    seen: List[str] = []
    for color in _HEX.findall(svg):
        c = color.lower()
        if c not in seen:
            seen.append(c)
        if len(seen) >= limit:
            break
    return seen


class Pipeline:
    def __init__(self) -> None:
        self.harness = SvgHarness(
            ClaudeCliGenerator(
                binary=settings.claude_bin,
                model=settings.claude_model,
                timeout=settings.claude_timeout,
                extra_args=settings.claude_extra_args,
            ),
            template_dir=settings.template_dir,
            max_attempts=settings.max_attempts,
        )
        self.renderer = CairoSvgRenderer()
        self.storage = SupabaseStorage(settings)
        self.cache = SvgCache(settings.cache_dir)
        self.jobs = JobStore(settings.jobs_dir)

    def create_image(self, req: ImageRequest, access_token: str) -> dict:
        started = time.monotonic()
        user_id = self.storage.verify_user(access_token)

        job_id = uuid.uuid4().hex
        job = self.jobs.new(job_id)
        job.write_json("input.json", req.model_dump())
        job.append_log("job created")

        # 1) SVG (cache → harness → out.svg + validation + retry)
        cache_key = self.cache.key(
            req.prompt, req.width, req.height, req.style, req.background
        )
        svg = self.cache.get(cache_key)
        if svg is not None:
            job.write_text("out.svg", svg)
            job.append_log("cache hit")
        else:
            svg, attempts = self.harness.generate_svg(
                job=job,
                prompt=req.prompt,
                width=req.width,
                height=req.height,
                style=req.style,
                background=req.background,
            )
            job.write_text("out.svg", svg)
            self.cache.put(cache_key, svg)
            job.append_log(f"svg generated in {attempts} attempt(s)")

        # 2) Raster + thumbnail
        image_bytes = self.renderer.render(svg, req.width, req.height, req.format)
        job.write_bytes(f"render.{req.format}", image_bytes)
        thumb_bytes = self.renderer.render(
            svg, settings.thumb_size, settings.thumb_size, "png"
        )
        job.write_bytes("thumb.png", thumb_bytes)
        job.append_log("render + thumbnail complete")

        # 3) Metadata
        metadata = {
            "prompt": req.prompt,
            "style": req.style,
            "background": req.background,
            "width": req.width,
            "height": req.height,
            "format": req.format,
            "colors": _palette(svg),
        }
        job.write_json("metadata.json", metadata)

        # 4) Upload to Supabase + DB row
        urls = self.storage.store(
            user_id=user_id,
            image_id=job_id,
            svg=svg,
            image_bytes=image_bytes,
            fmt=req.format,
            prompt=req.prompt,
            thumb_bytes=thumb_bytes,
            metadata=metadata,
        )
        job.append_log("uploaded to storage")

        elapsed = int((time.monotonic() - started) * 1000)
        return {
            "job_id": job_id,
            "status": "completed",
            "svg_url": urls.get("svg_url"),
            "png_url": urls.get("png_url"),
            "thumb_url": urls.get("thumb_url"),
            "elapsed_ms": elapsed,
        }
