"""Local SVG cache keyed by SHA256 of the prompt + params.

Identical requests skip the Claude CLI call entirely.
"""
from __future__ import annotations

import hashlib
import os
from typing import Optional


class SvgCache:
    def __init__(self, cache_dir: str):
        self.dir = cache_dir
        os.makedirs(self.dir, exist_ok=True)

    @staticmethod
    def key(*parts: object) -> str:
        raw = "|".join("" if p is None else str(p) for p in parts)
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()

    def _path(self, key: str) -> str:
        return os.path.join(self.dir, f"{key}.svg")

    def get(self, key: str) -> Optional[str]:
        path = self._path(key)
        if not os.path.exists(path):
            return None
        with open(path, "r", encoding="utf-8") as fh:
            return fh.read()

    def put(self, key: str, svg: str) -> None:
        with open(self._path(key), "w", encoding="utf-8") as fh:
            fh.write(svg)
