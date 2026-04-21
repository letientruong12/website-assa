import Link from "next/link";
import type { Translator } from "@/lib/i18n";

export function MarketingFooter({
  appName,
  showPricing = true,
  t,
}: {
  appName: string;
  showPricing?: boolean;
  t: Translator;
}) {
  return (
    <footer className="mt-auto border-t border-border/60 bg-muted/20">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <p className="font-heading text-lg font-semibold tracking-tight text-foreground">{appName}</p>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{t("marketing.footer.tagline")}</p>
        </div>
        <nav className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
          <Link href="/register" className="text-foreground hover:underline">
            {t("marketing.footer.try")}
          </Link>
          <Link href="/login" className="text-muted-foreground hover:text-foreground">
            {t("marketing.footer.login")}
          </Link>
          {showPricing ? (
            <Link href="/pricing" className="text-muted-foreground hover:text-foreground">
              {t("marketing.footer.pricing")}
            </Link>
          ) : null}
        </nav>
      </div>
      <div className="border-t border-border/40 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {appName}
      </div>
    </footer>
  );
}
