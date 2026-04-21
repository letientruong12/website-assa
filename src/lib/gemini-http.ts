import { NextResponse } from "next/server";

/**
 * Bắt lỗi @google/generative-ai và trả HTTP phù hợp (quota/model).
 * Trả `null` nếu không nhận diện — route tự trả 500.
 */
export function nextResponseFromGeminiError(err: unknown): NextResponse | null {
  const msg = err instanceof Error ? err.message : String(err);

  if (
    /429|Too Many Requests|Quota exceeded|quota exceeded|exceeded your current quota|rate-limit|FreeTier/i.test(
      msg,
    )
  ) {
    return NextResponse.json(
      {
        error: "gemini_quota",
        message:
          "Google Gemini từ chối: hết quota / vượt giới hạn free tier. Bật billing (Google AI Studio / Cloud), đổi API key, thử model khác (GEMINI_FLASH_MODEL trong .env), hoặc đợi vài phút rồi gọi lại.",
      },
      { status: 429 },
    );
  }

  if (/403|Forbidden|denied access|Project has been denied|not been enabled|PERMISSION_DENIED/i.test(msg)) {
    return NextResponse.json(
      {
        error: "gemini_forbidden",
        message:
          "Google trả 403 — project/API key không được phép dùng model này (thường gặp với gemini-2.5-*-lite / preview). Trong .env.local đặt GEMINI_FLASH_MODEL=gemini-2.0-flash (và GEMINI_PRO_MODEL=gemini-2.0-flash), restart server. Hoặc bật billing / kiểm tra quyền model trong Google AI Studio.",
      },
      { status: 403 },
    );
  }

  if (/404.*[Nn]ot [Ff]ound|models\/[^ ]+ is not found|not supported for generateContent/i.test(msg)) {
    return NextResponse.json(
      {
        error: "gemini_model",
        message:
          "Tên model Gemini không còn hợp lệ. Đặt GEMINI_FLASH_MODEL / GEMINI_PRO_MODEL (vd: gemini-2.0-flash) trong .env.local.",
      },
      { status: 502 },
    );
  }

  return null;
}
