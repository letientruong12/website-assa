import {
  getMrrCentsThisMonth,
  getRecentTransactions,
  getSubscriptionPlanCounts,
  isSuccessStatus,
} from "@/lib/admin-metrics";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hint } from "@/components/ui/hint";
import { cn } from "@/lib/utils";

export default async function AdminBillingPage() {
  const [mrrCents, txs, counts] = await Promise.all([
    getMrrCentsThisMonth(),
    getRecentTransactions(200),
    getSubscriptionPlanCounts(),
  ]);

  const failed = txs.filter((t) => !isSuccessStatus(t.status));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-white">Doanh thu &amp; gói cước</h1>
        <Hint variant="info" className="mt-3">
          <strong>MRR</strong> (USD) tính từ giao dịch Stripe; bảng dưới gồm mọi kênh (Stripe, VNPay, crypto) để đối soát
          và gói Pro / trial.
        </Hint>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardDescription className="text-yellow-400/95">MRR tháng này</CardDescription>
            <CardTitle className="text-2xl text-white">${(mrrCents / 100).toFixed(2)}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-yellow-400/75">Tổng amount_cents giao dịch thành công trong tháng.</CardContent>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardDescription className="text-amber-400/95">Gói Pro (active)</CardDescription>
            <CardTitle className="text-2xl text-white">{counts.activePro}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardDescription className="text-zinc-400/95">Trial</CardDescription>
            <CardTitle className="text-2xl text-white">{counts.trial}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardDescription className="text-amber-400/95">Không phải Pro (còn lại)</CardDescription>
            <CardTitle className="text-2xl text-white">{counts.notPro}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-amber-400/80">past_due, canceled, expired, …</CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-lg font-medium text-white mb-3">Giao dịch gần đây</h2>
        <div className="rounded-md border border-zinc-800 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-900 text-zinc-400 border-b border-zinc-800">
              <tr>
                <th className="p-3 font-medium">Thời gian</th>
                <th className="p-3 font-medium">User ID</th>
                <th className="p-3 font-medium">Số tiền</th>
                <th className="p-3 font-medium">Trạng thái</th>
                <th className="p-3 font-medium">Mô tả</th>
              </tr>
            </thead>
            <tbody className="text-zinc-200">
              {txs.map((t) => {
                const ok = isSuccessStatus(t.status);
                return (
                  <tr key={t.id} className="border-b border-zinc-800/80 hover:bg-zinc-900/50">
                    <td className="p-3 whitespace-nowrap text-zinc-400">
                      {new Date(t.created_at).toLocaleString("vi-VN")}
                    </td>
                    <td className="p-3 font-mono text-xs max-w-[140px] truncate" title={t.user_id}>
                      {t.user_id}
                    </td>
                    <td className="p-3">
                      {t.currency?.toLowerCase() === "vnd"
                        ? `${Number(t.amount_cents).toLocaleString("vi-VN")} ₫`
                        : `$${(t.amount_cents / 100).toFixed(2)} ${t.currency?.toUpperCase() ?? ""}`}
                    </td>
                    <td className="p-3">
                      <span
                        className={cn(
                          "rounded px-2 py-0.5 text-xs",
                          ok ? "bg-yellow-950/80 text-yellow-400" : "bg-red-950 text-red-400",
                        )}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="p-3 text-zinc-400 max-w-[280px] truncate" title={t.description ?? ""}>
                      {t.description ?? "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {failed.length > 0 ? (
        <div>
          <h2 className="text-lg font-medium text-amber-200 mb-3">Giao dịch không thành công / cần xem lại</h2>
          <Hint variant="warning" className="mb-3 text-sm">
            Lọc nhanh theo status (khác complete/paid/succeeded): <strong>{failed.length}</strong> dòng — nên đối chiếu
            với Stripe Dashboard.
          </Hint>
          <div className="rounded-md border border-amber-900/50 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-900 text-zinc-400 border-b border-zinc-800">
                <tr>
                  <th className="p-3 font-medium">Thời gian</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium">Số tiền</th>
                </tr>
              </thead>
              <tbody className="text-zinc-200">
                {failed.slice(0, 30).map((t) => (
                  <tr key={`f-${t.id}`} className="border-b border-zinc-800/80">
                    <td className="p-3 whitespace-nowrap text-zinc-400">
                      {new Date(t.created_at).toLocaleString("vi-VN")}
                    </td>
                    <td className="p-3">{t.status}</td>
                    <td className="p-3">
                      {t.currency?.toLowerCase() === "vnd"
                        ? `${Number(t.amount_cents).toLocaleString("vi-VN")} ₫`
                        : `$${(t.amount_cents / 100).toFixed(2)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
