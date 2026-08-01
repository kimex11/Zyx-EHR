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
