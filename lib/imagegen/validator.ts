export class SvgValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SvgValidationError";
  }
}

const FENCE = /```[a-zA-Z]*/g;
const FORBIDDEN =
  /<\s*(script|foreignObject|iframe)\b|javascript:|\son\w+\s*=/i;
const EXTERNAL_URL = /(?:href|src)\s*=\s*["']?\s*https?:\/\//i;

/** Pull the <svg>...</svg> block out of raw output, stripping code fences. */
export function extractSvg(text: string): string {
  const cleaned = text.replace(FENCE, "").trim();
  const start = cleaned.indexOf("<svg");
  const end = cleaned.lastIndexOf("</svg>");
  if (start === -1 || end === -1) {
    throw new SvgValidationError("No <svg> element found in output");
  }
  return cleaned.slice(start, end + "</svg>".length);
}

/** Structural + safety checks. Returns the svg unchanged if it passes. */
export function validateSvg(svg: string): string {
  if (FORBIDDEN.test(svg)) {
    throw new SvgValidationError("Forbidden element or event handler detected");
  }
  if (EXTERNAL_URL.test(svg)) {
    throw new SvgValidationError("External URL reference is not allowed");
  }
  if (!/^<svg[\s>]/.test(svg.trim())) {
    throw new SvgValidationError("Root element is not <svg>");
  }
  if (!/viewBox\s*=/.test(svg)) {
    throw new SvgValidationError("Missing required viewBox attribute");
  }
  return svg;
}
