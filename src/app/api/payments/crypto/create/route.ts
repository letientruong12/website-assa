import { NextResponse } from "next/server";
import crypto from "crypto";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { createNowpaymentsInvoice } from "@/lib/nowpayments";

export const runtime = "nodejs";

export async function POST() {
  const apiKey = process.env.NOWPAYMENTS_API_KEY;
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

  if (!apiKey) {
    return NextResponse.json({ error: "NOWPayments not configured (NOWPAYMENTS_API_KEY)" }, { status: 500 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orderId = crypto.randomUUID();
  const priceUsd = Number(process.env.NOWPAYMENTS_PRICE_USD) || 10;

  const admin = createServiceRoleClient();
  const { error: insErr } = await admin.from("transactions").insert({
    user_id: user.id,
    amount_cents: Math.round(priceUsd * 100),
    currency: "usd",
    status: "pending",
    description: "NOWPayments crypto invoice",
    payment_provider: "crypto_nowpayments",
    provider_reference: orderId,
  });
  if (insErr) {
    return NextResponse.json({ error: insErr.message }, { status: 500 });
  }

  const inv = await createNowpaymentsInvoice({
    apiKey,
    priceAmount: priceUsd,
    priceCurrency: "usd",
    orderId,
    orderDescription: "WebsiteAI Pro (monthly)",
    ipnCallbackUrl: `${appUrl}/api/payments/crypto/ipn`,
    successUrl: `${appUrl}/settings/billing?crypto=success`,
    cancelUrl: `${appUrl}/settings/billing?crypto=cancel`,
  });

  if (inv.error || !inv.invoice_url) {
    await admin.from("transactions").delete().eq("provider_reference", orderId);
    return NextResponse.json({ error: inv.error ?? "No invoice URL" }, { status: 502 });
  }

  if (inv.id) {
    await admin.from("transactions").update({ description: `NOWPayments invoice ${inv.id}` }).eq("provider_reference", orderId);
  }

  return NextResponse.json({ url: inv.invoice_url });
}
