import Link from "next/link";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hint } from "@/components/ui/hint";
import { FileText, LayoutDashboard, Settings, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const tools = [
  {
    href: "/dashboard",
    label: "Dashboard user",
    desc: "Tổng quan gói & lịch sử",
    icon: LayoutDashboard,
    iconClass: "text-yellow-400",
    descClass: "text-yellow-400/90",
  },
  {
    href: "/doc-chat",
    label: "Trợ lý tài liệu",
    desc: "Upload & chat",
    icon: FileText,
    iconClass: "text-amber-400",
    descClass: "text-amber-400/90",
  },
  {
    href: "/content-gen",
    label: "Content Creator",
    desc: "Prompt & xuất file",
    icon: Sparkles,
    iconClass: "text-yellow-300",
    descClass: "text-yellow-300/90",
  },
  {
    href: "/settings",
    label: "Cài đặt user",
    desc: "Mật khẩu, billing",
    icon: Settings,
    iconClass: "text-zinc-400",
    descClass: "text-zinc-400/90",
  },
] as const;

export default function AdminToolsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-white">Công cụ (ứng dụng)</h1>
        <Hint variant="tip" className="mt-3">
          Mở nhanh giao diện <strong>user</strong> — bạn vẫn đăng nhập admin, tiện test trải nghiệm khách.
        </Hint>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {tools.map((t) => (
          <Card key={t.href} className="bg-zinc-900 border-zinc-800">
            <CardHeader>
              <div className="flex items-start gap-3">
                <t.icon className={cn("size-5 mt-0.5 shrink-0", t.iconClass)} />
                <div>
                  <CardTitle className="text-lg text-white">{t.label}</CardTitle>
                  <CardDescription className={t.descClass}>{t.desc}</CardDescription>
                </div>
              </div>
              <Link
                href={t.href}
                className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "mt-2 w-fit bg-zinc-100 text-zinc-900")}
              >
                Mở
              </Link>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
}
