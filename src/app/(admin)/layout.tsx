import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminPage } from "@/lib/require-admin";

export default async function AdminRouteLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdminPage();
  return <AdminShell userEmail={user.email}>{children}</AdminShell>;
}
