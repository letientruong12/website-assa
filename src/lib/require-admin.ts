import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import type { Profile } from "@/types";
import { isAdminProfile } from "@/lib/is-admin";
import { NextResponse } from "next/server";

export async function requireAdminPage(): Promise<{ user: User; profile: Profile }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");

  const admin = createServiceRoleClient();
  const { data: row } = await admin.from("profiles").select("*").eq("id", user.id).maybeSingle();
  const profile = row as Profile | null;
  if (!profile || !isAdminProfile(profile)) redirect("/dashboard");

  return { user, profile };
}

/** Dùng trong Route Handler /api/admin/* */
export async function requireAdminApi(): Promise<{ user: User; profile: Profile } | NextResponse> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createServiceRoleClient();
  const { data: row } = await admin.from("profiles").select("*").eq("id", user.id).maybeSingle();
  const profile = row as Profile | null;
  if (!profile || !isAdminProfile(profile)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return { user, profile };
}
