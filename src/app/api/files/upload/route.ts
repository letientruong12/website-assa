import { NextResponse } from "next/server";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { extractTextFromBuffer } from "@/lib/extract-file";
import { assertCanUseAI } from "@/lib/quota";
import { accessDeniedResponse } from "@/lib/access-response";
import { randomUUID } from "crypto";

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

  const form = await request.formData();
  const file = form.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const sizeBytes = buf.length;
  const mime = file.type || "application/octet-stream";
  let extracted: string;
  try {
    extracted = await extractTextFromBuffer(buf, mime, file.name);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Extract failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const admin = createServiceRoleClient();
  const path = `${user.id}/${randomUUID()}-${file.name.replace(/[^\w.-]/g, "_")}`;

  const { error: upErr } = await admin.storage.from("documents").upload(path, buf, {
    contentType: mime,
    upsert: false,
  });
  if (upErr) {
    return NextResponse.json(
      { error: upErr.message, hint: "Tạo bucket 'documents' (private) trong Supabase Storage." },
      { status: 500 },
    );
  }

  const { data: doc, error: insErr } = await admin
    .from("documents")
    .insert({
      user_id: user.id,
      storage_path: path,
      filename: file.name,
      mime_type: mime,
      extracted_text: extracted,
      file_size_bytes: sizeBytes,
    })
    .select("id")
    .single();

  if (insErr || !doc) {
    return NextResponse.json({ error: insErr?.message ?? "Insert failed" }, { status: 500 });
  }

  return NextResponse.json({ id: doc.id, filename: file.name });
}
