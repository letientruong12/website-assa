import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import * as XLSX from "xlsx";

const MAX_CHARS = 400_000;

export async function extractTextFromBuffer(
  buffer: Buffer,
  mimeType: string,
  filename: string,
): Promise<string> {
  const lower = filename.toLowerCase();

  if (mimeType === "application/pdf" || lower.endsWith(".pdf")) {
    const parser = new PDFParse({ data: buffer });
    try {
      const data = await parser.getText();
      return truncate(data.text);
    } finally {
      await parser.destroy();
    }
  }

  if (
    mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    lower.endsWith(".docx")
  ) {
    const { value } = await mammoth.extractRawText({ buffer });
    return truncate(value);
  }

  if (
    mimeType === "application/vnd.ms-excel" ||
    mimeType ===
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
    lower.endsWith(".xlsx") ||
    lower.endsWith(".xls") ||
    lower.endsWith(".csv")
  ) {
    const wb = XLSX.read(buffer, { type: "buffer" });
    const first = wb.SheetNames[0];
    if (!first) return "";
    const sheet = wb.Sheets[first];
    const csv = XLSX.utils.sheet_to_csv(sheet);
    return truncate(csv);
  }

  if (mimeType.startsWith("text/") || lower.endsWith(".txt") || lower.endsWith(".md")) {
    return truncate(buffer.toString("utf-8"));
  }

  // Ảnh: không trích text ở đây — dùng multimodal trong chat
  if (mimeType.startsWith("image/")) {
    return `[File ảnh: ${filename} — nội dung sẽ được AI đọc trực tiếp khi chat.]`;
  }

  throw new Error(`Định dạng chưa hỗ trợ trích text: ${mimeType || filename}`);
}

function truncate(s: string) {
  if (s.length <= MAX_CHARS) return s.trim();
  return `${s.slice(0, MAX_CHARS).trim()}\n\n[... đã cắt bớt do quá dài]`;
}
