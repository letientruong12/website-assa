import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hint } from "@/components/ui/hint";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types";
import { format } from "@/lib/utils";
import { getLocale, getTranslator } from "@/lib/i18n";

function formatTxAmount(amountCents: number, currency: string | null | undefined, numLocale: string) {
  const c = (currency ?? "usd").toLowerCase();
  if (c === "vnd") {
    return `${Number(amountCents).toLocaleString(numLocale === "en-US" ? "en-US" : "vi-VN")} VND`;
  }
  return `${(amountCents / 100).toFixed(2)} ${(currency ?? "usd").toUpperCase()}`;
}

export default async function DashboardHomePage() {
  const locale = await getLocale();
  const t = getTranslator(locale);
  const numLocale = locale === "en" ? "en-US" : "vi-VN";
  const dateLocale = numLocale;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle();
  const p = profile as Profile | null;

  const { data: txs } = await supabase
    .from("transactions")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const credit = p?.credit_balance ?? 0;
  const name = user?.user_metadata?.full_name as string | undefined;
  const greeting =
    name && String(name).trim() ? `${t("panel.dashboard.greeting")}, ${String(name).trim()}.` : `${t("panel.dashboard.greeting")}.`;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">{t("panel.dashboard.title")}</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{greeting}</p>
        <Hint variant="warm" className="mt-4">
          {t("panel.dashboard.hintMain")}
        </Hint>
      </div>

      <Card className="border-border/80 bg-gradient-to-br from-muted/60 via-card to-card shadow-sm ring-1 ring-border/40">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <p className="font-heading text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {t("panel.dashboard.creditLabel")}
            </p>
            <p className="font-heading text-4xl font-semibold tabular-nums tracking-tight text-foreground sm:text-5xl">
              {credit.toLocaleString(numLocale)}
            </p>
            <Hint variant="info" icon={false} className="py-2 text-xs">
              {t("panel.dashboard.creditHint")}
            </Hint>
          </div>
          <Hint variant="tip" className="max-w-md">
            {t("panel.dashboard.creditTip")}
          </Hint>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("panel.dashboard.planTitle")}</CardTitle>
            <CardDescription className="leading-relaxed text-muted-foreground">
              {t("panel.dashboard.planDesc")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-[15px] leading-relaxed">
            {p?.is_admin ? (
              <p className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm text-foreground">
                {t("panel.dashboard.adminUnlimited")}
              </p>
            ) : null}
            <p>
              <span className="text-muted-foreground">{t("panel.dashboard.statusLabel")}</span>{" "}
              <strong className="font-medium">{p?.subscription_status ?? "—"}</strong>
            </p>
            <p>
              <span className="text-muted-foreground">{t("panel.dashboard.trialEnds")}</span>{" "}
              {p?.trial_ends_at ? format(new Date(p.trial_ends_at), dateLocale) : "—"}
            </p>
            <p>
              <span className="text-muted-foreground">{t("panel.dashboard.trialRequests")}</span>{" "}
              {p?.trial_requests_remaining ?? "—"}
            </p>
            <p className="tabular-nums">
              <span className="text-muted-foreground">{t("panel.dashboard.tokensUsed")}</span>{" "}
              <strong className="font-medium">
                {(p?.tokens_used_this_period ?? 0).toLocaleString(numLocale)} /{" "}
                {(p?.monthly_token_budget ?? 0).toLocaleString(numLocale)}
              </strong>
            </p>
            <Link
              href="/settings/billing"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-1 inline-flex")}
            >
              {t("panel.dashboard.manageBilling")}
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t("panel.dashboard.toolsTitle")}</CardTitle>
            <CardDescription className="leading-relaxed text-muted-foreground">
              {t("panel.dashboard.toolsDesc")}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Link href="/doc-chat" className={cn(buttonVariants({ variant: "secondary" }))}>
              {t("panel.dashboard.toolDocChat")}
            </Link>
            <Link href="/content-gen" className={cn(buttonVariants({ variant: "secondary" }))}>
              {t("panel.dashboard.toolContentGen")}
            </Link>
            <Link href="/settings" className={cn(buttonVariants({ variant: "outline" }))}>
              {t("panel.dashboard.toolSettings")}
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("panel.dashboard.txsTitle")}</CardTitle>
          <CardDescription className="leading-relaxed text-muted-foreground">
            {t("panel.dashboard.txsDesc")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!txs?.length ? (
            <Hint variant="success" icon={false}>
              {t("panel.dashboard.txsEmpty")}
            </Hint>
          ) : (
            <ul className="space-y-2 text-[15px] leading-relaxed">
              {txs.map((tx) => (
                <li key={tx.id} className="flex justify-between border-b border-border/50 pb-2 gap-2">
                  <span className="min-w-0">{tx.description || tx.status}</span>
                  <span className="text-muted-foreground shrink-0 text-right">
                    {formatTxAmount(tx.amount_cents, tx.currency, numLocale)} — {format(new Date(tx.created_at), dateLocale)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
