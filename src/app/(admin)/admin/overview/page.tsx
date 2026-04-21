import { listUsersWithProfiles } from "@/lib/admin-users";
import { countAdmins, getMrrCentsThisMonth } from "@/lib/admin-metrics";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hint } from "@/components/ui/hint";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function AdminOverviewPage() {
  const rows = await listUsersWithProfiles();
  const total = rows.length;
  const admins = countAdmins(rows);
  const active = rows.filter((r) => r.profile?.subscription_status === "active").length;
  const trial = rows.filter((r) => r.profile?.subscription_status === "trial").length;
  const freeLike = rows.filter((r) => r.profile?.subscription_status === "expired" || r.profile?.subscription_status === "canceled").length;
  const mrrCents = await getMrrCentsThisMonth();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-white">Tổng quan</h1>
        <Hint variant="tip" className="mt-3">
          <strong>Backoffice</strong> — theo dõi user, doanh thu (MRR), token, lưu trữ và lỗi AI trong một chỗ.
        </Hint>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardDescription className="text-yellow-400/95">Tổng user</CardDescription>
            <CardTitle className="text-3xl text-white">{total}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardDescription className="text-amber-400/95">Gói Pro (active)</CardDescription>
            <CardTitle className="text-3xl text-white">{active}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardDescription className="text-zinc-400/95">Trial / Free tier</CardDescription>
            <CardTitle className="text-3xl text-white">{trial}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardDescription className="text-amber-400/95">Hết hạn / hủy (ước lượng)</CardDescription>
            <CardTitle className="text-3xl text-white">{freeLike}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardDescription className="text-yellow-400/95">MRR tháng này (Stripe)</CardDescription>
            <CardTitle className="text-3xl text-white">${(mrrCents / 100).toFixed(2)}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-yellow-400/75">Tổng amount_cents giao dịch thành công trong tháng.</CardContent>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardDescription className="text-rose-400/95">Admin</CardDescription>
            <CardTitle className="text-3xl text-white">{admins}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/admin/users" className={cn(buttonVariants({ variant: "secondary" }), "bg-zinc-100 text-zinc-900")}>
          Người dùng
        </Link>
        <Link href="/admin/billing" className={cn(buttonVariants({ variant: "outline" }), "border-zinc-700 text-zinc-200")}>
          Doanh thu &amp; gói
        </Link>
        <Link href="/admin/system-logs" className={cn(buttonVariants({ variant: "outline" }), "border-zinc-700 text-zinc-200")}>
          Token &amp; lỗi
        </Link>
        <Link href="/admin/storage" className={cn(buttonVariants({ variant: "outline" }), "border-zinc-700 text-zinc-200")}>
          Lưu trữ
        </Link>
        <Link href="/admin/appearance" className={cn(buttonVariants({ variant: "outline" }), "border-zinc-700 text-zinc-200")}>
          Giao diện
        </Link>
        <Link href="/admin/tools" className={cn(buttonVariants({ variant: "outline" }), "border-zinc-700 text-zinc-200")}>
          Công cụ app
        </Link>
      </div>
    </div>
  );
}
