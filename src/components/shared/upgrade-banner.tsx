"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import type { Profile } from "@/types";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function UpgradeBanner({
  profile,
  hasAccess,
  labels,
}: {
  profile: Profile | null;
  hasAccess: boolean;
  labels: { trialEnded: string; noAccess: string; cta: string };
}) {
  if (hasAccess || !profile) return null;

  const isTrialEnded =
    profile.subscription_status === "trial" &&
    (new Date() >= new Date(profile.trial_ends_at) || profile.trial_requests_remaining <= 0);

  return (
    <div className="border-b bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-100 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-start gap-2 text-sm">
        <AlertTriangle className="size-4 shrink-0 mt-0.5" />
        <span>{isTrialEnded ? labels.trialEnded : labels.noAccess}</span>
      </div>
      <Link href="/settings/billing" className={cn(buttonVariants({ size: "sm", variant: "secondary" }))}>
        {labels.cta}
      </Link>
    </div>
  );
}
