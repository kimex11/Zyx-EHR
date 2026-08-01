-- Tenancy foundation. Every clinical table in later migrations is scoped by
-- org_id and gated by the helper functions defined here.

create extension if not exists "pgcrypto";

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create type public.member_role as enum ('admin', 'clinician', 'staff');

create table public.memberships (
  user_id uuid not null references auth.users (id) on delete cascade,
  org_id uuid not null references public.organizations (id) on delete cascade,
  role public.member_role not null default 'staff',
  created_at timestamptz not null default now(),
  primary key (user_id, org_id)
);

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  credentials text not null default '',
  avatar_url text
);

-- Membership test. security definer so that the policy on memberships itself
-- does not recurse. search_path is pinned to defeat search_path hijacking.
create or replace function public.is_member(org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.memberships m
    where m.org_id = org and m.user_id = auth.uid()
  );
$$;

create or replace function public.has_role(org uuid, roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.memberships m
    where m.org_id = org
      and m.user_id = auth.uid()
      and m.role::text = any (roles)
  );
$$;

alter table public.organizations enable row level security;
alter table public.memberships enable row level security;
alter table public.profiles enable row level security;

create policy org_select on public.organizations
  for select using (public.is_member(id));

create policy membership_select on public.memberships
  for select using (public.is_member(org_id));

create policy membership_write on public.memberships
  for all using (public.has_role(org_id, array['admin']))
  with check (public.has_role(org_id, array['admin']));

create policy profile_select on public.profiles
  for select using (
    user_id = auth.uid()
    or exists (
      select 1
      from public.memberships mine
      join public.memberships theirs on theirs.org_id = mine.org_id
      where mine.user_id = auth.uid() and theirs.user_id = profiles.user_id
    )
  );

create policy profile_update on public.profiles
  for update using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- PostgREST connects as anon, authenticated, or service_role. Those roles need
-- table grants before RLS is ever consulted. RLS, not the grant, is what
-- restricts which rows each caller sees.
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
grant execute on all functions in schema public to anon, authenticated, service_role;
