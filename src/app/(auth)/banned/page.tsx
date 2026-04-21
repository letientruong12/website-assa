import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { signOut } from "@/app/(dashboard)/actions";
import type { Profile } from "@/types";

export default async function BannedPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/banned");

  const { data: row } = await supabase.from("profiles").select("banned_at").eq("id", user.id).maybeSingle();
  const p = row as Pick<Profile, "banned_at"> | null;
  if (!p?.banned_at) redirect("/dashboard");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tài khoản đã bị khóa</CardTitle>
        <CardDescription>
          Bạn không thể dùng AI cho đến khi được mở khóa. Liên hệ hỗ trợ nếu cần.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Thời điểm khóa: {new Date(p.banned_at).toLocaleString("vi-VN")}
        </p>
        <div className="flex flex-col gap-2">
          <form action={signOut}>
            <Button type="submit" variant="outline" className="w-full">
              Đăng xuất
            </Button>
          </form>
          <Link href="/" className={cn(buttonVariants({ variant: "ghost" }), "w-full")}>
            Về trang chủ
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
