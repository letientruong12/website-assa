import { LandingHero } from "@/components/marketing/landing-hero";
import { LandingFeatures } from "@/components/marketing/landing-features";
import { getSiteSettings } from "@/lib/site-settings";
import { getLocale, getTranslator } from "@/lib/i18n";

export default async function LandingPage() {
  const cfg = await getSiteSettings();
  const locale = await getLocale();
  const t = getTranslator(locale);

  return (
    <div className="flex flex-1 flex-col">
      <LandingHero cfg={cfg} t={t} />
      <LandingFeatures cfg={cfg} t={t} />
    </div>
  );
}
