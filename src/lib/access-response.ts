import { NextResponse } from "next/server";
import type { AccessResult } from "@/lib/quota";

export function accessDeniedResponse(access: Extract<AccessResult, { ok: false }>) {
  if (access.reason === "banned") {
    return NextResponse.json(
      { error: "banned", message: "Tài khoản đã bị khóa. Liên hệ hỗ trợ." },
      { status: 403 },
    );
  }
  return NextResponse.json(
    { error: "upgrade_required", reason: access.reason },
    { status: 402 },
  );
}
