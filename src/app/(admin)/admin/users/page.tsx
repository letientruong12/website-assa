import { listUsersWithProfiles } from "@/lib/admin-users";
import { AdminUsersTable } from "@/components/admin/admin-users-table";
import { Hint } from "@/components/ui/hint";

export default async function AdminUsersPage() {
  const rows = await listUsersWithProfiles();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-white">Người dùng</h1>
        <Hint variant="warm" className="mt-3">
          Quản lý <strong>gói, credit, khóa tài khoản</strong> và xóa user — thao tác xóa không hoàn tác.
        </Hint>
      </div>
      <AdminUsersTable rows={rows} />
    </div>
  );
}
