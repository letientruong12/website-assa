import type { Profile } from "@/types";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { isAdminProfile } from "@/lib/is-admin";

export type AccessDeniedReason =
  | "trial_expired"
  | "no_trial_credits"
  | "quota_exceeded"
  | "not_subscribed"
  | "banned";

export type AccessResult =
  | { ok: true; profile: Profile }
  | { ok: false; reason: AccessDeniedReason; profile?: Profile | null };

function needsPeriodReset(profile: Profile): boolean {
  return new Date() >= new Date(profile.period_reset_at);
}

export async function getProfileForUser(userId: string): Promise<Profile | null> {
  const admin = createServiceRoleClient();
  const { data, error } = await admin
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  if (error || !data) return null;
  return data as Profile;
}

export async function assertCanUseAI(userId: string): Promise<AccessResult> {
  const admin = createServiceRoleClient();
  let { data: profile, error } = await admin
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error || !profile) {
    return { ok: false, reason: "not_subscribed", profile: null };
  }

  const p = profile as Profile;

  if (p.banned_at) {
    return { ok: false, reason: "banned", profile: p };
  }

  if (isAdminProfile(p)) {
    return { ok: true, profile: p };
  }

  if (needsPeriodReset(p) && p.subscription_status === "active") {
    const nextReset = new Date();
    nextReset.setMonth(nextReset.getMonth() + 1);
    await admin
      .from("profiles")
      .update({
        tokens_used_this_period: 0,
        period_reset_at: nextReset.toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);
    const refreshed = await getProfileForUser(userId);
    profile = refreshed ?? p;
  }

  const current = profile as Profile;
  const bonus = current.credit_balance ?? 0;

  if (current.subscription_status === "active") {
    const over =
      current.tokens_used_this_period >= current.monthly_token_budget;
    if (over && bonus <= 0) {
      return { ok: false, reason: "quota_exceeded", profile: current };
    }
    return { ok: true, profile: current };
  }

  if (current.subscription_status === "trial") {
    const trialValid = new Date() < new Date(current.trial_ends_at);
    const hasReq = current.trial_requests_remaining > 0;
    if (trialValid && hasReq) {
      return { ok: true, profile: current };
    }
    if (bonus > 0) {
      return { ok: true, profile: current };
    }
    if (!trialValid) {
      return { ok: false, reason: "trial_expired", profile: current };
    }
    return { ok: false, reason: "no_trial_credits", profile: current };
  }

  return { ok: false, reason: "trial_expired", profile: current };
}

export async function recordAIUsage(
  userId: string,
  tokensUsed: number,
  profile: Profile,
) {
  if (isAdminProfile(profile)) {
    return;
  }

  const admin = createServiceRoleClient();
  const isTrial = profile.subscription_status === "trial";

  let credit = profile.credit_balance ?? 0;
  let remaining = tokensUsed;
  const fromCredit = Math.min(credit, remaining);
  credit -= fromCredit;
  remaining -= fromCredit;

  const nextTokens = profile.tokens_used_this_period + remaining;
  const nextTrialRequests = isTrial
    ? Math.max(0, profile.trial_requests_remaining - 1)
    : profile.trial_requests_remaining;

  await admin
    .from("profiles")
    .update({
      credit_balance: credit,
      tokens_used_this_period: nextTokens,
      trial_requests_remaining: nextTrialRequests,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);
}
