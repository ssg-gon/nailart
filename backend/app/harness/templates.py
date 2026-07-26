"""Tiny {{variable}} template renderer — no external template engine."""
from __future__ import annotations

import os
import re
from typing import Mapping

_VAR = re.compile(r"{{\s*(\w+)\s*}}")


def render_template(text: str, values: Mapping[str, object]) -> str:
    """Replace {{ key }} occurrences with values[key] (missing -> empty)."""
    return _VAR.sub(lambda m: str(values.get(m.group(1)) or ""), text)


def load_template(template_dir: str, name: str) -> str:
    with open(os.path.join(template_dir, name), "r", encoding="utf-8") as fh:
        return fh.read()
