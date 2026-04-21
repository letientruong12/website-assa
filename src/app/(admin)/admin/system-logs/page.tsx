import { getRecentErrorLogs, getTokenUsageByDay } from "@/lib/admin-metrics";
import { TokenUsageChart } from "@/components/admin/token-usage-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hint } from "@/components/ui/hint";
import { format } from "@/lib/utils";

export default async function AdminSystemLogsPage() {
  const [chartData, errors] = await Promise.all([getTokenUsageByDay(14), getRecentErrorLogs(120)]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-white">Token &amp; nhật ký lỗi</h1>
        <Hint variant="info" className="mt-3">
          Biểu đồ lấy từ <strong>usage_logs</strong>; bảng dưới là request AI <strong>thất bại</strong> — dùng để tối ưu
          prompt hoặc xử lý lỗi API.
        </Hint>
      </div>

      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-white text-lg">Tiêu thụ token (14 ngày)</CardTitle>
          <CardDescription className="text-yellow-400/95">
            Tổng <code className="rounded bg-white/10 px-1">tokens_out</code> theo ngày — ước lượng chi phí Gemini / API.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TokenUsageChart data={chartData} />
        </CardContent>
      </Card>

      <div>
        <h2 className="text-lg font-medium text-rose-200/95 mb-3">Error logs (AI)</h2>
        <div className="rounded-md border border-zinc-800 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-900 text-zinc-400 border-b border-zinc-800">
              <tr>
                <th className="p-3 font-medium">Thời gian</th>
                <th className="p-3 font-medium">Route</th>
                <th className="p-3 font-medium">Model</th>
                <th className="p-3 font-medium">Lỗi</th>
              </tr>
            </thead>
            <tbody className="text-zinc-200">
              {errors.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-amber-400/90">
                    Chưa có log lỗi — hệ thống đang chạy êm.
                  </td>
                </tr>
              ) : (
                errors.map((e) => (
                  <tr key={e.id} className="border-b border-zinc-800/80 hover:bg-zinc-900/50 align-top">
                    <td className="p-3 whitespace-nowrap text-zinc-400">{format(new Date(e.created_at))}</td>
                    <td className="p-3 font-mono text-xs">{e.route ?? "—"}</td>
                    <td className="p-3 font-mono text-xs">{e.model ?? "—"}</td>
                    <td className="p-3 text-red-300/90 max-w-md break-words">{e.error_message ?? "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
