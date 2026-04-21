"use server";

import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Profile, SubscriptionStatus, UserRole } from "@/types";
import { isAdminProfile } from "@/lib/is-admin";

async function assertServerAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");
  const svc = createServiceRoleClient();
  const { data } = await svc.from("profiles").select("role, is_admin").eq("id", user.id).maybeSingle();
  if (!isAdminProfile(data as Profile | null)) throw new Error("Forbidden");
  return user;
}

export async function adminUpdateUserProfile(
  userId: string,
  patch: {
    subscription_status?: SubscriptionStatus;
    is_admin?: boolean;
    role?: UserRole;
    trial_requests_remaining?: number;
    monthly_token_budget?: number;
    trial_ends_at?: string | null;
    full_name?: string | null;
    credit_balance?: number;
    banned_at?: string | null;
  },
) {
  await assertServerAdmin();
  const svc = createServiceRoleClient();
  const payload: Record<string, unknown> = {
    ...patch,
    updated_at: new Date().toISOString(),
  };
  if (patch.is_admin !== undefined) {
    payload.role = patch.is_admin ? "admin" : "user";
  }
  if (patch.role !== undefined && patch.is_admin === undefined) {
    payload.is_admin = patch.role === "admin";
  }
  const { error } = await svc.from("profiles").update(payload).eq("id", userId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/users");
  revalidatePath("/admin/overview");
}

export async function adminGiftCredits(userId: string, amount: number) {
  await assertServerAdmin();
  if (amount <= 0 || amount > 10_000_000) throw new Error("Số credit không hợp lệ");
  const svc = createServiceRoleClient();
  const { data: row } = await svc.from("profiles").select("credit_balance").eq("id", userId).maybeSingle();
  const cur = (row as { credit_balance?: number } | null)?.credit_balance ?? 0;
  const { error } = await svc
    .from("profiles")
    .update({
      credit_balance: cur + amount,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/users");
  revalidatePath("/admin/overview");
}

export async function adminSetBanned(userId: string, banned: boolean) {
  await assertServerAdmin();
  const svc = createServiceRoleClient();
  const { error } = await svc
    .from("profiles")
    .update({
      banned_at: banned ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/users");
  revalidatePath("/admin/overview");
}

export async function adminDeleteUser(userId: string) {
  await assertServerAdmin();
  const svc = createServiceRoleClient();
  const { error } = await svc.auth.admin.deleteUser(userId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/users");
  revalidatePath("/admin/overview");
}

export async function adminSaveSiteSettings(settings: Record<string, unknown>) {
  await assertServerAdmin();
  const svc = createServiceRoleClient();
  const { error } = await svc
    .from("site_settings")
    .upsert(
      {
        id: "default",
        settings,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/admin/appearance");
}
