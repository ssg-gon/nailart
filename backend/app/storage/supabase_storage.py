"""Supabase storage + Postgres.

Uploads files to the `thumbnails` bucket under `<user_id>/<image_id>.<ext>` and
records a row in public.thumbnails. Uses the service-role key (trusted backend);
the caller's access token is only used to verify identity so we always write with
the correct owner id.
"""
from __future__ import annotations

from typing import Optional

from .base import Storage
from ..config import Settings
from ..renderer.base import MIME_BY_FORMAT


class SupabaseStorage(Storage):
    def __init__(self, settings: Settings):
        if not settings.supabase_url or not settings.supabase_service_role_key:
            raise RuntimeError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set")
        from supabase import create_client

        self.client = create_client(
            settings.supabase_url, settings.supabase_service_role_key
        )
        self.bucket = settings.thumbnails_bucket
        self.ttl = settings.signed_url_ttl

    # --- identity ---
    def verify_user(self, access_token: str) -> str:
        res = self.client.auth.get_user(access_token)
        user = getattr(res, "user", None)
        if user is None or not getattr(user, "id", None):
            raise PermissionError("Invalid or expired access token")
        return user.id

    # --- helpers ---
    def _signed_url(self, path: str) -> Optional[str]:
        res = self.client.storage.from_(self.bucket).create_signed_url(path, self.ttl)
        if isinstance(res, dict):
            return res.get("signedURL") or res.get("signedUrl") or res.get("signed_url")
        return None

    def _upload(self, path: str, data: bytes, content_type: str) -> None:
        self.client.storage.from_(self.bucket).upload(
            path, data, {"content-type": content_type, "upsert": "true"}
        )

    # --- api ---
    def store(
        self,
        *,
        user_id: str,
        image_id: str,
        svg: str,
        image_bytes: bytes,
        fmt: str,
        prompt: str,
        thumb_bytes: Optional[bytes] = None,
        metadata: Optional[dict] = None,
    ) -> dict:
        base = f"{user_id}/{image_id}"
        svg_path = f"{base}.svg"
        img_path = f"{base}.{fmt}"
        thumb_path = f"{base}.thumb.png"

        self._upload(svg_path, svg.encode("utf-8"), "image/svg+xml")
        self._upload(
            img_path, image_bytes, MIME_BY_FORMAT.get(fmt, "application/octet-stream")
        )
        if thumb_bytes is not None:
            self._upload(thumb_path, thumb_bytes, "image/png")
        if metadata is not None:
            import json

            self._upload(
                f"{base}.metadata.json",
                json.dumps(metadata, ensure_ascii=False).encode("utf-8"),
                "application/json",
            )

        self.client.table("thumbnails").insert(
            {
                "id": image_id,
                "user_id": user_id,
                "prompt": prompt,
                "storage_path": img_path,
            }
        ).execute()

        return {
            "svg_url": self._signed_url(svg_path),
            "png_url": self._signed_url(img_path),
            "thumb_url": self._signed_url(thumb_path) if thumb_bytes is not None else None,
        }

    def get(self, image_id: str, access_token: str) -> Optional[dict]:
        user_id = self.verify_user(access_token)
        res = (
            self.client.table("thumbnails")
            .select("*")
            .eq("id", image_id)
            .eq("user_id", user_id)
            .limit(1)
            .execute()
        )
        rows = res.data or []
        if not rows:
            return None
        row = rows[0]
        img_path = row["storage_path"]
        stem = img_path.rsplit(".", 1)[0]
        return {
            "job_id": row["id"],
            "status": "completed",
            "png_url": self._signed_url(img_path),
            "svg_url": self._signed_url(stem + ".svg"),
            "thumb_url": self._signed_url(stem + ".thumb.png"),
        }
