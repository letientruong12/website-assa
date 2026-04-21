-- Admin test: không giới hạn trial/token (xử lý ở app qua cột is_admin)
-- Chạy sau 001 (và 002 nếu có).

alter table public.profiles
  add column if not exists is_admin boolean not null default false;

comment on column public.profiles.is_admin is 'true = gói unlimited khi test; chỉ đổi qua SQL hoặc service role';

-- Không cho user đăng nhập tự sửa is_admin (PostgREST dùng JWT role authenticated)
create or replace function public.profiles_prevent_is_admin_self_grant ()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'update'
     and new.is_admin is distinct from old.is_admin
     and coalesce((select auth.jwt()->>'role'), '') = 'authenticated' then
    raise exception 'Không thể tự đặt is_admin — chỉ cập nhật trong SQL Editor (postgres) hoặc service role.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_lock_is_admin on public.profiles;
create trigger trg_profiles_lock_is_admin
  before update on public.profiles
  for each row
  execute function public.profiles_prevent_is_admin_self_grant ();
