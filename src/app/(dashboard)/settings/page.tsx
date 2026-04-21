import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hint } from "@/components/ui/hint";
import { PasswordForm } from "@/components/settings/password-form";
import type { Profile } from "@/types";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getLocale, getTranslator } from "@/lib/i18n";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";

export default async function SettingsPage() {
  const locale = await getLocale();
  const t = getTranslator(locale);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle();
  const p = profile as Profile | null;
  const credit = p?.credit_balance ?? 0;
  const numLocale = locale === "en" ? "en-US" : "vi-VN";

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">{t("panel.settings.title")}</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
          {t("panel.settings.emailIntro")}{" "}
          <span className="font-medium text-foreground">{user?.email}</span>
        </p>
        <Hint variant="info" className="mt-4">
          {t("panel.settings.hintAccount")}
        </Hint>
      </div>

      <Card className="border-border/80">
        <CardHeader>
          <CardTitle>{t("panel.language.title")}</CardTitle>
          <CardDescription className="leading-relaxed">{t("panel.language.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <LocaleSwitcher locale={locale} labelVi={t("common.localeVi")} labelEn={t("common.localeEn")} />
        </CardContent>
      </Card>

      <Card className="border-border/80 bg-gradient-to-br from-muted/50 via-card to-card ring-1 ring-border/40">
        <CardHeader>
          <CardTitle>{t("panel.settings.creditTitle")}</CardTitle>
          <CardDescription className="leading-relaxed text-muted-foreground">
            {t("panel.settings.creditDesc")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="font-heading text-4xl font-semibold tabular-nums tracking-tight text-foreground">
            {credit.toLocaleString(numLocale)}
          </p>
          <Hint variant="warm">{t("panel.settings.creditFootnote")}</Hint>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("panel.settings.planTitle")}</CardTitle>
          <CardDescription className="leading-relaxed text-muted-foreground">
            {t("panel.settings.planDesc")}{" "}
            <strong className="font-medium text-foreground">{p?.subscription_status ?? "—"}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/settings/billing" className={cn(buttonVariants({ variant: "outline" }))}>
            {t("panel.settings.openBilling")}
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("panel.settings.passwordTitle")}</CardTitle>
          <CardDescription className="leading-relaxed text-muted-foreground">
            {t("panel.settings.passwordDesc")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PasswordForm
            labels={{
              labelNew: t("panel.password.labelNew"),
              submit: t("panel.password.submit"),
              saving: t("panel.password.saving"),
              errMin: t("panel.password.errMin"),
              success: t("panel.password.success"),
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
