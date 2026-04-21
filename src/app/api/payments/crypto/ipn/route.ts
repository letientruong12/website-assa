import crypto from "crypto";
import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { activateProSubscription } from "@/lib/subscription";

export const runtime = "nodejs";

/** NOWPayments IPN — https://documenter.getpostman.com/view/7907941/T1LJjU52 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const orderId = typeof body.order_id === "string" ? body.order_id : null;
  const paymentStatus = typeof body.payment_status === "string" ? body.payment_status : "";
  const invoiceId = typeof body.invoice_id === "string" ? body.invoice_id : null;

  if (!orderId) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  /** Bổ sung xác thực chữ ký theo tài liệu NOWPayments khi deploy production */
  const secret = process.env.NOWPAYMENTS_IPN_SECRET;
  const sig = request.headers.get("x-nowpayments-sig");
  if (secret && sig) {
    const raw = JSON.stringify(body);
    const h = crypto.createHmac("sha512", secret).update(raw).digest("hex");
    if (h !== sig) {
      console.warn("[NOWPayments IPN] signature mismatch — kiểm tra NOWPAYMENTS_IPN_SECRET và format body");
    }
  }

  const done = paymentStatus === "finished" || paymentStatus === "confirmed" || paymentStatus === "partially_paid";
  if (!done) {
    return NextResponse.json({ ok: true });
  }

  const admin = createServiceRoleClient();
  const { data: tx } = await admin
    .from("transactions")
    .select("id,user_id,status")
    .eq("provider_reference", orderId)
    .eq("payment_provider", "crypto_nowpayments")
    .maybeSingle();

  if (!tx) {
    return NextResponse.json({ ok: true });
  }

  if (tx.status !== "complete") {
    await activateProSubscription(tx.user_id as string);
    await admin
      .from("transactions")
      .update({
        status: "complete",
        description: invoiceId ? `NOWPayments ${invoiceId}` : "NOWPayments paid",
      })
      .eq("id", tx.id);
  }

  return NextResponse.json({ ok: true });
}
