import { GoogleGenerativeAI } from "@google/generative-ai";

// Tên model theo Google AI (ai.google.dev) — 1.5-* có thể 404 trên API mới
// Ghi đè: GEMINI_FLASH_MODEL, GEMINI_PRO_MODEL trong .env.local
const flashModel = process.env.GEMINI_FLASH_MODEL ?? "gemini-2.0-flash";
/** Tài liệu dài: có thể đặt GEMINI_PRO_MODEL=gemini-2.5-flash hoặc gemini-2.5-pro */
const proModel = process.env.GEMINI_PRO_MODEL ?? "gemini-2.0-flash";

export function getGeminiFlashModelName() {
  return flashModel;
}

export function getGeminiProModelName() {
  return proModel;
}

function getGenAI() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  return new GoogleGenerativeAI(key);
}

export async function generateText(options: {
  system?: string;
  user: string;
  usePro?: boolean;
}) {
  const genAI = getGenAI();
  const modelName = options.usePro ? proModel : flashModel;
  const model = genAI.getGenerativeModel({
    model: modelName,
    ...(options.system ? { systemInstruction: options.system } : {}),
  });

  const result = await model.generateContent(options.user);
  const text = result.response.text();
  const usage = result.response.usageMetadata;
  const tokens =
    (usage?.totalTokenCount ?? Math.ceil(text.length / 4)) || 0;
  return { text, tokens };
}

export async function generateMultimodal(options: {
  system?: string;
  parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }>;
}) {
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({
    model: flashModel,
    ...(options.system ? { systemInstruction: options.system } : {}),
  });
  const userParts: Array<
    { text: string } | { inlineData: { mimeType: string; data: string } }
  > = [];
  for (const p of options.parts) {
    if (p.text) userParts.push({ text: p.text });
    if (p.inlineData) userParts.push({ inlineData: p.inlineData });
  }
  const result = await model.generateContent({
    contents: [{ role: "user", parts: userParts }],
  });
  const text = result.response.text();
  const usage = result.response.usageMetadata;
  const tokens =
    (usage?.totalTokenCount ?? Math.ceil(text.length / 4)) || 0;
  return { text, tokens };
}
