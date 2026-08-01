# Zyx EHR: Design Specification

Date: 2026-08-01
Status: Approved for planning
Source brief: `appshell.md`

## 1. Context and Product Definition

Zyx EHR is an Electronic Health Record product. This project delivers three things
in one codebase:

1. A public marketing site that sells the EHR.
2. Supabase email/password authentication.
3. An authenticated EHR application shell with core clinical modules.

### What was verified during discovery

- `zyxvirtualsolutions.com` is a Squarespace parking page reading "Coming Soon".
  It contains no positioning copy, so no marketing copy could be sourced from it.
- `ehr.zyxvirtualsolutions.com` 302-redirects to a Google Apps Script web app
  titled "Zyx Virtual Solutions Training EHR". An existing product therefore
  exists. It was not logged into during discovery. Migration from it is out of
  scope for this cycle.
- The reference folder (`Contents/`) holds exactly one asset, `logo.jpeg`. No page
  copy, no screenshots, no content documents.
- UI/UX reference is `actiumhealth.com`. Its page structure was captured and is
  mirrored in section 5 below.

### Consequence for content

Because no verified Zyx copy exists, all customer names, testimonials, metrics,
case studies and ROI figures ship as visibly marked placeholder components. They
are never rendered as plausible-looking fabricated proof. Structural and
descriptive copy about the product itself is written from the verified fact that
Zyx EHR is an EHR.

## 2. Scope

### In scope

- Marketing site, full replica of the reference site's structure and craft level,
  rebranded to Zyx blue, with 3D and scroll motion.
- Supabase auth: login, session handling, route guarding, password reset.
- EHR app shell: Dashboard, Patients, Patient Chart, Schedule, Tasks.
- Real Supabase schema with migrations, row level security on every table, and a
  fictional seed dataset.
- Placeholder routes for every nav item not yet built.

### Out of scope

Stated explicitly so nothing is implied by omission:

- HIPAA compliance. See section 10.
- E-prescribing, lab orders and results, billing and claims, telehealth, patient
  portal, secure messaging, analytics.
- Real customer proof points.
- Data migration from the existing Apps Script EHR.
- Self-serve account signup. Users are invited.

## 3. Technical Architecture

Single Next.js 15 application, App Router, TypeScript, Tailwind CSS v4,
shadcn/ui primitives. Deployed to Vercel.

```
app/
  (marketing)/                  public, statically rendered
    page.tsx                    home
    products/                   placeholder
    solutions/                  placeholder
    resources/                  placeholder
    company/                    placeholder
  (auth)/
    login/
    forgot-password/
    callback/
  (app)/                        auth-gated, server components
    dashboard/
    patients/
    patients/[id]/              chart, tabbed
    schedule/
    tasks/
  layout.tsx
lib/
  supabase/server.ts            server client, cookie-aware
  supabase/client.ts            browser client
  supabase/middleware.ts        session refresh helper
  data/                         typed query functions, one per entity
components/
  ui/                           shadcn primitives
  marketing/                    landing sections
  chart/                        clinical chart components
  motion/                       scroll and WebGL wrappers
supabase/
  migrations/
  seed.sql
middleware.ts
```

### Boundaries

- The marketing route group ships no Supabase client code.
- The app route group ships no WebGL code.
- Both consume the same design tokens and the same `components/ui` primitives.
  They share nothing else.
- All database access goes through `lib/data/*`. Components never build queries
  inline. This keeps query logic testable in isolation and keeps chart components
  free of data-fetching concerns.

### Routing and guarding

`middleware.ts` refreshes the Supabase session on every request and guards
`(app)/*`. An unauthenticated request to an app route redirects to
`/login?next=<path>`. An authenticated request to `/login` redirects to
`/dashboard`.

## 4. Design System

Derived from the Zyx logo. The reference site's purple is fully replaced by the
logo's blue. No purple appears anywhere in the output.

### Color tokens

| Token | Value | Use |
| --- | --- | --- |
| `brand-300` | `#5FBEEE` | accents, glow, focus ring |
| `brand-500` | `#1B9CE0` | primary, logo blue |
| `brand-600` | `#1580BC` | hover, gradient terminus |
| `ink-950` | `#0A0D12` | marketing background |
| `ink-800` | `#161B22` | marketing cards, elevated surfaces |
| `paper` | `#F7F9FC` | application background |
| `danger` | `#D92D20` | allergy badges, destructive actions |

The marketing site renders dark, matching the logo's own field. The application
renders light. This is a legibility decision, not a stylistic one: clinicians
read dense tabular data for long sessions, and dark chrome behind small numeric
text measurably hurts that. Both surfaces share the same blue.

### Typography

- Display: Inter Tight.
- Body and UI: Inter.
- Every numeric value in a clinical context uses `tabular-nums`.

Tailwind v4 loads fonts via `@theme` CSS variables, not a JS config font block.

### Logo handling

`Contents/logo.jpeg` has an opaque near-black background. Deliverables:

1. Background removed, exported as transparent PNG at 1x/2x/3x.
2. Wordmark retraced as SVG for crisp scaling in the nav.
3. Favicon and Apple touch icon set.

### Motion

Three layers, each independently disableable.

- **Scene layer.** React Three Fiber hero scene: a slowly rotating particle and
  mesh field in brand blue with mouse parallax. Dynamically imported after first
  paint. Never blocks Largest Contentful Paint.
- **Choreography layer.** GSAP with ScrollTrigger: section reveals, pinned stat
  counters, a horizontally scrolling case study rail, sticky feature transitions.
- **Micro layer.** CSS transitions and Framer Motion for hover, focus, nav
  behavior and page transitions.

Gating rules:

- All three layers respect `prefers-reduced-motion`. Reduced motion receives
  opacity and position fades, never a static page with no feedback.
- The scene layer is additionally gated on `navigator.deviceMemory` and coarse
  pointer detection. When gated off it renders a static CSS gradient that matches
  the scene's composition.

## 5. Marketing Site

Section order mirrors the reference site. Content is Zyx EHR.

1. **Navigation.** Products, Solutions, Resources, Company dropdowns. Secondary
   CTA "See a demo", primary CTA "Sign in". Every dropdown child routes to a
   placeholder page.
2. **Hero.** WebGL scene, headline, subheadline, dual CTA.
3. **Logo wall.** Greyscale marquee. `[PLACEHOLDER: customer logos]`.
4. **Three feature columns.** Charting, scheduling, unified patient record.
5. **Proof stats.** Scroll-pinned counters. `[PLACEHOLDER]` figures.
6. **Case study rail.** Horizontal scroll. `[PLACEHOLDER]` cards.
7. **Testimonials.** `[PLACEHOLDER]` quotes with attribution slots.
8. **Resources.** Three cards, placeholder links.
9. **CTA band.**
10. **Footer.** Four columns matching the nav, plus privacy and cookie links and
    social slots.

### Placeholder component

A single `<Placeholder>` component renders all unfilled proof content with a
visible dashed border and a label naming what belongs there. It is deliberately
not subtle. Replacing placeholders is a content task, not a code task.

### Responsiveness

Mobile-first. Breakpoints at 640, 768, 1024, 1280. The hero scene degrades to a
static gradient below 768px by default. The horizontal case study rail becomes a
snap-scrolling carousel on touch. Nav collapses to a full-screen overlay menu.

## 6. Authentication

Supabase Auth, email and password. No public signup.

- `@supabase/ssr` with cookie-based sessions. Session refresh in middleware.
- The first administrator is created by a seed script. Additional users are
  invited by an administrator.
- **Login page.** Split layout. Left panel carries brand and a restrained variant
  of the hero scene. Right panel carries the form: email, password with a
  show/hide toggle, forgot-password link, inline per-field validation, a loading
  state, and a single generic failure message. The failure message never reveals
  whether an email address is registered.
- **Password reset.** Emailed link, handled at `/callback`.
- **Sign out.** Clears the session server-side and redirects to `/`.
- Rate limiting relies on Supabase's built-in auth throttling. Additional
  application-level throttling is listed as a hardening item in section 10.

Environment variables live in `.env.local`, which is gitignored. The repository
contains `.env.example` with empty values and comments. Keys are pasted by the
project owner. No credential is ever committed.

## 7. Data Model

Multi-tenant from the first migration. Retrofitting tenancy into an EHR is a
rewrite, so it is not deferred.

```
organizations   id, name, created_at
memberships     user_id, org_id, role (admin | clinician | staff), created_at
profiles        user_id, full_name, credentials, avatar_url

patients        id, org_id, mrn, first_name, last_name, dob, sex,
                phone, email, address, insurance, created_at
encounters      id, org_id, patient_id, author_id, type, status,
                started_at, chief_complaint, note (jsonb, SOAP)
vitals          id, org_id, patient_id, encounter_id, recorded_at,
                height_cm, weight_kg, bp_systolic, bp_diastolic,
                heart_rate, resp_rate, temp_c, spo2
problems        id, org_id, patient_id, description, icd10, status, onset_date
medications     id, org_id, patient_id, name, dose, route, frequency,
                status, started_on, stopped_on
allergies       id, org_id, patient_id, substance, reaction, severity
appointments    id, org_id, patient_id, provider_id, starts_at, ends_at,
                type, status
tasks           id, org_id, patient_id, assignee_id, title, due_at,
                status, priority
audit_log       id, org_id, actor_id, action, table_name, row_id, at
```

### Row level security

RLS is enabled on every table with no exceptions, and the default is deny.

- **Read.** A row is visible only when its `org_id` appears in the caller's
  `memberships`.
- **Write.** Same organization check, plus a role check. `staff` cannot author or
  amend encounters. Only `admin` can manage memberships.
- **`audit_log`.** Insert-only for all roles. Readable by `admin` only. No update
  or delete policy exists for any role.
- No table is reachable with the anonymous key in the absence of a session.

### Seed data

`seed.sql` creates one demo organization and approximately 25 fictional patients
with internally coherent histories: matching problems, medications, allergies,
vitals trends and encounter notes. Names are obviously fictional. No real patient
data is used at any point, in any environment.

## 8. Application Shell and Chart

There is no side navigation, per the brief.

**Top bar.** Logo, primary navigation (Dashboard, Patients, Schedule, Tasks),
global patient search bound to `Cmd+K`, notifications, avatar menu with sign out.
Navigation entries for unbuilt modules render a styled "Coming soon" page rather
than a 404.

**Dashboard.** Today's schedule, open tasks assigned to the current user, recently
viewed patients, and a small row of stat tiles.

**Patients.** Dense data table with server-side search, sort and pagination, plus
column visibility control.

**Patient chart.** A sticky patient banner carries name, MRN, date of birth with
computed age, sex, and an allergy badge rendered in `danger` when allergies
exist. Below it, horizontal tabs:

- **Summary.** A single-patient dashboard aggregating the other tabs.
- **Notes.** SOAP-structured editor plus reverse-chronological encounter history.
- **Vitals.** Table plus trend chart.
- **Problems.** Active and resolved, with ICD-10 codes.
- **Medications.** Active and discontinued.
- **Allergies.** Substance, reaction, severity.

**Schedule.** Day and week calendar views.

**Tasks.** Grouped by due date, filterable by assignee and status.

## 9. Testing and Verification

Test-driven. Tests are written before the implementation they cover.

- **Vitest.** Data layer functions, validators, formatters, date and age
  computation, unit conversions.
- **Database tests.** RLS is proven rather than assumed. The central test: a user
  belonging to organization A must not be able to read, write or count any row
  belonging to organization B, across every table. This is the single most
  important test in the project.
- **Playwright.** Login success and failure, unauthenticated redirect and
  post-login return to `next`, patient search, chart tab navigation, note
  creation, a mobile viewport pass, and a reduced-motion pass.
- **axe.** Accessibility checks on every route. The chart must be fully operable
  by keyboard alone.
- **Performance budget.** Marketing home scores 90 or above for mobile
  performance in Lighthouse with the scene layer lazy-loaded.

Verification is performed by running the application and capturing screenshots.
Completion is not reported on the basis of code having been written.

## 10. Security and Compliance Status

**This system is not HIPAA-compliant as delivered, and must not be used with real
patient data.**

Outstanding work required before any real PHI touches it:

- Business Associate Agreement with Supabase and with the hosting provider.
- Encryption-at-rest and in-transit review.
- Session timeout and idle-lock policy.
- Break-glass emergency access procedure.
- Complete audit coverage. The `audit_log` table is a foundation, not compliance.
- Backup, retention and disposal policy.
- Application-level auth rate limiting beyond Supabase defaults.
- Independent security review and penetration test.

Additionally: the credentials for the existing Apps Script EHR are stored in
plaintext in `secrets.local.md` and were pasted into a chat session. That
password should be rotated.

## 11. Open Items

- Marketing copy for proof sections. Every such element is placeholdered and
  awaits real content from the project owner.
- Supabase project URL and anonymous key. Until supplied, development runs
  against a local Supabase instance.
- The role model assumes three roles. If the real deployment needs more
  granularity, the `memberships.role` enum and the write policies change together.
