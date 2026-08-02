# Zyx EHR

An electronic health record. Marketing site, authentication, and clinical
application in one Next.js project.

**This system is not HIPAA-compliant. Do not enter real patient data.**

## Requirements

- Node 20 or newer
- A running Docker daemon (for local Supabase). On this machine that is Colima:
  `colima start --cpu 4 --memory 8`

## Setup

1. `npm install`
2. `npx supabase start`, then copy the printed keys into `.env.local` using
   `.env.example` as the template.
3. `npx supabase db reset` to apply migrations and load fictional seed data.
4. `npm run seed:admin -- admin@northgate.test 'LocalDev-2026-northgate'`
5. `npm run dev` and open http://localhost:4400

Outbound mail in local development is captured by Mailpit at
http://127.0.0.1:54324. Supabase Studio is at http://127.0.0.1:54323.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server on port 4400 |
| `npm test` | Vitest unit tests |
| `npm run test:rls` | Row level security integration tests |
| `npm run e2e` | Playwright end-to-end tests, desktop and mobile |
| `npm run types:db` | Regenerate database types |
| `npm run seed:admin` | Create an administrator |

The database has no `psql` on the host. To query it directly:

```bash
docker exec supabase_db_Zyx_EHR psql -U postgres -c 'select count(*) from patients;'
```

## Color

`brand-500` (`#1B9CE0`) is the logo blue and the identity color. It fails WCAG
AA behind white text at 3.05:1, so anything interactive or text-bearing uses
`brand-700` (`#1475A8`) instead. Do not put white text on `brand-500`.

## Documents

- Specification: `docs/superpowers/specs/2026-08-01-zyx-ehr-design.md`
- Plans: `docs/superpowers/plans/`

## Status

Plan 1 of 3 complete: foundation, schema with row level security, auth, and the
application shell. Plan 2 is the EHR modules (patients, chart, schedule, tasks).
Plan 3 is the full marketing site with 3D and scroll motion. The current home
page is a temporary placeholder.
