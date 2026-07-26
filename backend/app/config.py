"""Runtime configuration, read from environment variables."""
from __future__ import annotations

import os
from dataclasses import dataclass

_BACKEND_ROOT = os.path.dirname(os.path.dirname(__file__))


@dataclass(frozen=True)
class Settings:
    # Supabase
    supabase_url: str = os.getenv("SUPABASE_URL", "")
    supabase_service_role_key: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
    thumbnails_bucket: str = os.getenv("THUMBNAILS_BUCKET", "thumbnails")
    signed_url_ttl: int = int(os.getenv("SIGNED_URL_TTL", "3600"))

    # Claude CLI — runs in the job dir and writes out.svg (file output, not stdout).
    claude_bin: str = os.getenv("CLAUDE_CLI_BIN", "claude")
    claude_model: str = os.getenv("CLAUDE_MODEL", "")
    claude_timeout: int = int(os.getenv("CLAUDE_TIMEOUT", "180"))
    # Extra CLI args that let Claude write files without interactive prompts.
    claude_extra_args: str = os.getenv(
        "CLAUDE_EXTRA_ARGS", "--permission-mode acceptEdits --allowedTools Write"
    )

    # SVG harness
    template_dir: str = os.getenv("TEMPLATE_DIR", os.path.join(_BACKEND_ROOT, "templates"))
    max_attempts: int = int(os.getenv("SVG_MAX_ATTEMPTS", "3"))

    # Job directories (one per generation; keeps input/prompt/svg/png/log together)
    jobs_dir: str = os.getenv("JOBS_DIR", os.path.join(_BACKEND_ROOT, ".jobs"))
    thumb_size: int = int(os.getenv("THUMB_SIZE", "256"))

    # Local SVG cache (SHA256(prompt+params) -> svg)
    cache_dir: str = os.getenv("CACHE_DIR", os.path.join(_BACKEND_ROOT, ".cache"))


settings = Settings()
