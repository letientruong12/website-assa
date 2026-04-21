import { createClient } from "@/lib/supabase/server";
import { mergeSiteSettings, type SiteSettingsPayload } from "@/types/site-settings";

export async function getSiteSettings(): Promise<SiteSettingsPayload> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("site_settings").select("settings").eq("id", "default").maybeSingle();
  if (error) {
    return mergeSiteSettings(null);
  }
  return mergeSiteSettings(data?.settings);
}
