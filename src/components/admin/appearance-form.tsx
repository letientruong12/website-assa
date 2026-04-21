"use client";

import { useState } from "react";
import type { SiteSettingsPayload } from "@/types/site-settings";
import { adminSaveSiteSettings } from "@/app/(admin)/actions";
import { Button } from "@/components/ui/button";
import { Hint } from "@/components/ui/hint";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function AppearanceForm({ initial }: { initial: SiteSettingsPayload }) {
  const router = useRouter();
  const [s, setS] = useState<SiteSettingsPayload>(initial);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    try {
      await adminSaveSiteSettings({
        branding: s.branding,
        theme: s.theme,
        features: s.features,
      });
      toast.success("Đã lưu cấu hình");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Lỗi");
    }
    setLoading(false);
  }

  return (
    <div className="space-y-8 max-w-xl">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-white">Giao diện &amp; tính năng</h1>
        <Hint variant="info" className="mt-3">
          Chỉnh <strong>tên app</strong>, màu chủ đạo (CSS) và bật/tắt module cho user — ảnh hưởng landing &amp; menu
          app.
        </Hint>
      </div>

      <div className="space-y-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
        <h2 className="text-sm font-medium text-yellow-300/95">Branding</h2>
        <div className="space-y-2">
          <Label className="text-zinc-400">Tên ứng dụng</Label>
          <Input
            value={s.branding.appName}
            onChange={(e) =>
              setS({ ...s, branding: { ...s.branding, appName: e.target.value } })
            }
            className="bg-zinc-950 border-zinc-700 text-white"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-zinc-400">Tagline (landing)</Label>
          <Input
            value={s.branding.tagline}
            onChange={(e) =>
              setS({ ...s, branding: { ...s.branding, tagline: e.target.value } })
            }
            className="bg-zinc-950 border-zinc-700 text-white"
          />
        </div>
      </div>

      <div className="space-y-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
        <h2 className="text-sm font-medium text-amber-300/95">Theme</h2>
        <div className="space-y-2">
          <Label className="text-zinc-400">Màu primary (CSS)</Label>
          <Input
            value={s.theme.primary}
            onChange={(e) => setS({ ...s, theme: { ...s.theme, primary: e.target.value } })}
            placeholder="oklch(0.78 0.16 88) hoặc #e4b404"
            className="bg-zinc-950 border-zinc-700 text-white font-mono text-sm"
          />
          <Hint variant="tip" icon={false} className="py-2 text-xs">
            Đang áp dụng lên vùng marketing (header). Có thể mở rộng thêm biến CSS toàn site sau.
          </Hint>
        </div>
      </div>

      <div className="space-y-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
        <h2 className="text-sm font-medium text-zinc-300/95">Tính năng (user)</h2>
        {(
          [
            ["docChat", "Trợ lý tài liệu", "/doc-chat"],
            ["contentGen", "Content Creator", "/content-gen"],
            ["showPricing", "Trang bảng giá", "/pricing"],
          ] as const
        ).map(([key, label]) => (
          <div key={key} className="flex items-center gap-2">
            <input
              type="checkbox"
              id={key}
              checked={s.features[key]}
              onChange={(e) =>
                setS({
                  ...s,
                  features: { ...s.features, [key]: e.target.checked },
                })
              }
              className="rounded border-zinc-600"
            />
            <Label htmlFor={key} className="text-zinc-300 font-normal">
              {label}
            </Label>
          </div>
        ))}
      </div>

      <Button
        type="button"
        className="bg-zinc-100 text-zinc-900 hover:bg-white"
        disabled={loading}
        onClick={() => void submit()}
      >
        {loading ? "Đang lưu..." : "Lưu cấu hình"}
      </Button>
    </div>
  );
}
