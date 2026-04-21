import { NextResponse } from "next/server";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { generateMultimodal, generateText, getGeminiFlashModelName, getGeminiProModelName } from "@/lib/gemini";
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
  const message = body.message as string;
  const chatId = body.chatId as string | undefined;

  if (!documentId || !message?.trim()) {
    return NextResponse.json({ error: "documentId và message là bắt buộc" }, { status: 400 });
  }

  const admin = createServiceRoleClient();
  const { data: doc, error: docErr } = await admin
    .from("documents")
    .select("*")
    .eq("id", documentId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (docErr || !doc) {
    return NextResponse.json({ error: "Không tìm thấy tài liệu" }, { status: 404 });
  }

  let activeChatId = chatId;
  if (!activeChatId) {
    const { data: chat, error: cErr } = await admin
      .from("doc_chats")
      .insert({
        user_id: user.id,
        document_id: documentId,
        title: message.slice(0, 80),
      })
      .select("id")
      .single();
    if (cErr || !chat) {
      return NextResponse.json({ error: cErr?.message }, { status: 500 });
    }
    activeChatId = chat.id;
  }

  const system = `Bạn là trợ lý tài liệu. Chỉ trả lời dựa trên NGỮ CẢNH sau. Nếu không có trong ngữ cảnh, hãy nói rõ là không thấy trong file.
---
NGỮ CẢNH:
${doc.extracted_text || "(Không có text — file có thể là ảnh; hãy mô tả nếu được cung cấp ảnh.)"}
---`;

  let reply: string;
  let tokens: number;

  const isImage = doc.mime_type.startsWith("image/");
  const t0 = Date.now();
  let modelName = getGeminiFlashModelName();

  try {
    if (isImage) {
      const { data: fileData, error: dlErr } = await admin.storage.from("documents").download(doc.storage_path);
      if (dlErr || !fileData) {
        return NextResponse.json({ error: "Không đọc được file từ storage" }, { status: 500 });
      }
      const b64 = Buffer.from(await fileData.arrayBuffer()).toString("base64");
      modelName = getGeminiFlashModelName();
      const r = await generateMultimodal({
        system,
        parts: [
          { text: `Câu hỏi của người dùng: ${message}` },
          { inlineData: { mimeType: doc.mime_type, data: b64 } },
        ],
      });
      reply = r.text;
      tokens = r.tokens;
    } else {
      const usePro = (doc.extracted_text?.length ?? 0) > 20_000;
      modelName = usePro ? getGeminiProModelName() : getGeminiFlashModelName();
      const r = await generateText({
        system,
        user: message,
        usePro,
      });
      reply = r.text;
      tokens = r.tokens;
    }
    await insertUsageLog({
      userId: user.id,
      route: "chat-document",
      model: modelName,
      tokensOut: tokens,
      durationMs: Date.now() - t0,
      ok: true,
    });
  } catch (e) {
    await insertUsageLog({
      userId: user.id,
      route: "chat-document",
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

  await admin.from("doc_messages").insert([
    { chat_id: activeChatId, role: "user", content: message, tokens_used: 0 },
    { chat_id: activeChatId, role: "assistant", content: reply, tokens_used: tokens },
  ]);

  await recordAIUsage(user.id, tokens, access.profile as Profile);

  return NextResponse.json({ chatId: activeChatId, reply, tokens });
}
