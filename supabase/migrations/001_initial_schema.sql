-- WebsiteAI SaaS — chạy trong Supabase SQL Editor hoặc qua CLI migrate
-- Bật Google + Email trong Authentication > Providers

create extension if not exists "pgcrypto";

-- Profiles (1-1 với auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  stripe_customer_id text unique,
  subscription_status text not null default 'trial'
    check (subscription_status in ('trial', 'active', 'past_due', 'canceled', 'expired')),
  trial_ends_at timestamptz not null default (now() + interval '3 days'),
  trial_requests_remaining int not null default 5,
  monthly_token_budget int not null default 100000,
  tokens_used_this_period int not null default 0,
  period_reset_at timestamptz not null default (date_trunc('month', now()) + interval '1 month'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  stripe_session_id text,
  stripe_invoice_id text,
  amount_cents int not null,
  currency text not null default 'usd',
  status text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  storage_path text not null,
  filename text not null,
  mime_type text not null,
  extracted_text text,
  created_at timestamptz not null default now()
);

create table if not exists public.doc_chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  document_id uuid not null references public.documents (id) on delete cascade,
  title text,
  created_at timestamptz not null default now()
);

create table if not exists public.doc_messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.doc_chats (id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  tokens_used int default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.content_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  prompt_slug text not null,
  inputs jsonb not null default '{}'::jsonb,
  output_html text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_documents_user on public.documents (user_id);
create index if not exists idx_doc_chats_doc on public.doc_chats (document_id);
create index if not exists idx_transactions_user on public.transactions (user_id);
create index if not exists idx_content_gen_user on public.content_generations (user_id);

-- Tự tạo profile khi đăng ký
create or replace function public.handle_new_user ()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user ();

-- RLS
alter table public.profiles enable row level security;
alter table public.transactions enable row level security;
alter table public.documents enable row level security;
alter table public.doc_chats enable row level security;
alter table public.doc_messages enable row level security;
alter table public.content_generations enable row level security;

create policy "Users read own profile" on public.profiles
  for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users own transactions" on public.transactions
  for select using (auth.uid() = user_id);

create policy "Users own documents" on public.documents
  for all using (auth.uid() = user_id);

create policy "Users own doc_chats" on public.doc_chats
  for all using (auth.uid() = user_id);

create policy "Users own doc_messages" on public.doc_messages
  for all using (
    exists (
      select 1 from public.doc_chats c
      where c.id = doc_messages.chat_id and c.user_id = auth.uid()
    )
  );

create policy "Users own content_generations" on public.content_generations
  for all using (auth.uid() = user_id);

-- Storage: tạo bucket "documents" (private) trong Supabase Dashboard, policy:
-- INSERT/SELECT/DELETE where auth.uid()::text = (storage.foldername(name))[1]

comment on table public.profiles is 'Trial: trong 3 ngày và tối đa 5 lượt AI; Pro: monthly_token_budget';
