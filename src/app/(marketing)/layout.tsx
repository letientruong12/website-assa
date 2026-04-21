import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { MarketingHeader } from "@/components/shared/marketing-header";
import { getSiteSettings } from "@/lib/site-settings";
import { getLocale, getTranslator } from "@/lib/i18n";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const cfg = await getSiteSettings();
  const locale = await getLocale();
  const t = getTranslator(locale);
  return (
    <div className="flex min-h-screen flex-col">
      <MarketingHeader
        appName={cfg.branding.appName}
        showPricing={cfg.features.showPricing}
        brandColor={cfg.theme.primary}
        t={t}
        locale={locale}
      />
      {children}
      <MarketingFooter appName={cfg.branding.appName} showPricing={cfg.features.showPricing} t={t} />
    </div>
  );
}
