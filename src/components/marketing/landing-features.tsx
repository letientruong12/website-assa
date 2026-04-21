import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FileText, Layers, Shield, Sparkles, Zap } from "lucide-react";
import type { SiteSettingsPayload } from "@/types/site-settings";
import type { Translator } from "@/lib/i18n";

export function LandingFeatures({ cfg, t }: { cfg: SiteSettingsPayload; t: Translator }) {
  const core = {
    title: t("marketing.features.coreTitle"),
    desc: t("marketing.features.coreDesc"),
    body: t("marketing.features.coreBody"),
    icon: Shield,
    gradient: "from-primary/25 to-amber-600/10 dark:from-primary/30 dark:to-amber-700/15",
    ring: "ring-primary/25",
  };

  const doc = {
    title: t("marketing.features.docTitle"),
    desc: t("marketing.features.docDesc"),
    body: t("marketing.features.docBody"),
    icon: FileText,
    gradient: "from-amber-500/20 to-amber-700/10 dark:from-amber-500/25 dark:to-amber-800/15",
    ring: "ring-amber-500/20",
  };

  const content = {
    title: t("marketing.features.contentTitle"),
    desc: t("marketing.features.contentDesc"),
    body: t("marketing.features.contentBody"),
    icon: Sparkles,
    gradient: "from-zinc-400/20 to-zinc-600/10 dark:from-zinc-500/25 dark:to-zinc-700/15",
    ring: "ring-zinc-400/20",
  };

  const cards = [
    core,
    ...(cfg.features.docChat ? [doc] : []),
    ...(cfg.features.contentGen ? [content] : []),
  ];

  const steps = [
    { step: "01", title: t("marketing.features.step1Title"), text: t("marketing.features.step1Text") },
    { step: "02", title: t("marketing.features.step2Title"), text: t("marketing.features.step2Text") },
    { step: "03", title: t("marketing.features.step3Title"), text: t("marketing.features.step3Text") },
  ];

  return (
    <>
      <section className="border-y border-border/60 bg-muted/20 px-4 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-heading text-sm font-semibold uppercase tracking-[0.15em] text-primary">
              {t("marketing.features.sectionLabel")}
            </p>
            <h2 className="font-heading mt-3 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              {t("marketing.features.sectionTitle")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">{t("marketing.features.sectionSub")}</p>
          </div>

          <div
            className={cn(
              "mt-14 grid gap-6",
              cards.length === 1 && "max-w-md mx-auto",
              cards.length === 2 && "md:grid-cols-2 max-w-4xl mx-auto",
              cards.length >= 3 && "md:grid-cols-2 lg:grid-cols-3",
            )}
          >
            {cards.map((item) => (
              <article
                key={item.title}
                className={cn(
                  "group relative flex flex-col rounded-2xl border border-border/80 bg-card/80 p-6 shadow-sm backdrop-blur-sm transition duration-300",
                  "hover:-translate-y-1 hover:border-primary/25 hover:shadow-lg hover:shadow-primary/5",
                  item.ring,
                  "ring-1 ring-inset",
                )}
              >
                <div
                  className={cn(
                    "mb-4 flex size-12 items-center justify-center rounded-xl bg-gradient-to-br text-primary shadow-inner",
                    item.gradient,
                  )}
                >
                  <item.icon className="size-6" aria-hidden />
                </div>
                <h3 className="font-heading text-xl font-semibold tracking-tight">{item.title}</h3>
                <p className="mt-2 text-sm font-medium text-muted-foreground">{item.desc}</p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                <div className="mt-4 h-px w-12 bg-gradient-to-r from-primary/60 to-transparent opacity-0 transition group-hover:opacity-100" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-heading text-sm font-semibold uppercase tracking-[0.15em] text-primary">
              {t("marketing.features.stepsLabel")}
            </p>
            <h2 className="font-heading mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              {t("marketing.features.stepsTitle")}
            </h2>
          </div>
          <ol className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map((s) => (
              <li key={s.step} className="relative rounded-2xl border border-border/60 bg-muted/30 p-6 text-center md:text-left">
                <span className="font-heading text-4xl font-bold text-primary/25">{s.step}</span>
                <h3 className="font-heading mt-2 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-4 pb-20 md:pb-28">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/12 via-primary/6 to-amber-500/10 p-1 shadow-xl dark:from-primary/18 dark:via-primary/10 dark:to-zinc-800/40">
          <div className="rounded-[1.35rem] bg-background/95 px-6 py-12 text-center backdrop-blur-sm md:px-12 md:py-16 dark:bg-background/90">
            <Layers className="mx-auto size-10 text-primary opacity-90" aria-hidden />
            <h2 className="font-heading mt-6 text-2xl font-bold tracking-tight md:text-3xl">
              {t("marketing.features.ctaTitle")}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-muted-foreground">{t("marketing.features.ctaSub")}</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/register" className={cn(buttonVariants({ size: "lg" }), "min-w-[200px] gap-2 shadow-md")}>
                {t("marketing.features.ctaPrimary")}
                <Zap className="size-4" />
              </Link>
              {cfg.features.showPricing ? (
                <Link href="/pricing" className={cn(buttonVariants({ size: "lg", variant: "ghost" }))}>
                  {t("marketing.features.ctaSecondary")}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
