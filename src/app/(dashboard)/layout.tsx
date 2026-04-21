import { DashboardShell } from "@/components/shared/dashboard-shell";

export default function DashboardRouteLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
