"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";

export function LocaleSwitcher({
  locale,
  labelVi,
  labelEn,
}: {
  locale: Locale;
  labelVi: string;
  labelEn: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function setLocale(next: Locale) {
    if (next === locale) return;
    setBusy(true);
    try {
      await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: next }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="flex items-center gap-1 rounded-full border border-border/60 bg-muted/40 px-1 py-0.5 text-xs"
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        disabled={busy}
        onClick={() => void setLocale("vi")}
        className={cn(
          "rounded-full px-2 py-1 transition",
          locale === "vi" ? "bg-background font-semibold shadow-sm" : "text-muted-foreground hover:text-foreground",
        )}
      >
        {labelVi}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => void setLocale("en")}
        className={cn(
          "rounded-full px-2 py-1 transition",
          locale === "en" ? "bg-background font-semibold shadow-sm" : "text-muted-foreground hover:text-foreground",
        )}
      >
        {labelEn}
      </button>
    </div>
  );
}
