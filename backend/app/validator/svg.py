"""SVG output contract: extract the SVG from raw model output, then validate
and reject anything unsafe."""
from __future__ import annotations

import re
from xml.etree import ElementTree as ET


class SvgValidationError(Exception):
    """Raised when model output is not a valid / safe SVG."""


_FENCE = re.compile(r"```[a-zA-Z]*")
_FORBIDDEN = re.compile(
    r"<\s*(script|foreignObject|iframe)\b"  # dangerous elements
    r"|javascript:"  # js url
    r"|\son\w+\s*=",  # event handlers (onload, onclick, ...)
    re.IGNORECASE,
)
_EXTERNAL_URL = re.compile(r"(?:href|src)\s*=\s*[\"']?\s*https?://", re.IGNORECASE)


def extract_svg(text: str) -> str:
    """Pull the <svg>...</svg> block out of raw output, stripping code fences."""
    cleaned = _FENCE.sub("", text).strip()
    start = cleaned.find("<svg")
    end = cleaned.rfind("</svg>")
    if start == -1 or end == -1:
        raise SvgValidationError("No <svg> element found in output")
    return cleaned[start : end + len("</svg>")]


def validate(svg: str) -> str:
    """Validate structure and safety; returns the svg unchanged if it passes."""
    if _FORBIDDEN.search(svg):
        raise SvgValidationError("Forbidden element or event handler detected")
    if _EXTERNAL_URL.search(svg):
        raise SvgValidationError("External URL reference is not allowed")

    try:
        root = ET.fromstring(svg)
    except ET.ParseError as exc:
        raise SvgValidationError(f"Invalid XML: {exc}") from exc

    tag = root.tag.split("}")[-1]  # strip namespace
    if tag != "svg":
        raise SvgValidationError("Root element is not <svg>")
    if "viewBox" not in root.attrib:
        raise SvgValidationError("Missing required viewBox attribute")
    return svg
