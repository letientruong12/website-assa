import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRight, Sparkles } from "lucide-react";
import type { SiteSettingsPayload } from "@/types/site-settings";
import type { Translator } from "@/lib/i18n";

export function LandingHero({ cfg, t }: { cfg: SiteSettingsPayload; t: Translator }) {
  return (
    <section className="relative overflow-hidden px-4 pb-20 pt-16 md:pb-28 md:pt-20">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute inset-0 bg-gradient-to-b from-primary/[0.09] via-background to-background dark:from-primary/12" />
        <div className="absolute -left-1/4 top-0 h-[420px] w-[70%] rounded-full bg-gradient-to-r from-amber-400/25 via-primary/15 to-amber-300/10 blur-3xl dark:from-amber-500/12 dark:via-primary/10 dark:to-amber-600/5" />
        <div className="absolute -right-1/4 bottom-0 h-[320px] w-[60%] rounded-full bg-gradient-to-l from-zinc-400/10 to-transparent blur-3xl dark:from-zinc-500/15" />
      </div>

      <div className="mx-auto max-w-3xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary shadow-sm backdrop-blur-sm dark:border-primary/30 dark:bg-primary/10">
          <Sparkles className="size-3.5" aria-hidden />
          {t("marketing.hero.badge")}
        </div>

        <h1 className="font-heading text-balance text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl lg:leading-[1.1]">
          {cfg.branding.tagline}
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl">
          {t("marketing.hero.sub")}
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Link
            href="/register"
            className={cn(
              buttonVariants({ size: "lg" }),
              "min-w-[200px] gap-2 shadow-lg shadow-primary/20 transition hover:shadow-xl hover:shadow-primary/25",
            )}
          >
            {t("marketing.hero.ctaTrial")}
            <ArrowRight className="size-4" />
          </Link>
          {cfg.features.showPricing ? (
            <Link href="/pricing" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "min-w-[160px]")}>
              {t("marketing.hero.ctaPricing")}
            </Link>
          ) : null}
        </div>

        <ul className="mx-auto mt-12 flex max-w-xl flex-wrap justify-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-primary shadow-[0_0_10px_oklch(0.78_0.16_88_/_0.55)]" />
            {t("marketing.hero.trust1")}
          </li>
          <li className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.55)]" />
            {t("marketing.hero.trust2")}
          </li>
          <li className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-zinc-800 shadow-[0_0_8px_rgba(39,39,42,0.45)] dark:bg-zinc-300 dark:shadow-[0_0_8px_rgba(212,212,216,0.35)]" />
            {t("marketing.hero.trust3")}
          </li>
        </ul>
      </div>
    </section>
  );
}
