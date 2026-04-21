import type { Profile } from "@/types";

/** RBAC: cột `role` hoặc legacy `is_admin` */
export function isAdminProfile(p: Profile | null | undefined): boolean {
  if (!p) return false;
  if (p.role === "admin") return true;
  return Boolean(p.is_admin);
}
