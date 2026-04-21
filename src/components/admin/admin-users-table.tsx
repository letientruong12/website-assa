"use client";

import { useEffect, useState } from "react";
import type { AdminUserRow } from "@/lib/admin-users";
import {
  adminDeleteUser,
  adminGiftCredits,
  adminSetBanned,
  adminUpdateUserProfile,
} from "@/app/(admin)/actions";
import type { Profile, SubscriptionStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { format } from "@/lib/utils";
import { useRouter } from "next/navigation";

const statuses: SubscriptionStatus[] = ["trial", "active", "past_due", "canceled", "expired"];

function toDatetimeLocalValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function AdminUsersTable({ rows }: { rows: AdminUserRow[] }) {
  const router = useRouter();
  const [edit, setEdit] = useState<AdminUserRow | null>(null);
  const [trialEndLocal, setTrialEndLocal] = useState("");
  const [delId, setDelId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (edit?.profile?.trial_ends_at) {
      setTrialEndLocal(toDatetimeLocalValue(edit.profile.trial_ends_at));
    } else {
      setTrialEndLocal("");
    }
  }, [edit]);

  async function save() {
    if (!edit?.profile) return;
    setLoading(true);
    try {
      const p = edit.profile;
      await adminUpdateUserProfile(edit.user.id, {
        subscription_status: p.subscription_status,
        is_admin: p.is_admin ?? false,
        trial_requests_remaining: p.trial_requests_remaining,
        monthly_token_budget: p.monthly_token_budget,
        trial_ends_at: trialEndLocal ? new Date(trialEndLocal).toISOString() : null,
        full_name: p.full_name,
      });
      toast.success("Đã lưu");
      setEdit(null);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Lỗi");
    }
    setLoading(false);
  }

  async function remove() {
    if (!delId) return;
    setLoading(true);
    try {
      await adminDeleteUser(delId);
      toast.success("Đã xóa user");
      setDelId(null);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Lỗi");
    }
    setLoading(false);
  }

  async function giftCredits(userId: string) {
    setBusyId(userId);
    try {
      await adminGiftCredits(userId, 1000);
      toast.success("Đã tặng 1000 credit");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Lỗi");
    }
    setBusyId(null);
  }

  async function toggleBan(userId: string, currentlyBanned: boolean) {
    setBusyId(userId);
    try {
      await adminSetBanned(userId, !currentlyBanned);
      toast.success(currentlyBanned ? "Đã mở khóa tài khoản" : "Đã khóa tài khoản");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Lỗi");
    }
    setBusyId(null);
  }

  function openEdit(row: AdminUserRow) {
    if (!row.profile) {
      toast.error("Không có bản ghi profile — kiểm tra trigger public.handle_new_user.");
      return;
    }
    setEdit({ ...row, profile: { ...row.profile } });
  }

  return (
    <>
      <div className="rounded-md border border-zinc-800 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-zinc-900 text-zinc-400 border-b border-zinc-800">
            <tr>
              <th className="p-3 font-medium">Email</th>
              <th className="p-3 font-medium">Đăng ký</th>
              <th className="p-3 font-medium">Gói</th>
              <th className="p-3 font-medium">Credit</th>
              <th className="p-3 font-medium">Token kỳ</th>
              <th className="p-3 font-medium">Admin</th>
              <th className="p-3 font-medium">Khóa</th>
              <th className="p-3 font-medium">Trial còn</th>
              <th className="p-3 font-medium min-w-[220px]"></th>
            </tr>
          </thead>
          <tbody className="text-zinc-200">
            {rows.map((row) => (
              <tr key={row.user.id} className="border-b border-zinc-800/80 hover:bg-zinc-900/50">
                <td className="p-3 max-w-[220px] truncate" title={row.user.email}>
                  {row.user.email ?? "—"}
                </td>
                <td className="p-3 text-zinc-500 whitespace-nowrap">
                  {row.user.created_at ? format(new Date(row.user.created_at)) : "—"}
                </td>
                <td className="p-3">{row.profile?.subscription_status ?? "—"}</td>
                <td className="p-3 font-heading text-sm font-semibold tabular-nums text-zinc-100">
                  {(row.profile?.credit_balance ?? 0).toLocaleString("vi-VN")}
                </td>
                <td className="p-3 tabular-nums text-zinc-400">
                  {row.profile?.tokens_used_this_period ?? 0}
                  <span className="text-zinc-600"> / {row.profile?.monthly_token_budget ?? "—"}</span>
                </td>
                <td className="p-3">{row.profile?.is_admin ? "Có" : "—"}</td>
                <td className="p-3">
                  {row.profile?.banned_at ? (
                    <span className="text-red-400 text-xs">Đã khóa</span>
                  ) : (
                    <span className="text-zinc-500">—</span>
                  )}
                </td>
                <td className="p-3">{row.profile?.trial_requests_remaining ?? "—"}</td>
                <td className="p-3 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    type="button"
                    disabled={!row.profile || busyId === row.user.id}
                    onClick={() => void giftCredits(row.user.id)}
                  >
                    +1000 credit
                  </Button>
                  <Button
                    size="sm"
                    variant={row.profile?.banned_at ? "secondary" : "outline"}
                    type="button"
                    disabled={!row.profile || busyId === row.user.id}
                    onClick={() => void toggleBan(row.user.id, !!row.profile?.banned_at)}
                  >
                    {row.profile?.banned_at ? "Mở khóa" : "Khóa"}
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    type="button"
                    disabled={!row.profile}
                    onClick={() => openEdit(row)}
                  >
                    Sửa
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    type="button"
                    onClick={() => setDelId(row.user.id)}
                  >
                    Xóa
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Sheet open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <SheetContent className="bg-zinc-950 border-zinc-800 text-zinc-100 sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="text-white">Sửa người dùng</SheetTitle>
            <SheetDescription className="text-zinc-500">{edit?.user.email}</SheetDescription>
          </SheetHeader>
          {edit?.profile && (
            <div className="space-y-4 mt-6">
              <div className="space-y-2">
                <Label>Tên hiển thị</Label>
                <Input
                  value={edit.profile.full_name ?? ""}
                  onChange={(e) =>
                    setEdit({
                      ...edit,
                      profile: { ...edit.profile!, full_name: e.target.value },
                    })
                  }
                  className="bg-zinc-900 border-zinc-700"
                />
              </div>
              <div className="space-y-2">
                <Label>Gói (subscription_status)</Label>
                <Select
                  value={edit.profile.subscription_status}
                  onValueChange={(v) =>
                    setEdit({
                      ...edit,
                      profile: { ...edit.profile!, subscription_status: v as SubscriptionStatus },
                    })
                  }
                >
                  <SelectTrigger className="bg-zinc-900 border-zinc-700">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_admin"
                  checked={edit.profile.is_admin ?? false}
                  onChange={(e) =>
                    setEdit({
                      ...edit,
                      profile: { ...edit.profile!, is_admin: e.target.checked },
                    })
                  }
                  className="rounded border-zinc-600"
                />
                <Label htmlFor="is_admin">Admin (unlimited)</Label>
              </div>
              <div className="space-y-2">
                <Label>Lượt trial còn</Label>
                <Input
                  type="number"
                  value={edit.profile.trial_requests_remaining}
                  onChange={(e) =>
                    setEdit({
                      ...edit,
                      profile: {
                        ...edit.profile!,
                        trial_requests_remaining: Number(e.target.value),
                      },
                    })
                  }
                  className="bg-zinc-900 border-zinc-700"
                />
              </div>
              <div className="space-y-2">
                <Label>Token budget / kỳ</Label>
                <Input
                  type="number"
                  value={edit.profile.monthly_token_budget}
                  onChange={(e) =>
                    setEdit({
                      ...edit,
                      profile: {
                        ...edit.profile!,
                        monthly_token_budget: Number(e.target.value),
                      },
                    })
                  }
                  className="bg-zinc-900 border-zinc-700"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="trial_ends">Trial đến (giờ máy bạn)</Label>
                <Input
                  id="trial_ends"
                  type="datetime-local"
                  value={trialEndLocal}
                  onChange={(e) => setTrialEndLocal(e.target.value)}
                  className="bg-zinc-900 border-zinc-700"
                />
              </div>
              <Button className="w-full" type="button" disabled={loading} onClick={() => void save()}>
                Lưu
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!delId} onOpenChange={(o) => !o && setDelId(null)}>
        <AlertDialogContent className="bg-zinc-950 border-zinc-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">Xóa user?</AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-400">
              Xóa vĩnh viễn tài khoản Auth và dữ liệu liên quan (profiles, documents, …). Không hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-zinc-900 border-zinc-700 text-zinc-200">Hủy</AlertDialogCancel>
            <Button
              variant="destructive"
              type="button"
              disabled={loading}
              onClick={() => void remove()}
            >
              Xóa
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
