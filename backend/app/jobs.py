"""Job directories.

Each generation is a self-contained folder holding its input, the exact prompt,
the SVG Claude produced, rendered rasters, metadata and a log — so any job can be
inspected or replayed on its own.

    .jobs/job-<id>/
        input.json      original request
        prompt.md       exact prompt handed to Claude
        out.svg         Claude's output file (the IR)
        render.<fmt>    CairoSVG raster
        thumb.png       small preview
        metadata.json   title / style / palette
        log.txt         worker log
"""
from __future__ import annotations

import json
import os
from typing import Any


class JobDirectory:
    def __init__(self, root: str, job_id: str):
        self.job_id = job_id
        self.dir = os.path.join(root, f"job-{job_id}")

    def create(self) -> "JobDirectory":
        os.makedirs(self.dir, exist_ok=True)
        return self

    def path(self, name: str) -> str:
        return os.path.join(self.dir, name)

    # --- writers ---
    def write_text(self, name: str, text: str) -> str:
        p = self.path(name)
        with open(p, "w", encoding="utf-8") as fh:
            fh.write(text)
        return p

    def write_bytes(self, name: str, data: bytes) -> str:
        p = self.path(name)
        with open(p, "wb") as fh:
            fh.write(data)
        return p

    def write_json(self, name: str, obj: Any) -> str:
        return self.write_text(name, json.dumps(obj, ensure_ascii=False, indent=2))

    def append_log(self, message: str) -> None:
        with open(self.path("log.txt"), "a", encoding="utf-8") as fh:
            fh.write(message.rstrip() + "\n")

    # --- readers ---
    def read_text(self, name: str) -> str:
        with open(self.path(name), "r", encoding="utf-8") as fh:
            return fh.read()

    def exists(self, name: str) -> bool:
        return os.path.exists(self.path(name))


class JobStore:
    def __init__(self, root: str):
        self.root = root
        os.makedirs(self.root, exist_ok=True)

    def new(self, job_id: str) -> JobDirectory:
        return JobDirectory(self.root, job_id).create()
