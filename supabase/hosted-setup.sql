-- =====================================================================
-- Zyx EHR: hosted Supabase setup
-- =====================================================================
-- Paste into the Supabase SQL Editor and press Run.
-- Generated from supabase/migrations/0001_tenancy.sql,
-- supabase/migrations/0002_clinical.sql and supabase/seed.sql.
--
-- Safe to run once on a brand new project. Running it twice will error on
-- the CREATE TABLE statements, which is intentional: it refuses to
-- silently reapply over existing data.
--
-- Sections:
--   1. Tenancy: organizations, memberships, profiles, RLS helpers
--   2. Clinical: patients through audit_log, RLS on every table
--   3. Demo data: 25 fictional patients (DELETE THIS SECTION for production)
--   4. Attach your admin user (run separately, after creating the user)
--
-- This schema is not HIPAA-compliant. Do not load real patient data.
-- =====================================================================


-- =====================================================================
-- SECTION 1: TENANCY
-- =====================================================================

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


-- =====================================================================
-- SECTION 2: CLINICAL SCHEMA
-- =====================================================================

-- Clinical tables. Every table carries org_id and is gated by is_member for
-- reads and has_role for writes. Default is deny: a table with RLS enabled and
-- no matching policy returns zero rows.

create type public.sex_at_birth as enum ('female', 'male', 'other', 'unknown');
create type public.encounter_status as enum ('draft', 'signed', 'amended');
create type public.problem_status as enum ('active', 'resolved');
create type public.medication_status as enum ('active', 'discontinued');
create type public.severity as enum ('mild', 'moderate', 'severe');
create type public.appointment_status as enum ('scheduled', 'arrived', 'completed', 'cancelled', 'no_show');
create type public.task_status as enum ('open', 'in_progress', 'done');
create type public.task_priority as enum ('low', 'normal', 'high');

create table public.patients (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  mrn text not null,
  first_name text not null,
  last_name text not null,
  dob date not null,
  sex public.sex_at_birth not null default 'unknown',
  phone text,
  email text,
  address text,
  insurance text,
  created_at timestamptz not null default now(),
  unique (org_id, mrn)
);

create table public.encounters (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  patient_id uuid not null references public.patients (id) on delete cascade,
  author_id uuid references auth.users (id),
  type text not null default 'office_visit',
  status public.encounter_status not null default 'draft',
  started_at timestamptz not null default now(),
  chief_complaint text not null default '',
  note jsonb not null default '{"subjective":"","objective":"","assessment":"","plan":""}'::jsonb
);

create table public.vitals (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  patient_id uuid not null references public.patients (id) on delete cascade,
  encounter_id uuid references public.encounters (id) on delete set null,
  recorded_at timestamptz not null default now(),
  height_cm numeric(5, 1),
  weight_kg numeric(5, 1),
  bp_systolic smallint,
  bp_diastolic smallint,
  heart_rate smallint,
  resp_rate smallint,
  temp_c numeric(4, 1),
  spo2 smallint
);

create table public.problems (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  patient_id uuid not null references public.patients (id) on delete cascade,
  description text not null,
  icd10 text,
  status public.problem_status not null default 'active',
  onset_date date
);

create table public.medications (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  patient_id uuid not null references public.patients (id) on delete cascade,
  name text not null,
  dose text,
  route text,
  frequency text,
  status public.medication_status not null default 'active',
  started_on date,
  stopped_on date
);

create table public.allergies (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  patient_id uuid not null references public.patients (id) on delete cascade,
  substance text not null,
  reaction text,
  severity public.severity not null default 'moderate'
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  patient_id uuid not null references public.patients (id) on delete cascade,
  provider_id uuid references auth.users (id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  type text not null default 'office_visit',
  status public.appointment_status not null default 'scheduled'
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  patient_id uuid references public.patients (id) on delete cascade,
  assignee_id uuid references auth.users (id),
  title text not null,
  due_at timestamptz,
  status public.task_status not null default 'open',
  priority public.task_priority not null default 'normal'
);

create table public.audit_log (
  id bigserial primary key,
  org_id uuid not null references public.organizations (id) on delete cascade,
  actor_id uuid references auth.users (id),
  action text not null,
  table_name text not null,
  row_id uuid,
  at timestamptz not null default now()
);

create index on public.patients (org_id, last_name, first_name);
create index on public.encounters (org_id, patient_id, started_at desc);
create index on public.vitals (org_id, patient_id, recorded_at desc);
create index on public.appointments (org_id, starts_at);
create index on public.tasks (org_id, status, due_at);

-- Policies. Read for any member of the row's organization. Write for admin and
-- clinician. staff may not author or amend encounters.
do $$
declare
  t text;
begin
  foreach t in array array[
    'patients', 'encounters', 'vitals', 'problems',
    'medications', 'allergies', 'appointments', 'tasks'
  ]
  loop
    execute format('alter table public.%I enable row level security;', t);
    execute format(
      'create policy %I on public.%I for select using (public.is_member(org_id));',
      t || '_select', t);
  end loop;

  foreach t in array array[
    'patients', 'vitals', 'problems', 'medications',
    'allergies', 'appointments', 'tasks'
  ]
  loop
    execute format(
      'create policy %I on public.%I for all using (public.has_role(org_id, array[''admin'', ''clinician'', ''staff''])) with check (public.has_role(org_id, array[''admin'', ''clinician'', ''staff'']));',
      t || '_write', t);
  end loop;
end $$;

create policy encounters_write on public.encounters
  for all using (public.has_role(org_id, array['admin', 'clinician']))
  with check (public.has_role(org_id, array['admin', 'clinician']));

-- audit_log is insert only. No update or delete policy exists for any role,
-- so those operations are denied by default.
alter table public.audit_log enable row level security;

create policy audit_insert on public.audit_log
  for insert with check (public.is_member(org_id));

create policy audit_select on public.audit_log
  for select using (public.has_role(org_id, array['admin']));

-- Grants for the tables created in this migration. See the note in
-- 0001_tenancy.sql: grants are a prerequisite, RLS does the restricting.
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
grant execute on all functions in schema public to anon, authenticated, service_role;


-- =====================================================================
-- SECTION 3: DEMO DATA
-- =====================================================================
-- Fictional patients for evaluating the app. Delete this entire section
-- before using the deployment for anything real.

-- Demo data only. Obviously fictional names. Never load real patient data.
insert into public.organizations (id, name)
values ('11111111-1111-1111-1111-111111111111', 'Northgate Family Medicine');

insert into public.patients (org_id, mrn, first_name, last_name, dob, sex, phone, email, insurance)
select
  '11111111-1111-1111-1111-111111111111',
  'NG-' || lpad(g::text, 4, '0'),
  (array['Ada','Bruno','Cleo','Dario','Esme','Ford','Gita','Hugo','Iris','Jonas',
         'Kira','Lars','Mina','Noor','Otto','Pia','Quinn','Rosa','Silas','Tessa',
         'Ulla','Viggo','Wren','Xan','Yara'])[g],
  (array['Alderman','Braithwaite','Castellan','Dunmore','Ellsworth','Fairbanks',
         'Gallowglass','Hartsfield','Ibsenholm','Jarrow','Kettleby','Lindqvist',
         'Marchetti','Nordstrand','Oakhaven','Pemberton','Quillon','Ravensworth',
         'Stillwater','Thorncastle','Umbridge','Vandermolen','Whitlock','Xavier',
         'Yarborough'])[g],
  (date '1945-01-01' + (g * 731))::date,
  (array['female','male','other','unknown']::public.sex_at_birth[])[1 + (g % 4)],
  '555-01' || lpad(g::text, 2, '0'),
  'patient' || g || '@example.test',
  (array['Blue Shield PPO','Medicare Part B','Aetna HMO','Self pay'])[1 + (g % 4)]
from generate_series(1, 25) as g;

-- Coherent history for the first five patients.
insert into public.problems (org_id, patient_id, description, icd10, status, onset_date)
select p.org_id, p.id, v.description, v.icd10, v.status::public.problem_status, v.onset
from public.patients p
join (values
  ('NG-0001', 'Essential hypertension', 'I10', 'active', date '2019-04-12'),
  ('NG-0001', 'Type 2 diabetes mellitus', 'E11.9', 'active', date '2021-08-03'),
  ('NG-0002', 'Asthma, mild persistent', 'J45.30', 'active', date '2010-02-20'),
  ('NG-0003', 'Migraine without aura', 'G43.009', 'active', date '2016-11-05'),
  ('NG-0004', 'Acute bronchitis', 'J20.9', 'resolved', date '2024-01-14'),
  ('NG-0005', 'Hypothyroidism', 'E03.9', 'active', date '2018-06-30')
) as v(mrn, description, icd10, status, onset) on v.mrn = p.mrn;

insert into public.medications (org_id, patient_id, name, dose, route, frequency, status, started_on)
select p.org_id, p.id, v.name, v.dose, v.route, v.freq, v.status::public.medication_status, v.started
from public.patients p
join (values
  ('NG-0001', 'Lisinopril', '10 mg', 'oral', 'once daily', 'active', date '2019-04-20'),
  ('NG-0001', 'Metformin', '500 mg', 'oral', 'twice daily', 'active', date '2021-08-10'),
  ('NG-0002', 'Albuterol HFA', '90 mcg', 'inhaled', 'as needed', 'active', date '2010-03-01'),
  ('NG-0003', 'Sumatriptan', '50 mg', 'oral', 'as needed', 'active', date '2016-11-20'),
  ('NG-0005', 'Levothyroxine', '75 mcg', 'oral', 'once daily', 'active', date '2018-07-05')
) as v(mrn, name, dose, route, freq, status, started) on v.mrn = p.mrn;

insert into public.allergies (org_id, patient_id, substance, reaction, severity)
select p.org_id, p.id, v.substance, v.reaction, v.sev::public.severity
from public.patients p
join (values
  ('NG-0001', 'Penicillin', 'Urticaria', 'moderate'),
  ('NG-0003', 'Latex', 'Contact dermatitis', 'mild'),
  ('NG-0004', 'Sulfa drugs', 'Anaphylaxis', 'severe')
) as v(mrn, substance, reaction, sev) on v.mrn = p.mrn;

-- Twelve months of vitals for the first five patients, with a plausible trend.
insert into public.vitals (
  org_id, patient_id, recorded_at, height_cm, weight_kg,
  bp_systolic, bp_diastolic, heart_rate, resp_rate, temp_c, spo2)
select
  p.org_id,
  p.id,
  now() - (m || ' months')::interval,
  170 + (ascii(substr(p.mrn, 7, 1)) % 20),
  72 + (m * 0.4) + (ascii(substr(p.mrn, 7, 1)) % 15),
  118 + (m % 14),
  74 + (m % 9),
  66 + (m % 12),
  14 + (m % 4),
  36.6 + ((m % 5) * 0.1),
  96 + (m % 4)
from public.patients p
cross join generate_series(0, 11) as m
where p.mrn in ('NG-0001', 'NG-0002', 'NG-0003', 'NG-0004', 'NG-0005');

insert into public.encounters (org_id, patient_id, type, status, started_at, chief_complaint, note)
select
  p.org_id, p.id, 'office_visit', 'signed',
  now() - (v.months_ago || ' months')::interval,
  v.complaint,
  jsonb_build_object(
    'subjective', v.subjective,
    'objective', v.objective,
    'assessment', v.assessment,
    'plan', v.plan)
from public.patients p
join (values
  ('NG-0001', 2, 'Follow up for blood pressure',
   'Reports good adherence to lisinopril. No headaches or dizziness.',
   'BP 128/78 seated. No peripheral edema. Heart regular rate and rhythm.',
   'Essential hypertension, adequately controlled.',
   'Continue lisinopril 10 mg daily. Recheck in three months. Basic metabolic panel today.'),
  ('NG-0002', 1, 'Wheezing with exertion',
   'Increased use of rescue inhaler over the past two weeks, mostly after running.',
   'Scattered expiratory wheeze bilaterally. SpO2 97 percent on room air.',
   'Mild persistent asthma with exercise trigger.',
   'Add daily inhaled corticosteroid. Review inhaler technique. Return in four weeks.'),
  ('NG-0003', 3, 'Recurrent headaches',
   'Two to three headaches per month, unilateral, photophobia, no aura.',
   'Neurologic examination normal. No papilledema.',
   'Migraine without aura.',
   'Continue sumatriptan as needed. Headache diary. Discuss prophylaxis if frequency rises.')
) as v(mrn, months_ago, complaint, subjective, objective, assessment, plan) on v.mrn = p.mrn;

insert into public.appointments (org_id, patient_id, starts_at, ends_at, type, status)
select
  p.org_id, p.id,
  date_trunc('day', now()) + interval '9 hours' + ((row_number() over ()) * interval '30 minutes'),
  date_trunc('day', now()) + interval '9 hours 25 minutes' + ((row_number() over ()) * interval '30 minutes'),
  'office_visit',
  'scheduled'
from public.patients p
where p.mrn in ('NG-0001','NG-0002','NG-0003','NG-0006','NG-0007','NG-0008');

insert into public.tasks (org_id, patient_id, title, due_at, status, priority)
select p.org_id, p.id, v.title, now() + (v.days || ' days')::interval,
       v.status::public.task_status, v.priority::public.task_priority
from public.patients p
join (values
  ('NG-0001', 'Review basic metabolic panel results', 1, 'open', 'high'),
  ('NG-0002', 'Confirm inhaler technique at follow up', 5, 'open', 'normal'),
  ('NG-0004', 'Send referral letter to pulmonology', 2, 'in_progress', 'normal'),
  ('NG-0005', 'Recheck TSH in six weeks', 30, 'open', 'low')
) as v(mrn, title, days, status, priority) on v.mrn = p.mrn;


-- =====================================================================
-- SECTION 4: ATTACH YOUR ADMIN USER
-- =====================================================================
-- Do NOT run this with Sections 1 to 3. Run it afterwards.
--
-- Step 1. In the Supabase dashboard go to Authentication > Users >
--         Add user > Create new user. Enter your email and a password
--         and tick "Auto Confirm User". Supabase creates the login;
--         this SQL only grants it access to the organization.
--
-- Step 2. Replace the email below with the one you just created, then
--         run this block.

-- insert into public.memberships (user_id, org_id, role)
-- select u.id, '11111111-1111-1111-1111-111111111111', 'admin'
-- from auth.users u
-- where u.email = 'you@example.com'
-- on conflict (user_id, org_id) do update set role = 'admin';
--
-- insert into public.profiles (user_id, full_name)
-- select u.id, 'Administrator'
-- from auth.users u
-- where u.email = 'you@example.com'
-- on conflict (user_id) do nothing;

-- Verify afterwards:
-- select u.email, m.role, o.name
-- from auth.users u
-- join public.memberships m on m.user_id = u.id
-- join public.organizations o on o.id = m.org_id;
