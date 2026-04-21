import { NextResponse, type NextRequest } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { verifyVnpayCallback } from "@/lib/vnpay";
import { activateProSubscription } from "@/lib/subscription";

export const runtime = "nodejs";

/** IPN server-to-server — VNPay gọi GET với query giống return */
export async function GET(request: NextRequest) {
  const secret = process.env.VNPAY_HASH_SECRET;
  if (!secret) {
    return new NextResponse("RspCode=99&Message=Config", { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }

  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const { ok } = verifyVnpayCallback(params, secret);
  if (!ok) {
    return new NextResponse("RspCode=97&Message=Invalid signature", { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }

  const code = params.vnp_ResponseCode;
  const txnRef = params.vnp_TxnRef;
  if (!txnRef) {
    return new NextResponse("RspCode=01&Message=Missing txn", { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }

  const admin = createServiceRoleClient();
  const { data: tx } = await admin
    .from("transactions")
    .select("id,user_id,amount_cents,status")
    .eq("provider_reference", txnRef)
    .eq("payment_provider", "vnpay")
    .maybeSingle();

  if (!tx) {
    return new NextResponse("RspCode=01&Message=Not found", { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }

  const vnpAmount = Number(params.vnp_Amount);
  if (Number.isFinite(vnpAmount) && Number(tx.amount_cents) * 100 !== vnpAmount) {
    return new NextResponse("RspCode=04&Message=Wrong amount", { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }

  if (code === "00") {
    if (tx.status === "complete") {
      return new NextResponse("RspCode=00&Message=Confirm", { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }
    await activateProSubscription(tx.user_id as string);
    await admin
      .from("transactions")
      .update({ status: "complete", description: "VNPay IPN success" })
      .eq("id", tx.id);
    return new NextResponse("RspCode=00&Message=Confirm", { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }

  await admin.from("transactions").update({ status: "failed" }).eq("id", tx.id);
  return new NextResponse("RspCode=00&Message=Confirm", { status: 200, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
