import { createServiceRoleClient } from "@/lib/supabase/server";
import { isAdminProfile } from "@/lib/is-admin";
import type { Profile, UsageLogRow } from "@/types";

export function isSuccessStatus(status: string | null | undefined): boolean {
  if (!status) return false;
  const s = status.toLowerCase();
  return s === "complete" || s === "paid" || s === "succeeded" || s === "paid_out";
}

/** MRR gần đúng: tổng giao dịch tháng này (Stripe) — USD cents */
export async function getMrrCentsThisMonth(): Promise<number> {
  const svc = createServiceRoleClient();
  const start = new Date();
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  const { data } = await svc
    .from("transactions")
    .select("amount_cents, status")
    .gte("created_at", start.toISOString())
    .eq("currency", "usd");
  let sum = 0;
  for (const t of data ?? []) {
    if (isSuccessStatus(t.status as string)) {
      sum += (t.amount_cents as number) ?? 0;
    }
  }
  return sum;
}

export async function getStorageStats(): Promise<{ bytes: number; docCount: number }> {
  const svc = createServiceRoleClient();
  const [{ data: docs }, countRes] = await Promise.all([
    svc.from("documents").select("file_size_bytes"),
    svc.from("documents").select("*", { count: "exact", head: true }),
  ]);
  const bytes = (docs ?? []).reduce((s, r) => s + (Number(r.file_size_bytes) || 0), 0);
  return { bytes, docCount: countRes.count ?? 0 };
}

export async function getTotalStorageBytes(): Promise<number> {
  const { bytes } = await getStorageStats();
  return bytes;
}

export type TokenDay = { date: string; tokens: number };

export async function getTokenUsageByDay(days = 7): Promise<TokenDay[]> {
  const svc = createServiceRoleClient();
  const since = new Date();
  since.setDate(since.getDate() - days);
  since.setHours(0, 0, 0, 0);
  const { data } = await svc
    .from("usage_logs")
    .select("tokens_out, created_at")
    .gte("created_at", since.toISOString())
    .eq("ok", true);

  const map = new Map<string, number>();
  for (const row of data ?? []) {
    const d = new Date(row.created_at as string).toISOString().slice(0, 10);
    map.set(d, (map.get(d) ?? 0) + (Number(row.tokens_out) || 0));
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, tokens]) => ({ date, tokens }));
}

export function countAdmins(rows: { profile: Profile | null }[]): number {
  return rows.filter((r) => isAdminProfile(r.profile)).length;
}

export type TransactionListRow = {
  id: string;
  user_id: string;
  amount_cents: number;
  currency: string;
  status: string;
  description: string | null;
  created_at: string;
};

export async function getRecentTransactions(limit = 200): Promise<TransactionListRow[]> {
  const svc = createServiceRoleClient();
  const { data, error } = await svc
    .from("transactions")
    .select("id, user_id, amount_cents, currency, status, description, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as TransactionListRow[];
}

export async function getRecentErrorLogs(limit = 150): Promise<UsageLogRow[]> {
  const svc = createServiceRoleClient();
  const { data, error } = await svc
    .from("usage_logs")
    .select("*")
    .eq("ok", false)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as UsageLogRow[];
}

export async function getSubscriptionPlanCounts(): Promise<{
  activePro: number;
  trial: number;
  notPro: number;
}> {
  const svc = createServiceRoleClient();
  const { count: total } = await svc.from("profiles").select("*", { count: "exact", head: true });
  const { count: activePro } = await svc
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("subscription_status", "active");
  const { count: trial } = await svc
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("subscription_status", "trial");
  const t = total ?? 0;
  const a = activePro ?? 0;
  const tr = trial ?? 0;
  return { activePro: a, trial: tr, notPro: Math.max(0, t - a - tr) };
}
