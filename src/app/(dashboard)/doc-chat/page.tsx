import { createClient } from "@/lib/supabase/server";
import { Hint } from "@/components/ui/hint";
import { DocChatWorkspace } from "@/components/doc-chat/doc-chat-workspace";
import type { DocumentRow } from "@/types";
import { getLocale, getTranslator } from "@/lib/i18n";

export default async function DocChatPage() {
  const locale = await getLocale();
  const t = getTranslator(locale);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: docs } = await supabase
    .from("documents")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  const labels = {
    docTitle: t("panel.docChat.docTitle"),
    upload: t("panel.docChat.upload"),
    noFile: t("panel.docChat.noFile"),
    summary5: t("panel.docChat.summary5"),
    paymentTerms: t("panel.docChat.paymentTerms"),
    emptyChat: t("panel.docChat.emptyChat"),
    placeholder: t("panel.docChat.placeholder"),
    send: t("panel.docChat.send"),
    toastUploadOk: t("panel.docChat.toastUploadOk"),
    toastUploadFail: t("panel.docChat.toastUploadFail"),
    toastQuota: t("panel.docChat.toastQuota"),
    toastUpgrade: t("panel.docChat.toastUpgrade"),
    toastError: t("panel.docChat.toastError"),
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{t("panel.docChat.pageTitle")}</h1>
        <Hint variant="warm" className="mt-3">
          {t("panel.docChat.pageHint")}
        </Hint>
      </div>
      <DocChatWorkspace initialDocs={(docs ?? []) as DocumentRow[]} labels={labels} />
    </div>
  );
}
