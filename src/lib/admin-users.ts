import { createServiceRoleClient } from "@/lib/supabase/server";
import type { Profile } from "@/types";
import type { User } from "@supabase/supabase-js";

export type AdminUserRow = {
  user: User;
  profile: Profile | null;
};

export async function listUsersWithProfiles(): Promise<AdminUserRow[]> {
  const svc = createServiceRoleClient();
  const { data: authData, error: authErr } = await svc.auth.admin.listUsers({ perPage: 1000 });
  if (authErr) throw new Error(authErr.message);
  const users = authData.users;
  if (users.length === 0) return [];

  const ids = users.map((u) => u.id);
  const { data: profiles } = await svc.from("profiles").select("*").in("id", ids);
  const map = new Map((profiles as Profile[] | null)?.map((p) => [p.id, p]) ?? []);

  return users.map((user) => ({
    user,
    profile: map.get(user.id) ?? null,
  }));
}
