"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hint } from "@/components/ui/hint";
import { toast } from "sonner";

export function BillingClient({ labels }: { labels: Record<string, string> }) {
  const sp = useSearchParams();
  const [loading, setLoading] = useState<null | "stripe" | "vnpay" | "crypto">(null);
  const l = labels;

  useEffect(() => {
    const vnp = sp.get("vnpay");
    const cr = sp.get("crypto");
    if (vnp === "success") toast.success("VNPay: payment successful — Pro activated.");
    if (vnp === "failed" || vnp === "invalid") toast.error("VNPay: payment not completed.");
    if (cr === "success") toast.success("Crypto payment recorded — Pro may take a minute to activate.");
    if (cr === "cancel") toast.message("Crypto checkout cancelled.");
  }, [sp]);

  async function payStripe() {
    setLoading("stripe");
    const res = await fetch("/api/billing/checkout", { method: "POST" });
    setLoading(null);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      toast.error((j.error as string) ?? "Stripe error");
      return;
    }
    const j = await res.json();
    if (j.url) window.location.href = j.url as string;
  }

  async function payVnpay() {
    setLoading("vnpay");
    const res = await fetch("/api/payments/vnpay/create", { method: "POST" });
    setLoading(null);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      toast.error((j.error as string) ?? "VNPay error");
      return;
    }
    const j = await res.json();
    if (j.url) window.location.href = j.url as string;
  }

  async function payCrypto() {
    setLoading("crypto");
    const res = await fetch("/api/payments/crypto/create", { method: "POST" });
    setLoading(null);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      toast.error((j.error as string) ?? "Crypto error");
      return;
    }
    const j = await res.json();
    if (j.url) window.location.href = j.url as string;
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">{l.title}</h1>
        <Hint variant="tip" className="mt-3">
          {l.hintStripe}
        </Hint>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{l.cardStripeTitle}</CardTitle>
          <CardDescription className="leading-relaxed text-muted-foreground">
            {l.cardStripeDesc}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => void payStripe()} disabled={!!loading}>
            {loading === "stripe" ? l.loading : l.btnStripe}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{l.cardVnpayTitle}</CardTitle>
          <CardDescription className="leading-relaxed text-muted-foreground">
            {l.cardVnpayDesc}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Hint variant="info" className="mb-3 text-sm">
            {l.hintVnpay}
          </Hint>
          <Button variant="secondary" onClick={() => void payVnpay()} disabled={!!loading}>
            {loading === "vnpay" ? l.loading : l.btnVnpay}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{l.cardCryptoTitle}</CardTitle>
          <CardDescription className="leading-relaxed text-muted-foreground">
            {l.cardCryptoDesc}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Hint variant="success" className="mb-3 text-sm">
            {l.hintCrypto}
          </Hint>
          <Button variant="outline" onClick={() => void payCrypto()} disabled={!!loading}>
            {loading === "crypto" ? l.loading : l.btnCrypto}
          </Button>
        </CardContent>
      </Card>

      <Hint variant="info" className="text-sm">
        {l.footerInfo}
      </Hint>
    </div>
  );
}
