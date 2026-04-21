import { createServiceRoleClient } from "@/lib/supabase/server";

/** Kích hoạt gói Pro sau thanh toán (Stripe / VNPay / Crypto). */
export async function activateProSubscription(userId: string): Promise<void> {
  const admin = createServiceRoleClient();
  const { error } = await admin
    .from("profiles")
    .update({
      subscription_status: "active",
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);
  if (error) throw new Error(error.message);
}
