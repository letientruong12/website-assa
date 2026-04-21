import Link from "next/link";
import { LayoutDashboard, FileText, Sparkles, Settings, LogOut, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { Profile } from "@/types";
import { isAdminProfile } from "@/lib/is-admin";
import { UpgradeBanner } from "@/components/shared/upgrade-banner";
import { signOut } from "@/app/(dashboard)/actions";
import { getSiteSettings } from "@/lib/site-settings";
import type { LucideIcon } from "lucide-react";
import { getLocale, getTranslator, type Translator } from "@/lib/i18n";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";

type NavKey = "docChat" | "contentGen" | null;
type NavLabelKey = "overview" | "docChat" | "contentGen" | "settings" | "admin";

const navBase: { href: string; labelKey: NavLabelKey; icon: LucideIcon; feature: NavKey }[] = [
  { href: "/dashboard", labelKey: "overview", icon: LayoutDashboard, feature: null },
  { href: "/doc-chat", labelKey: "docChat", icon: FileText, feature: "docChat" },
  { href: "/content-gen", labelKey: "contentGen", icon: Sparkles, feature: "contentGen" },
  { href: "/settings", labelKey: "settings", icon: Settings, feature: null },
];

function navLabel(t: Translator, key: NavLabelKey): string {
  return t(`panel.nav.${key}`);
}

function hasAccess(profile: Profile | null): boolean {
  if (!profile) return false;
  if (profile.banned_at) return false;
  if (isAdminProfile(profile)) return true;
  if (profile.subscription_status === "active") return true;
  if (profile.subscription_status === "trial") {
    const inTime = new Date() < new Date(profile.trial_ends_at);
    const hasCredits = profile.trial_requests_remaining > 0;
    return inTime && hasCredits;
  }
  return false;
}

export async function DashboardShell({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();

  const p = profile as Profile | null;
  if (p?.banned_at) {
    redirect("/banned");
  }

  const ok = hasAccess(p);
  const site = await getSiteSettings();
  const locale = await getLocale();
  const t = getTranslator(locale);

  const nav: { href: string; label: string; icon: LucideIcon }[] = navBase
    .filter((item) => {
      if (!item.feature) return true;
      return site.features[item.feature];
    })
    .map(({ href, labelKey, icon }) => ({ href, label: navLabel(t, labelKey), icon }));
  if (isAdminProfile(p)) {
    nav.push({ href: "/admin/overview", label: navLabel(t, "admin"), icon: Shield });
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-muted/30">
      <aside className="w-full md:w-56 border-b md:border-b-0 md:border-r bg-card flex flex-col shrink-0">
        <div className="p-4 font-semibold border-b">{site.branding.appName}</div>
        <nav className="flex md:flex-col gap-1 p-2 overflow-x-auto">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground whitespace-nowrap"
            >
              <Icon className="size-4 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto p-2 border-t space-y-2">
          <div className="px-1">
            <p className="text-xs text-muted-foreground mb-1">{t("panel.language.short")}</p>
            <LocaleSwitcher locale={locale} labelVi={t("common.localeVi")} labelEn={t("common.localeEn")} />
          </div>
          <form action={signOut} className="hidden md:block">
            <Button type="submit" variant="ghost" className="w-full justify-start gap-2" size="sm">
              <LogOut className="size-4" />
              {t("panel.signOut")}
            </Button>
          </form>
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <UpgradeBanner
          profile={p}
          hasAccess={ok}
          labels={{
            trialEnded: t("panel.upgrade.trialEnded"),
            noAccess: t("panel.upgrade.noAccess"),
            cta: t("panel.upgrade.cta"),
          }}
        />
        <main className="flex-1 p-4 md:p-6 max-w-5xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
