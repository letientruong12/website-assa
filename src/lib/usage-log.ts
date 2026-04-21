import { createServiceRoleClient } from "@/lib/supabase/server";

export async function insertUsageLog(payload: {
  userId: string | null;
  route: string;
  model?: string;
  tokensIn?: number;
  tokensOut?: number;
  durationMs?: number;
  ok: boolean;
  errorMessage?: string;
}) {
  try {
    const svc = createServiceRoleClient();
    await svc.from("usage_logs").insert({
      user_id: payload.userId,
      route: payload.route,
      model: payload.model ?? null,
      tokens_in: payload.tokensIn ?? null,
      tokens_out: payload.tokensOut ?? null,
      duration_ms: payload.durationMs ?? null,
      ok: payload.ok,
      error_message: payload.errorMessage ? payload.errorMessage.slice(0, 4000) : null,
    });
  } catch (e) {
    console.error("usage_logs insert failed", e);
  }
}
