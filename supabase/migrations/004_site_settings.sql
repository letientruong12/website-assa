-- Cấu hình site (giao diện + bật/tắt tính năng) — đọc public, ghi qua Admin API (service role)

create table if not exists public.site_settings (
  id text primary key default 'default',
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id, settings)
values (
  'default',
  '{
    "branding": { "appName": "WebsiteAI", "tagline": "Trợ lý tài liệu & Content" },
    "theme": { "primary": "oklch(0.45 0.2 264)" },
    "features": { "docChat": true, "contentGen": true, "showPricing": true }
  }'::jsonb
)
on conflict (id) do nothing;

alter table public.site_settings enable row level security;

create policy "site_settings read all"
  on public.site_settings for select
  to anon, authenticated
  using (true);

comment on table public.site_settings is 'Chỉ cập nhật qua API admin (service role); mọi người đọc được để áp branding.';
