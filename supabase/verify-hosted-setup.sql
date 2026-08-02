select 'functions' as check, string_agg(p.proname || '(' || pg_get_function_arguments(p.oid) || ')', ', ' order by p.proname) as value
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('is_member','has_role')
union all
select 'function security', string_agg(p.proname || '=' || case when p.prosecdef then 'definer' else 'INVOKER (WRONG)' end, ', ' order by p.proname)
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('is_member','has_role')
union all
select 'function search_path', string_agg(p.proname || '=' || coalesce(array_to_string(p.proconfig, ','), 'UNPINNED (WRONG)'), ', ' order by p.proname)
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('is_member','has_role')
union all
select 'tables', count(*)::text from pg_class where relnamespace='public'::regnamespace and relkind='r'
union all
select 'tables WITHOUT rls', coalesce(nullif(string_agg(relname, ', '), ''), 'none') from pg_class
where relnamespace='public'::regnamespace and relkind='r' and relrowsecurity=false
union all
select 'policies', count(*)::text from pg_policies where schemaname='public'
union all
select 'audit_log write policies (want insert only)', string_agg(cmd, ', ' order by cmd) from pg_policies where schemaname='public' and tablename='audit_log'
union all
select 'encounters policies', string_agg(policyname || ':' || cmd, ', ' order by policyname) from pg_policies where schemaname='public' and tablename='encounters'
union all
select 'grants to anon/auth/service', count(distinct grantee)::text from information_schema.role_table_grants
where table_schema='public' and grantee in ('anon','authenticated','service_role')
union all
select 'enum member_role', string_agg(enumlabel, ', ' order by enumsortorder) from pg_enum e join pg_type t on t.oid=e.enumtypid where t.typname='member_role'
union all
select 'organizations', count(*)::text from public.organizations
union all
select 'patients', count(*)::text from public.patients
union all
select 'vitals', count(*)::text from public.vitals
union all
select 'encounters', count(*)::text from public.encounters
union all
select 'appointments', count(*)::text from public.appointments
union all
select 'memberships (should be 1 after you attach your admin)', count(*)::text from public.memberships
union all
select 'profiles (should be 1 after you attach your admin)', count(*)::text from public.profiles;
