import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import type { Locale, Translator } from "@/lib/i18n";

export function MarketingHeader({
  appName = "WebsiteAI",
  showPricing = true,
  brandColor,
  t,
  locale,
}: {
  appName?: string;
  showPricing?: boolean;
  brandColor?: string;
  t: Translator;
  locale: Locale;
}) {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/75 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
        <Link
          href="/"
          className="font-heading text-lg font-semibold tracking-tight transition hover:opacity-90"
          style={brandColor ? { color: brandColor } : undefined}
        >
          {appName}
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <LocaleSwitcher locale={locale} labelVi={t("common.localeVi")} labelEn={t("common.localeEn")} />
          <nav className="flex items-center gap-2 text-sm sm:gap-3">
            {showPricing ? (
              <Link href="/pricing" className="text-muted-foreground hover:text-foreground">
                {t("marketing.header.pricing")}
              </Link>
            ) : null}
            <Link href="/login" className={cn(buttonVariants({ size: "sm", variant: "outline" }))}>
              {t("marketing.header.login")}
            </Link>
            <Link href="/register" className={cn(buttonVariants({ size: "sm" }))}>
              {t("marketing.header.start")}
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
