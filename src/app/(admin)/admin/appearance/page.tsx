import { getSiteSettings } from "@/lib/site-settings";
import { AppearanceForm } from "@/components/admin/appearance-form";

export default async function AdminAppearancePage() {
  const initial = await getSiteSettings();
  return <AppearanceForm initial={initial} />;
}
