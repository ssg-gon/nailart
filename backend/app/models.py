"""Request/response schemas for the image API."""
from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field, field_validator

ALLOWED_FORMATS = {"png", "webp"}


class ImageRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=4000)
    width: int = Field(default=1024, ge=16, le=4096)
    height: int = Field(default=1024, ge=16, le=4096)
    format: str = "png"
    style: Optional[str] = None
    background: str = "transparent"

    @field_validator("format")
    @classmethod
    def _check_format(cls, v: str) -> str:
        v = v.lower()
        if v not in ALLOWED_FORMATS:
            raise ValueError(f"format must be one of {sorted(ALLOWED_FORMATS)}")
        return v


class ImageResponse(BaseModel):
    job_id: str
    status: str  # "completed" | "failed"
    svg_url: Optional[str] = None
    png_url: Optional[str] = None
    thumb_url: Optional[str] = None
    elapsed_ms: Optional[int] = None
    error: Optional[str] = None
