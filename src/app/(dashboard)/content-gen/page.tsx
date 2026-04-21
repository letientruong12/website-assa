import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Hint } from "@/components/ui/hint";
import { cn } from "@/lib/utils";
import { ContentGenWorkspace } from "@/components/content-gen/content-gen-workspace";
import { getLocale, getTranslator } from "@/lib/i18n";
import { History, Sparkles } from "lucide-react";

export default async function ContentGenPage() {
  const locale = await getLocale();
  const t = getTranslator(locale);
  const labels = {
    libraryDesc: t("panel.contentGen.libraryDesc"),
    selectPlaceholder: t("panel.contentGen.selectPlaceholder"),
    generate: t("panel.contentGen.generate"),
    generating: t("panel.contentGen.generating"),
    resultTitle: t("panel.contentGen.resultTitle"),
    resultDesc: t("panel.contentGen.resultDesc"),
    word: t("panel.contentGen.word"),
    pdf: t("panel.contentGen.pdf"),
    outputPlaceholder: t("panel.contentGen.outputPlaceholder"),
    toastUpgrade: t("panel.contentGen.toastUpgrade"),
    toastSuccess: t("panel.contentGen.toastSuccess"),
    toastError: t("panel.contentGen.toastError"),
    toastFillRequired: t("panel.contentGen.toastFillRequired"),
    step1: t("panel.contentGen.step1"),
    step2: t("panel.contentGen.step2"),
    step3: t("panel.contentGen.step3"),
    sectionPick: t("panel.contentGen.sectionPick"),
    sectionForm: t("panel.contentGen.sectionForm"),
    sectionResult: t("panel.contentGen.sectionResult"),
    resultEmptyTitle: t("panel.contentGen.resultEmptyTitle"),
    resultEmptyBody: t("panel.contentGen.resultEmptyBody"),
    copy: t("panel.contentGen.copy"),
    copied: t("panel.contentGen.copied"),
    tabEdit: t("panel.contentGen.tabEdit"),
    tabPreview: t("panel.contentGen.tabPreview"),
  };

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-gradient-to-br from-primary/[0.08] via-background to-amber-500/[0.05] p-5 shadow-sm ring-1 ring-border/40 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-inner">
              <Sparkles className="size-6" />
            </div>
            <div className="min-w-0 space-y-2">
              <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">{t("panel.contentGen.pageTitle")}</h1>
              <Hint variant="tip" className="max-w-xl text-[15px] leading-relaxed">
                {t("panel.contentGen.pageHint")}
              </Hint>
            </div>
          </div>
          <Link
            href="/content-gen/history"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "shrink-0 gap-2 self-start border-border/80 bg-background/80 backdrop-blur-sm",
            )}
          >
            <History className="size-4" />
            {t("panel.contentGen.historyLink")}
          </Link>
        </div>
      </div>

      <ContentGenWorkspace labels={labels} />
    </div>
  );
}
