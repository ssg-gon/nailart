/** SVG generation prompt (Output Contract). Inlined so it survives bundling. */
export const SVG_TEMPLATE = `You are an SVG asset generator.

# Task
Create a single file named \`out.svg\` in the current directory using the Write tool.
Do NOT print the SVG to stdout. Your only job is to write \`out.svg\`.

# Output Contract (the contents of out.svg)
- Valid SVG, version 1.1.
- A \`viewBox\` attribute is required.
- width={{width}}, height={{height}}.
- Background: {{background}}. If transparent, do NOT draw a background rectangle.
- No embedded bitmaps (\`<image>\`), no external resources, no URLs.
- No \`<script>\`, \`<foreignObject>\`, \`<iframe>\`, and no event-handler attributes.
- No markdown, no comments explaining the file — just the SVG markup inside out.svg.

# Style
{{style}}

# User Request
{{prompt}}
`;

const VAR = /{{\s*(\w+)\s*}}/g;

export function renderTemplate(
  text: string,
  values: Record<string, unknown>,
): string {
  return text.replace(VAR, (_m, key: string) => {
    const v = values[key];
    return v === undefined || v === null ? "" : String(v);
  });
}
