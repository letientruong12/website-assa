import { getStorageStats } from "@/lib/admin-metrics";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hint } from "@/components/ui/hint";

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  const u = ["KB", "MB", "GB", "TB"];
  let v = n;
  let i = -1;
  do {
    v /= 1024;
    i++;
  } while (v >= 1024 && i < u.length - 1);
  return `${v.toFixed(i < 0 ? 0 : 1)} ${u[Math.max(0, i)]}`;
}

export default async function AdminStoragePage() {
  const { bytes, docCount } = await getStorageStats();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-white">Lưu trữ</h1>
        <Hint variant="success" className="mt-3">
          Theo dõi <strong>dung lượng upload</strong> (PDF/Word/…) — hữu ích khi cân nhắc nâng bucket Supabase / AWS.
        </Hint>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardDescription className="text-yellow-400/95">Tổng dung lượng (ước lượng)</CardDescription>
            <CardTitle className="text-2xl text-white">{formatBytes(bytes)}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-yellow-400/80">
            Cộng từ cột <code className="rounded bg-white/10 px-1">documents.file_size_bytes</code> khi upload.
          </CardContent>
        </Card>
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardDescription className="text-amber-400/95">Số tài liệu</CardDescription>
            <CardTitle className="text-2xl text-white">{docCount}</CardTitle>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
