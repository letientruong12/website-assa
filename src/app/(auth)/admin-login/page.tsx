import { Suspense } from "react";
import { LoginForm } from "../login/login-form";

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="text-center text-sm text-muted-foreground py-8">Đang tải...</div>}>
      <LoginForm
        defaultNext="/admin/overview"
        title="Admin — đăng nhập"
        description="Chỉ tài khoản có role admin mới vào được khu vực /admin."
        footer="admin"
      />
    </Suspense>
  );
}
