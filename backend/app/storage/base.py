"""Storage interface — where rendered files and their metadata live."""
from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Optional


class Storage(ABC):
    @abstractmethod
    def verify_user(self, access_token: str) -> str:
        """Validate the access token and return the user id."""
        raise NotImplementedError

    @abstractmethod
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
        """Persist svg + raster (+ thumb/metadata) and a DB row.

        Returns a dict with signed URLs: svg_url, png_url, thumb_url.
        """
        raise NotImplementedError

    @abstractmethod
    def get(self, image_id: str, access_token: str) -> Optional[dict]:
        """Fetch a stored image's metadata for the owning user."""
        raise NotImplementedError
