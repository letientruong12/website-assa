import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "@/lib/utils";
import type { ContentGenerationRow } from "@/types";
import { getLocale, getTranslator } from "@/lib/i18n";

export default async function ContentHistoryPage() {
  const locale = await getLocale();
  const t = getTranslator(locale);
  const dateLocale = locale === "en" ? "en-US" : "vi-VN";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: rows } = await supabase
    .from("content_generations")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const list = (rows ?? []) as ContentGenerationRow[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">{t("panel.contentHistory.title")}</h1>
        <Link href="/content-gen" className={cn(buttonVariants({ variant: "outline" }))}>
          {t("panel.contentHistory.createNew")}
        </Link>
      </div>
      <div className="space-y-3">
        {list.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("panel.contentHistory.empty")}</p>
        ) : (
          list.map((r) => (
            <Card key={r.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium">{r.prompt_slug}</CardTitle>
                <p className="text-xs text-muted-foreground">{format(new Date(r.created_at), dateLocale)}</p>
              </CardHeader>
              <CardContent>
                <pre className="text-xs whitespace-pre-wrap max-h-40 overflow-auto bg-muted/50 p-2 rounded-md">
                  {r.output_html.slice(0, 2000)}
                  {r.output_html.length > 2000 ? "…" : ""}
                </pre>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
