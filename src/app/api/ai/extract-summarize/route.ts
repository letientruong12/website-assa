import { NextResponse } from "next/server";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { generateText, getGeminiFlashModelName, getGeminiProModelName } from "@/lib/gemini";
import { nextResponseFromGeminiError } from "@/lib/gemini-http";
import { accessDeniedResponse } from "@/lib/access-response";
import { insertUsageLog } from "@/lib/usage-log";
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
  const documentId = body.documentId as string;
  const preset = (body.preset as string) || "summary5";

  if (!documentId) {
    return NextResponse.json({ error: "documentId required" }, { status: 400 });
  }

  const admin = createServiceRoleClient();
  const { data: doc } = await admin
    .from("documents")
    .select("*")
    .eq("id", documentId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!doc?.extracted_text) {
    return NextResponse.json({ error: "Không có nội dung text cho file này" }, { status: 400 });
  }

  const prompts: Record<string, string> = {
    summary5:
      "Tóm tắt nội dung sau trong đúng 5 gạch đầu dòng, mỗi dòng ngắn gọn.",
    paymentTerms:
      "Trích xuất và liệt kê các điều khoản liên quan đến thanh toán, giá, hạn thanh toán (nếu có).",
  };

  const userPrompt = `${prompts[preset] ?? prompts.summary5}\n\n---\n${doc.extracted_text.slice(0, 100_000)}`;

  let text: string;
  let tokens: number;
  const usePro = doc.extracted_text.length > 20_000;
  const modelName = usePro ? getGeminiProModelName() : getGeminiFlashModelName();
  const t0 = Date.now();
  try {
    const r = await generateText({
      system: "Bạn là trợ lý phân tích tài liệu. Trả lời súc tích bằng tiếng Việt.",
      user: userPrompt,
      usePro,
    });
    text = r.text;
    tokens = r.tokens;
    await insertUsageLog({
      userId: user.id,
      route: "extract-summarize",
      model: modelName,
      tokensOut: tokens,
      durationMs: Date.now() - t0,
      ok: true,
    });
  } catch (e) {
    await insertUsageLog({
      userId: user.id,
      route: "extract-summarize",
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

  await recordAIUsage(user.id, tokens, access.profile as Profile);

  return NextResponse.json({ text, tokens });
}
