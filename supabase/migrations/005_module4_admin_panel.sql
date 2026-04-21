-- Module 4: RBAC role, credit tặng, ban, usage_logs, dung lượng file

alter table public.profiles
  add column if not exists role text not null default 'user'
    check (role in ('user', 'admin'));

update public.profiles set role = 'admin' where is_admin = true;

alter table public.profiles
  add column if not exists credit_balance int not null default 0;

alter table public.profiles
  add column if not exists banned_at timestamptz;

comment on column public.profiles.role is 'user | admin (RBAC backoffice)';
comment on column public.profiles.credit_balance is 'Credit tặng (trừ trước khi tính vào monthly quota)';
comment on column public.profiles.banned_at is 'Không null = tài khoản bị khóa';

alter table public.documents
  add column if not exists file_size_bytes bigint not null default 0;

create table if not exists public.usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  route text,
  model text,
  tokens_in int,
  tokens_out int,
  duration_ms int,
  ok boolean not null default true,
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists idx_usage_logs_created on public.usage_logs (created_at desc);
create index if not exists idx_usage_logs_user on public.usage_logs (user_id);
create index if not exists idx_usage_logs_ok on public.usage_logs (ok) where ok = false;

alter table public.usage_logs enable row level security;

-- Chặn user tự sửa role / credit / ban (giống is_admin)
create or replace function public.profiles_prevent_is_admin_self_grant ()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'update'
     and coalesce((select auth.jwt()->>'role'), '') = 'authenticated' then
    if new.is_admin is distinct from old.is_admin then
      raise exception 'Không thể tự đặt is_admin — chỉ SQL/service role.';
    end if;
    if new.role is distinct from old.role then
      raise exception 'Không thể tự đặt role — chỉ admin.';
    end if;
    if new.banned_at is distinct from old.banned_at then
      raise exception 'Không thể tự đặt banned_at — chỉ admin.';
    end if;
    if new.credit_balance is distinct from old.credit_balance then
      raise exception 'Không thể tự chỉnh credit_balance — chỉ admin.';
    end if;
  end if;
  return new;
end;
$$;
