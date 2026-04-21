import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { buildVnpayPaymentUrl } from "@/lib/vnpay";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const tmn = process.env.VNPAY_TMN_CODE;
  const secret = process.env.VNPAY_HASH_SECRET;
  const baseUrl = process.env.VNPAY_PAYMENT_URL ?? "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

  if (!tmn || !secret) {
    return NextResponse.json({ error: "VNPay not configured (VNPAY_TMN_CODE / VNPAY_HASH_SECRET)" }, { status: 500 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const amountVnd = Math.max(1000, Number(process.env.VNPAY_DEFAULT_AMOUNT_VND) || 250000);
  const txnRef = crypto.randomUUID().replace(/-/g, "").slice(0, 24);

  const admin = createServiceRoleClient();
  const { error: insErr } = await admin.from("transactions").insert({
    user_id: user.id,
    amount_cents: amountVnd,
    currency: "vnd",
    status: "pending",
    description: "VNPay Pro subscription",
    payment_provider: "vnpay",
    provider_reference: txnRef,
  });
  if (insErr) {
    return NextResponse.json({ error: insErr.message }, { status: 500 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "127.0.0.1";

  const cookie = request.headers.get("cookie") ?? "";
  const locale = cookie.includes("NEXT_LOCALE=en") ? "en" : "vn";

  const payUrl = buildVnpayPaymentUrl({
    baseUrl,
    tmnCode: tmn,
    hashSecret: secret,
    amountVnd,
    txnRef,
    orderInfo: `WebsiteAI Pro ${txnRef.slice(0, 12)}`,
    returnUrl: `${appUrl}/api/payments/vnpay/return`,
    ipAddr: ip,
    locale: locale === "en" ? "en" : "vn",
  });

  return NextResponse.json({ url: payUrl });
}
