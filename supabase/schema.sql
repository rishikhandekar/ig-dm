create extension if not exists pgcrypto;
create table ig_accounts(
  id uuid primary key default gen_random_uuid(),
  ig_user_id text unique not null, username text not null,
  access_token text not null, token_expires_at timestamptz not null,
  created_at timestamptz default now());
create table automations(
  id uuid primary key default gen_random_uuid(),
  ig_account_id uuid not null references ig_accounts(id) on delete cascade,
  name text not null default 'Untitled', media_id text, -- null = any post/reel
  media_thumb_url text, media_caption text,
  match_mode text not null default 'contains' check (match_mode in ('contains','exact','any')),
  keywords text[] not null default '{}',
  reply_enabled boolean not null default true, reply_variations text[] not null default '{}',
  dm_text text not null, dm_link text, dm_button_label text,
  active boolean not null default true, created_at timestamptz default now());
create table automation_logs(
  id uuid primary key default gen_random_uuid(),
  automation_id uuid references automations(id) on delete set null,
  ig_account_id uuid not null references ig_accounts(id) on delete cascade,
  comment_id text unique not null, media_id text, username text, comment_text text,
  reply_status text not null default 'skipped', dm_status text not null default 'pending',
  error text, created_at timestamptz default now());
create index on automations(ig_account_id, active);
create index on automation_logs(ig_account_id, created_at desc);
-- RLS: tables are locked to anon/authenticated roles. The app reads and writes only from
-- server routes using the service-role key (bypasses RLS), scoped by a signed session cookie.
alter table ig_accounts enable row level security;
alter table automations enable row level security;
alter table automation_logs enable row level security;
create policy "deny anon ig_accounts" on ig_accounts for all to anon, authenticated using (false);
create policy "deny anon automations" on automations for all to anon, authenticated using (false);
create policy "deny anon logs" on automation_logs for all to anon, authenticated using (false);

-- Safe to re-run on a database created from the first version:
alter table automations add column if not exists media_thumb_url text;
alter table automations add column if not exists media_caption text;
