import { NextResponse, type NextRequest } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { verifyVnpayCallback } from "@/lib/vnpay";
import { activateProSubscription } from "@/lib/subscription";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const secret = process.env.VNPAY_HASH_SECRET;
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  if (!secret) {
    return NextResponse.redirect(`${appUrl}/settings/billing?vnpay=config`);
  }

  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const { ok } = verifyVnpayCallback(params, secret);
  if (!ok) {
    return NextResponse.redirect(`${appUrl}/settings/billing?vnpay=invalid`);
  }

  const code = params.vnp_ResponseCode;
  const txnRef = params.vnp_TxnRef;
  if (!txnRef) {
    return NextResponse.redirect(`${appUrl}/settings/billing?vnpay=error`);
  }

  const admin = createServiceRoleClient();
  const { data: tx } = await admin
    .from("transactions")
    .select("id,user_id,amount_cents,status")
    .eq("provider_reference", txnRef)
    .eq("payment_provider", "vnpay")
    .maybeSingle();

  if (!tx) {
    return NextResponse.redirect(`${appUrl}/settings/billing?vnpay=notfound`);
  }

  const vnpAmount = Number(params.vnp_Amount);
  if (Number.isFinite(vnpAmount) && Number(tx.amount_cents) * 100 !== vnpAmount) {
    return NextResponse.redirect(`${appUrl}/settings/billing?vnpay=amount`);
  }

  if (code === "00") {
    if (tx.status !== "complete") {
      await activateProSubscription(tx.user_id as string);
      await admin
        .from("transactions")
        .update({ status: "complete", description: "VNPay payment success" })
        .eq("id", tx.id);
    }
    return NextResponse.redirect(`${appUrl}/settings/billing?vnpay=success`);
  }

  await admin.from("transactions").update({ status: "failed" }).eq("id", tx.id);
  return NextResponse.redirect(`${appUrl}/settings/billing?vnpay=failed`);
}
