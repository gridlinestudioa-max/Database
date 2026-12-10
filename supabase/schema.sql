-- Personal Files database: tables and privacy rules.
-- Paste this whole file into Supabase: SQL Editor > New query > Run.
-- Safe to run more than once.

create extension if not exists pgcrypto;

-- One row per database (e.g. "Personal Files", "Taxes"). Its columns live in `columns`.
create table if not exists public.databases (
  id         uuid primary key default gen_random_uuid(),
  owner      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 60),
  columns    jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- One row per record. Field values live in `data`, keyed by column key.
create table if not exists public.records (
  id          uuid primary key default gen_random_uuid(),
  database_id uuid not null references public.databases(id) on delete cascade,
  owner       uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data        jsonb not null default '{}'::jsonb,
  ts          bigint not null default (extract(epoch from now()) * 1000)::bigint,
  sample      boolean not null default false,
  updated_at  timestamptz not null default now()
);
create index if not exists records_database_id_idx on public.records (database_id);
create index if not exists databases_owner_idx on public.databases (owner);

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists records_touch on public.records;
create trigger records_touch before update on public.records
  for each row execute function public.touch_updated_at();

-- Row level security: every signed-in person sees and changes only their own rows.
alter table public.databases enable row level security;
alter table public.records   enable row level security;

drop policy if exists "own databases" on public.databases;
create policy "own databases" on public.databases
  for all to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()));

drop policy if exists "own records" on public.records;
create policy "own records" on public.records
  for all to authenticated
  using (owner = (select auth.uid()))
  with check (
    owner = (select auth.uid())
    and exists (select 1 from public.databases d
                where d.id = database_id and d.owner = (select auth.uid()))
  );

-- Only signed-in users reach these tables; the public (anon) role gets nothing.
revoke all on public.databases, public.records from anon;
grant select, insert, update, delete on public.databases, public.records to authenticated;

-- Per-person app settings (toolbar tools, order, position, colors, view).
create table if not exists public.user_settings (
  owner      uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  prefs      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.user_settings enable row level security;
drop policy if exists "own settings" on public.user_settings;
create policy "own settings" on public.user_settings
  for all to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()));
revoke all on public.user_settings from anon;
grant select, insert, update, delete on public.user_settings to authenticated;

-- Contents: what each category / project code means, kept with its database.
alter table public.databases add column if not exists contents jsonb not null default '{}'::jsonb;
