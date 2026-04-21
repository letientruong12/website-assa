import { NextResponse } from "next/server";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { generateText, getGeminiFlashModelName } from "@/lib/gemini";
import { nextResponseFromGeminiError } from "@/lib/gemini-http";
import { accessDeniedResponse } from "@/lib/access-response";
import { insertUsageLog } from "@/lib/usage-log";
import { buildSystemPromptForTemplate } from "@/lib/prompt-templates";
import { assertCanUseAI, recordAIUsage } from "@/lib/quota";
import type { Profile } from "@/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const access = await assertCanUseAI(user.id);
  if (!access.ok) {
    return accessDeniedResponse(access);
  }

  const body = await request.json();
  const slug = body.slug as string;
  const inputs = (body.inputs ?? {}) as Record<string, string>;

  if (!slug) {
    return NextResponse.json({ error: "slug required" }, { status: 400 });
  }

  const system = buildSystemPromptForTemplate(slug, inputs);
  const userLine = `Sinh nội dung theo yêu cầu.`;

  let text: string;
  let tokens: number;
  const t0 = Date.now();
  const modelName = getGeminiFlashModelName();
  try {
    const r = await generateText({
      system,
      user: userLine,
    });
    text = r.text;
    tokens = r.tokens;
    await insertUsageLog({
      userId: user.id,
      route: "content-generate",
      model: modelName,
      tokensOut: tokens,
      durationMs: Date.now() - t0,
      ok: true,
    });
  } catch (e) {
    await insertUsageLog({
      userId: user.id,
      route: "content-generate",
      model: modelName,
      durationMs: Date.now() - t0,
      ok: false,
      errorMessage: e instanceof Error ? e.message : String(e),
    });
    const res = nextResponseFromGeminiError(e);
    if (res) return res;
    console.error(e);
    return NextResponse.json({ error: "gemini_failed" }, { status: 500 });
  }

  const admin = createServiceRoleClient();
  await admin.from("content_generations").insert({
    user_id: user.id,
    prompt_slug: slug,
    inputs,
    output_html: text,
  });

  await recordAIUsage(user.id, tokens, access.profile as Profile);

  return NextResponse.json({ html: text, tokens });
}
