import Link from "next/link";
import {
  ArrowLeft,
  CreditCard,
  Database,
  LayoutDashboard,
  LogOut,
  Palette,
  Puzzle,
  ScrollText,
  Users,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { signOut } from "@/app/(dashboard)/actions";

const nav = [
  { href: "/admin/overview", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/admin/users", label: "Người dùng", icon: Users },
  { href: "/admin/billing", label: "Doanh thu & gói", icon: CreditCard },
  { href: "/admin/system-logs", label: "Token & lỗi", icon: ScrollText },
  { href: "/admin/storage", label: "Lưu trữ", icon: Database },
  { href: "/admin/appearance", label: "Giao diện & tính năng", icon: Palette },
  { href: "/admin/tools", label: "Công cụ (app)", icon: Puzzle },
];

export function AdminShell({
  children,
  userEmail,
}: {
  children: React.ReactNode;
  userEmail?: string | null;
}) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-zinc-950 text-zinc-100">
      <aside className="w-full md:w-56 border-b md:border-b-0 md:border-r border-zinc-800 bg-zinc-900 flex flex-col shrink-0">
        <div className="p-4 border-b border-zinc-800">
          <div className="font-semibold tracking-tight text-white">Admin</div>
          {userEmail ? (
            <p className="text-xs text-zinc-500 truncate mt-1" title={userEmail}>
              {userEmail}
            </p>
          ) : null}
        </div>
        <nav className="flex md:flex-col gap-1 p-2 overflow-x-auto">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-white whitespace-nowrap"
            >
              <Icon className="size-4 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto p-2 border-t border-zinc-800 space-y-1 hidden md:block">
          <Link
            href="/dashboard"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "w-full justify-start gap-2 text-zinc-400 hover:text-white hover:bg-zinc-800",
            )}
          >
            <ArrowLeft className="size-4" />
            Về ứng dụng
          </Link>
          <form action={signOut}>
            <Button
              type="submit"
              variant="ghost"
              className="w-full justify-start gap-2 text-zinc-400 hover:text-white"
              size="sm"
            >
              <LogOut className="size-4" />
              Đăng xuất
            </Button>
          </form>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">{children}</main>
    </div>
  );
}
