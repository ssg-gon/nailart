import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateThumbnail } from "@/lib/imagegen/pipeline";
import { SvgValidationError } from "@/lib/imagegen/validator";
import { GeneratorError } from "@/lib/imagegen/generator";
import { RenderError } from "@/lib/imagegen/renderer";
import type { GenerateRequest, ImageFormat, Provider } from "@/lib/imagegen/types";

// Needs Node (child_process, fs, sharp); generation can be slow.
export const runtime = "nodejs";
export const maxDuration = 300;

const FORMATS = new Set<ImageFormat>(["png", "webp"]);

function clampInt(v: unknown, fallback: number, lo: number, hi: number): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(hi, Math.max(lo, Math.round(n)));
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    // empty → validation below
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) {
    return NextResponse.json({ error: "프롬프트를 입력해 주세요." }, { status: 400 });
  }

  const format: ImageFormat =
    typeof body.format === "string" && FORMATS.has(body.format as ImageFormat)
      ? (body.format as ImageFormat)
      : "png";

  const provider: Provider =
    body.provider === "antigravity" ? "antigravity" : "claude";

  const req: GenerateRequest = {
    prompt,
    width: clampInt(body.width, 1024, 16, 4096),
    height: clampInt(body.height, 1024, 16, 4096),
    format,
    style: typeof body.style === "string" ? body.style : undefined,
    background: typeof body.background === "string" ? body.background : "transparent",
    provider,
  };

  console.log(
    `[imagegen] POST /api/generate user=${user.id} prompt="${req.prompt.slice(0, 60)}"`,
  );

  try {
    const result = await generateThumbnail(supabase, user.id, req);
    console.log(`[imagegen] done job=${result.job_id} in ${result.elapsed_ms}ms`);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[imagegen] request failed:", err);
    if (err instanceof SvgValidationError) {
      return NextResponse.json({ error: `SVG 생성 실패: ${err.message}` }, { status: 422 });
    }
    if (err instanceof GeneratorError) {
      return NextResponse.json({ error: `생성기 오류: ${err.message}` }, { status: 502 });
    }
    if (err instanceof RenderError) {
      return NextResponse.json({ error: `렌더 오류: ${err.message}` }, { status: 500 });
    }
    const message = err instanceof Error ? err.message : "썸네일 생성에 실패했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
