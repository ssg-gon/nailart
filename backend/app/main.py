"""FastAPI app for the SVG-based thumbnail image backend.

MVP: POST /v1/images runs the pipeline synchronously and returns the result.
The job-directory design makes it straightforward to move this behind a queue
+ worker later without changing the API.
"""
from __future__ import annotations

from typing import Optional

from fastapi import FastAPI, Header, HTTPException

from .llm.base import GeneratorError
from .models import ImageRequest, ImageResponse
from .renderer.base import RenderError
from .validator.svg import SvgValidationError

app = FastAPI(title="Nail Art Image Backend", version="0.1.0")

_pipeline = None


def _get_pipeline():
    # Lazy so the app can boot (and /health respond) even if Supabase env is unset.
    global _pipeline
    if _pipeline is None:
        from .pipeline import Pipeline

        _pipeline = Pipeline()
    return _pipeline


def _bearer(authorization: Optional[str]) -> str:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    return authorization.split(" ", 1)[1].strip()


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/v1/images", response_model=ImageResponse)
def create_image(req: ImageRequest, authorization: str = Header(default="")) -> dict:
    token = _bearer(authorization)
    try:
        return _get_pipeline().create_image(req, token)
    except PermissionError as exc:
        raise HTTPException(status_code=401, detail=str(exc))
    except SvgValidationError as exc:
        raise HTTPException(status_code=422, detail=f"SVG generation failed: {exc}")
    except GeneratorError as exc:
        raise HTTPException(status_code=502, detail=f"Generator error: {exc}")
    except RenderError as exc:
        raise HTTPException(status_code=500, detail=f"Render error: {exc}")


@app.get("/v1/images/{job_id}", response_model=ImageResponse)
def get_image(job_id: str, authorization: str = Header(default="")) -> dict:
    token = _bearer(authorization)
    try:
        row = _get_pipeline().storage.get(job_id, token)
    except PermissionError as exc:
        raise HTTPException(status_code=401, detail=str(exc))
    if not row:
        raise HTTPException(status_code=404, detail="Not found")
    return row
