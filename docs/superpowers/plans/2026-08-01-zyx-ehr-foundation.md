# Zyx EHR Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the Next.js application, design system, Supabase schema with proven row level security, and working authentication, ending with a signed-in user on a guarded dashboard.

**Architecture:** A single Next.js 15 App Router application with two route groups, `(marketing)` and `(app)`, sharing design tokens and `components/ui` primitives and nothing else. All database access flows through typed functions in `lib/data/`. Multi-tenancy is enforced in Postgres by row level security keyed on organization membership, not in application code.

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS v4, shadcn/ui, Supabase (Postgres + Auth) via `@supabase/ssr`, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-08-01-zyx-ehr-design.md`

**Plan sequence:** This is plan 1 of 3.
1. Foundation, design system, schema, auth (this plan).
2. EHR application modules: patients, chart, schedule, tasks.
3. Marketing site with 3D and scroll motion.

## Global Constraints

- No purple anywhere in the output. The reference site's purple is replaced by `#1B9CE0`.
- No en dashes or em dashes in any file, comment, copy string, or commit message.
- Brand colors are exactly: `brand-300 #5FBEEE`, `brand-500 #1B9CE0`, `brand-600 #1580BC`, `ink-950 #0A0D12`, `ink-800 #161B22`, `paper #F7F9FC`, `danger #D92D20`.
- Marketing surface renders dark. Application surface renders light.
- No side navigation anywhere in the application.
- RLS is enabled on every table with no exceptions. Default deny.
- No real patient data in any environment. Seed names are obviously fictional.
- No credential is ever committed. `.env.local` is gitignored, `.env.example` holds empty values.
- Every numeric value in a clinical context uses `tabular-nums`.
- Fonts are declared through Tailwind v4 `@theme` CSS variables, not a JS config font block.
- The application is not HIPAA-compliant. Do not add claims to the contrary in any copy.

---

## File Structure

| Path | Responsibility |
| --- | --- |
| `app/layout.tsx` | Root HTML, font variables, global CSS import |
| `app/globals.css` | Tailwind import, `@theme` tokens, base layer |
| `app/(auth)/login/page.tsx` | Login screen |
| `app/(auth)/login/actions.ts` | Server actions for sign in |
| `app/(auth)/forgot-password/page.tsx` | Reset request screen |
| `app/(auth)/callback/route.ts` | Auth code exchange handler |
| `app/(app)/layout.tsx` | Authenticated shell, top bar |
| `app/(app)/dashboard/page.tsx` | Dashboard |
| `middleware.ts` | Session refresh and route guarding |
| `lib/supabase/server.ts` | Cookie-aware server client |
| `lib/supabase/client.ts` | Browser client |
| `lib/supabase/middleware.ts` | Session refresh helper |
| `lib/data/session.ts` | Current user and membership lookup |
| `lib/types/database.ts` | Generated Supabase types |
| `components/ui/*` | shadcn primitives |
| `components/app/top-bar.tsx` | Application top navigation |
| `supabase/migrations/*.sql` | Schema and policies |
| `supabase/seed.sql` | Fictional demo data |
| `tests/unit/*` | Vitest unit tests |
| `tests/rls/*` | Vitest integration tests proving RLS |
| `tests/e2e/*` | Playwright specs |

---

### Task 1: Scaffold the application

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `vitest.config.ts`, `tests/unit/smoke.test.ts`, `.env.example`

**Interfaces:**
- Consumes: nothing.
- Produces: a running dev server on port 4400 and a passing Vitest suite.

- [ ] **Step 1: Create the Next.js application**

Run from `/Users/kendrickynanflores/Documents/Personal/Claude Projects/Zyx EHR`:

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --use-npm --no-turbopack
```

Answer yes to using the existing directory. Expected: `package.json`, `app/`, `tsconfig.json` created.

- [ ] **Step 2: Pin the dev port and add scripts**

Edit `package.json` scripts to exactly:

```json
{
  "scripts": {
    "dev": "next dev -p 4400",
    "build": "next build",
    "start": "next start -p 4400",
    "lint": "next lint",
    "test": "vitest run",
    "test:watch": "vitest",
    "e2e": "playwright test"
  }
}
```

- [ ] **Step 3: Install test tooling**

```bash
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom
```

- [ ] **Step 4: Write the failing smoke test**

Create `tests/unit/smoke.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { appName } from "@/lib/constants";

describe("application constants", () => {
  it("exposes the product name", () => {
    expect(appName).toBe("Zyx EHR");
  });
});
```

Create `vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    include: ["tests/unit/**/*.test.ts", "tests/unit/**/*.test.tsx"],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, ".") },
  },
});
```

- [ ] **Step 5: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, "Failed to resolve import \"@/lib/constants\"".

- [ ] **Step 6: Write the minimal implementation**

Create `lib/constants.ts`:

```ts
export const appName = "Zyx EHR";
export const appDescription =
  "An electronic health record built for clinical teams.";
```

- [ ] **Step 7: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 1 test.

- [ ] **Step 8: Create the environment template**

Create `.env.example`:

```bash
# Supabase. Copy to .env.local and fill in. Never commit .env.local.
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
# Server only. Used by seed and test scripts. Never expose to the browser.
SUPABASE_SERVICE_ROLE_KEY=
```

- [ ] **Step 9: Verify the dev server boots**

```bash
npm run dev
```

Expected: "Ready" on http://localhost:4400. Stop the server.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: scaffold Next.js application with Vitest

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 2: Design tokens, fonts, and logo assets

**Files:**
- Modify: `app/globals.css`, `app/layout.tsx`
- Create: `public/brand/logo.svg`, `public/brand/logo.png`, `public/brand/logo@2x.png`, `tests/unit/tokens.test.ts`

**Interfaces:**
- Consumes: `appName` from Task 1.
- Produces: CSS custom properties `--color-brand-500` and siblings, usable as Tailwind utilities such as `bg-brand-500`. Font variables `--font-display` and `--font-sans`.

- [ ] **Step 1: Write the failing token test**

Create `tests/unit/tokens.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { brand } from "@/lib/tokens";

describe("brand tokens", () => {
  it("uses the logo blue as the primary", () => {
    expect(brand.brand500).toBe("#1B9CE0");
  });

  it("contains no purple", () => {
    const purples = ["#6B21A8", "#7C3AED", "#8B5CF6", "#A855F7"];
    const values = Object.values(brand).map((v) => v.toUpperCase());
    for (const purple of purples) {
      expect(values).not.toContain(purple);
    }
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/lib/tokens`.

- [ ] **Step 3: Write the token module**

Create `lib/tokens.ts`:

```ts
/**
 * Single source of truth for brand color values.
 * Mirrored into CSS custom properties in app/globals.css.
 */
export const brand = {
  brand300: "#5FBEEE",
  brand500: "#1B9CE0",
  brand600: "#1580BC",
  ink950: "#0A0D12",
  ink800: "#161B22",
  paper: "#F7F9FC",
  danger: "#D92D20",
} as const;
```

- [ ] **Step 4: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 3 tests.

- [ ] **Step 5: Declare the tokens in Tailwind v4**

Replace `app/globals.css` with:

```css
@import "tailwindcss";

@theme {
  --color-brand-300: #5fbeee;
  --color-brand-500: #1b9ce0;
  --color-brand-600: #1580bc;
  --color-ink-950: #0a0d12;
  --color-ink-800: #161b22;
  --color-paper: #f7f9fc;
  --color-danger: #d92d20;

  --font-display: var(--font-inter-tight), ui-sans-serif, system-ui, sans-serif;
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;
}

@layer base {
  html {
    -webkit-font-smoothing: antialiased;
  }

  body {
    font-family: var(--font-sans);
  }

  .numeric {
    font-variant-numeric: tabular-nums;
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
}
```

- [ ] **Step 6: Load the fonts**

Replace `app/layout.tsx` with:

```tsx
import type { Metadata } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import { appDescription, appName } from "@/lib/constants";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
});

export const metadata: Metadata = {
  title: appName,
  description: appDescription,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${interTight.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 7: Produce the transparent logo**

The source `Contents/logo.jpeg` has an opaque near-black field. Remove it:

```bash
mkdir -p public/brand
python3 -c "
from PIL import Image
img = Image.open('Contents/logo.jpeg').convert('RGBA')
pixels = img.getdata()
out = []
for r, g, b, a in pixels:
    out.append((r, g, b, 0) if r < 45 and g < 45 and b < 45 else (r, g, b, a))
img.putdata(out)
img.save('public/brand/logo@2x.png')
img.resize((img.width // 2, img.height // 2), Image.LANCZOS).save('public/brand/logo.png')
print(img.size)
"
```

If PIL is missing: `python3 -m pip install --user Pillow`.

Expected output: the source dimensions printed, two PNGs written.

- [ ] **Step 8: Verify the transparency visually**

Open `public/brand/logo@2x.png` with the Read tool. Confirm the black field is gone and the white wordmark plus blue circuit accent survive with clean edges. If the edges show black fringing, raise the threshold from 45 to 60 and rerun.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: add brand tokens, fonts, and transparent logo assets

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 3: Base UI primitives

**Files:**
- Create: `components/ui/button.tsx`, `components/ui/input.tsx`, `components/ui/label.tsx`, `components/ui/card.tsx`, `lib/utils.ts`, `tests/unit/button.test.tsx`

**Interfaces:**
- Consumes: tokens from Task 2.
- Produces: `<Button variant="primary" | "ghost" | "danger" size="sm" | "md" | "lg">`, `<Input>`, `<Label>`, `<Card>`, and `cn(...classes)`.

- [ ] **Step 1: Install dependencies**

```bash
npm install clsx tailwind-merge class-variance-authority
```

- [ ] **Step 2: Write the failing button test**

Create `tests/unit/button.test.tsx`:

```tsx
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("renders its label", () => {
    render(<Button>Sign in</Button>);
    expect(screen.getByRole("button", { name: "Sign in" })).toBeDefined();
  });

  it("applies the brand background for the primary variant", () => {
    render(<Button variant="primary">Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    expect(button.className).toContain("bg-brand-500");
  });

  it("is disabled while pending", () => {
    render(<Button pending>Go</Button>);
    const button = screen.getByRole("button") as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });
});
```

- [ ] **Step 3: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/components/ui/button`.

- [ ] **Step 4: Write `cn`**

Create `lib/utils.ts`:

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 5: Write the Button**

Create `components/ui/button.tsx`:

```tsx
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const button = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "bg-brand-500 text-white hover:bg-brand-600",
        ghost:
          "border border-white/15 bg-transparent text-current hover:bg-white/5",
        danger: "bg-danger text-white hover:brightness-90",
      },
      size: {
        sm: "h-9 px-3 text-sm",
        md: "h-11 px-5 text-sm",
        lg: "h-12 px-6 text-base",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof button> {
  pending?: boolean;
}

export function Button({
  className,
  variant,
  size,
  pending,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(button({ variant, size }), className)}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      {...props}
    >
      {children}
    </button>
  );
}
```

- [ ] **Step 6: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 6 tests total.

- [ ] **Step 7: Write the remaining primitives**

Create `components/ui/input.tsx`:

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-lg border border-black/10 bg-white px-3 text-sm text-ink-950 placeholder:text-ink-950/40 focus-visible:border-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300/40 aria-[invalid=true]:border-danger",
        className,
      )}
      {...props}
    />
  );
});
```

Create `components/ui/label.tsx`:

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("mb-1.5 block text-sm font-medium", className)}
      {...props}
    />
  );
}
```

Create `components/ui/card.tsx`:

```tsx
import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-black/5 bg-white p-5 shadow-sm",
        className,
      )}
      {...props}
    />
  );
}
```

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: add base UI primitives

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 4: Supabase local environment and tenancy schema

**Files:**
- Create: `supabase/config.toml` (generated), `supabase/migrations/0001_tenancy.sql`

**Interfaces:**
- Consumes: nothing.
- Produces: tables `organizations`, `memberships`, `profiles`; SQL function `public.is_member(org uuid) returns boolean`; SQL function `public.has_role(org uuid, roles text[]) returns boolean`. Later migrations depend on both functions.

- [ ] **Step 1: Initialize and start Supabase locally**

```bash
npx supabase init
npx supabase start
```

Expected: a table of local URLs printed, including `API URL: http://127.0.0.1:54321`, plus `anon key` and `service_role key`. Docker must be running.

- [ ] **Step 2: Record the local keys**

Create `.env.local` with the values printed in Step 1:

```bash
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key from supabase start>
SUPABASE_SERVICE_ROLE_KEY=<service_role key from supabase start>
```

Confirm `git status` does not list `.env.local`.

- [ ] **Step 3: Write the tenancy migration**

Create `supabase/migrations/0001_tenancy.sql`:

```sql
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
```

- [ ] **Step 4: Apply the migration**

```bash
npx supabase db reset
```

Expected: "Applying migration 0001_tenancy.sql..." then "Finished supabase db reset."

- [ ] **Step 5: Verify RLS is on**

```bash
npx supabase db reset >/dev/null && psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -c "select relname, relrowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r';"
```

Expected: `organizations`, `memberships`, `profiles` each with `relrowsecurity = t`.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add tenancy schema with RLS helper functions

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 5: Clinical schema

**Files:**
- Create: `supabase/migrations/0002_clinical.sql`

**Interfaces:**
- Consumes: `public.is_member`, `public.has_role` from Task 4.
- Produces: tables `patients`, `encounters`, `vitals`, `problems`, `medications`, `allergies`, `appointments`, `tasks`, `audit_log`, all with `org_id uuid not null`.

- [ ] **Step 1: Write the clinical migration**

Create `supabase/migrations/0002_clinical.sql`:

```sql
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
```

- [ ] **Step 2: Apply the migration**

```bash
npx supabase db reset
```

Expected: both migrations applied, no errors.

- [ ] **Step 3: Verify every public table has RLS enabled**

```bash
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -t -c "select count(*) from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and relrowsecurity = false;"
```

Expected: `0`. If nonzero, a table is unprotected. Fix before continuing.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add clinical schema with per-table RLS policies

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 6: Prove row level security

This is the most important test in the project. It runs against the live local database with real auth users, not mocks.

**Files:**
- Create: `tests/rls/helpers.ts`, `tests/rls/tenancy.test.ts`, `vitest.rls.config.ts`
- Modify: `package.json`

**Interfaces:**
- Consumes: schema from Tasks 4 and 5.
- Produces: `createTestOrg(name)`, `createTestUser(email, orgId, role)`, `clientFor(email)` used by later integration tests.

- [ ] **Step 1: Install the Supabase client**

```bash
npm install @supabase/supabase-js @supabase/ssr
npm install -D dotenv
```

- [ ] **Step 2: Write the test helpers**

Create `tests/rls/helpers.ts`:

```ts
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import "dotenv/config";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export const admin = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export async function createTestOrg(name: string): Promise<string> {
  const { data, error } = await admin
    .from("organizations")
    .insert({ name })
    .select("id")
    .single();
  if (error) throw error;
  return data.id as string;
}

export async function createTestUser(
  email: string,
  orgId: string,
  role: "admin" | "clinician" | "staff",
): Promise<string> {
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: "test-password-123",
    email_confirm: true,
  });
  if (error) throw error;
  const userId = data.user.id;
  const membership = await admin
    .from("memberships")
    .insert({ user_id: userId, org_id: orgId, role });
  if (membership.error) throw membership.error;
  return userId;
}

export async function clientFor(email: string): Promise<SupabaseClient> {
  const client = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await client.auth.signInWithPassword({
    email,
    password: "test-password-123",
  });
  if (error) throw error;
  return client;
}
```

- [ ] **Step 3: Write the failing cross-tenant test**

Create `tests/rls/tenancy.test.ts`:

```ts
import { beforeAll, describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { admin, clientFor, createTestOrg, createTestUser } from "./helpers";

const CLINICAL_TABLES = [
  "patients",
  "encounters",
  "vitals",
  "problems",
  "medications",
  "allergies",
  "appointments",
  "tasks",
] as const;

let orgA: string;
let orgB: string;
let patientA: string;
let userA: SupabaseClient;
let staffA: SupabaseClient;

beforeAll(async () => {
  const stamp = Date.now();
  orgA = await createTestOrg(`Org A ${stamp}`);
  orgB = await createTestOrg(`Org B ${stamp}`);

  await createTestUser(`a-${stamp}@example.test`, orgA, "clinician");
  await createTestUser(`b-${stamp}@example.test`, orgB, "clinician");
  await createTestUser(`s-${stamp}@example.test`, orgA, "staff");

  userA = await clientFor(`a-${stamp}@example.test`);
  staffA = await clientFor(`s-${stamp}@example.test`);

  const seeded = await admin
    .from("patients")
    .insert([
      {
        org_id: orgA,
        mrn: "A-0001",
        first_name: "Testpatient",
        last_name: "Alpha",
        dob: "1980-01-01",
      },
      {
        org_id: orgB,
        mrn: "B-0001",
        first_name: "Testpatient",
        last_name: "Beta",
        dob: "1980-01-01",
      },
    ])
    .select("id, org_id");
  if (seeded.error) throw seeded.error;
  patientA = seeded.data.find((p) => p.org_id === orgA)!.id;
});

describe("cross-tenant isolation", () => {
  it("a member of org A sees only org A patients", async () => {
    const { data, error } = await userA.from("patients").select("id, org_id");
    expect(error).toBeNull();
    expect(data!.length).toBeGreaterThan(0);
    expect(data!.every((row) => row.org_id === orgA)).toBe(true);
  });

  it("a member of org A cannot read any org B row in any clinical table", async () => {
    for (const table of CLINICAL_TABLES) {
      const { data, error } = await userA
        .from(table)
        .select("org_id")
        .eq("org_id", orgB);
      expect(error, `${table} errored`).toBeNull();
      expect(data, `${table} leaked rows`).toEqual([]);
    }
  });

  it("a member of org A cannot insert into org B", async () => {
    const { error } = await userA.from("patients").insert({
      org_id: orgB,
      mrn: "X-0001",
      first_name: "Should",
      last_name: "Fail",
      dob: "1990-01-01",
    });
    expect(error).not.toBeNull();
    expect(error!.message.toLowerCase()).toContain("row-level security");
  });

  it("a member of org A cannot update an org B patient", async () => {
    const { data, error } = await userA
      .from("patients")
      .update({ last_name: "Hacked" })
      .eq("org_id", orgB)
      .select("id");
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });

  it("an anonymous client reads nothing", async () => {
    const { createClient } = await import("@supabase/supabase-js");
    const anon = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
    const { data } = await anon.from("patients").select("id");
    expect(data).toEqual([]);
  });
});

describe("role enforcement", () => {
  it("staff may read encounters", async () => {
    const { error } = await staffA.from("encounters").select("id");
    expect(error).toBeNull();
  });

  it("staff may not author an encounter", async () => {
    const { error } = await staffA.from("encounters").insert({
      org_id: orgA,
      patient_id: patientA,
      chief_complaint: "unauthorized",
    });
    expect(error).not.toBeNull();
  });
});

describe("audit log", () => {
  it("cannot be updated by anyone", async () => {
    const inserted = await admin
      .from("audit_log")
      .insert({ org_id: orgA, action: "test", table_name: "patients" })
      .select("id")
      .single();
    if (inserted.error) throw inserted.error;

    const { data, error } = await userA
      .from("audit_log")
      .update({ action: "tampered" })
      .eq("id", inserted.data.id)
      .select("id");
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });
});
```

- [ ] **Step 4: Add the RLS test config and script**

Create `vitest.rls.config.ts`:

```ts
import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/rls/**/*.test.ts"],
    testTimeout: 30000,
    fileParallelism: false,
  },
  resolve: { alias: { "@": path.resolve(__dirname, ".") } },
});
```

Add to `package.json` scripts:

```json
"test:rls": "vitest run --config vitest.rls.config.ts"
```

- [ ] **Step 5: Run the RLS tests**

```bash
npx supabase db reset && npm run test:rls
```

Expected: all tests PASS. Any failure here is a data-leak bug and blocks every later task. Do not proceed past a red test by loosening the test. Fix the policy.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "test: prove cross-tenant isolation and role enforcement

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 7: Seed fictional demo data

**Files:**
- Create: `supabase/seed.sql`, `scripts/create-first-admin.ts`
- Modify: `package.json`

**Interfaces:**
- Consumes: schema from Tasks 4 and 5.
- Produces: one organization named "Northgate Family Medicine" with 25 patients and coherent clinical histories; an npm script `seed:admin` that creates the first administrator.

- [ ] **Step 1: Write the seed**

Create `supabase/seed.sql`. Names are deliberately fictional. Generate 25 patients with a series, then attach coherent detail to a named subset:

```sql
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
```

- [ ] **Step 2: Load the seed**

```bash
npx supabase db reset
```

Expected: migrations applied, then `seed.sql` executed with no errors.

- [ ] **Step 3: Verify row counts**

```bash
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -c "select 'patients', count(*) from patients union all select 'vitals', count(*) from vitals union all select 'encounters', count(*) from encounters union all select 'appointments', count(*) from appointments;"
```

Expected: patients 25, vitals 60, encounters 3, appointments 6.

- [ ] **Step 4: Write the first-admin script**

Create `scripts/create-first-admin.ts`:

```ts
/**
 * Creates the first administrator for the demo organization.
 * Usage: npm run seed:admin -- admin@example.test 'a-strong-password'
 * The password is supplied by the operator on the command line and is never
 * written to any file in the repository.
 */
import { createClient } from "@supabase/supabase-js";
import "dotenv/config";

const DEMO_ORG = "11111111-1111-1111-1111-111111111111";

async function main() {
  const [email, password] = process.argv.slice(2);
  if (!email || !password) {
    console.error("Usage: npm run seed:admin -- <email> <password>");
    process.exit(1);
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw error;

  const membership = await supabase
    .from("memberships")
    .insert({ user_id: data.user.id, org_id: DEMO_ORG, role: "admin" });
  if (membership.error) throw membership.error;

  const profile = await supabase
    .from("profiles")
    .insert({ user_id: data.user.id, full_name: "Demo Administrator" });
  if (profile.error) throw profile.error;

  console.log(`Created admin ${email} in Northgate Family Medicine.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
```

Install the runner and add the script:

```bash
npm install -D tsx
```

Add to `package.json` scripts:

```json
"seed:admin": "tsx scripts/create-first-admin.ts"
```

- [ ] **Step 5: Create the local admin**

```bash
npm run seed:admin -- admin@northgate.test 'LocalDev-2026-northgate'
```

Expected: "Created admin admin@northgate.test in Northgate Family Medicine."

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add fictional seed data and first-admin script

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 8: Supabase clients and session helpers

**Files:**
- Create: `lib/supabase/server.ts`, `lib/supabase/client.ts`, `lib/supabase/middleware.ts`, `lib/data/session.ts`, `lib/types/database.ts`, `tests/unit/session.test.ts`
- Modify: `package.json`

**Interfaces:**
- Consumes: env vars from Task 1, schema from Tasks 4 and 5.
- Produces:
  - `createServerSupabase(): Promise<SupabaseClient<Database>>`
  - `createBrowserSupabase(): SupabaseClient<Database>`
  - `updateSession(request: NextRequest): Promise<NextResponse>`
  - `getCurrentMembership(): Promise<{ userId: string; orgId: string; role: MemberRole; fullName: string } | null>`

- [ ] **Step 1: Generate database types**

```bash
npx supabase gen types typescript --local > lib/types/database.ts
```

Add to `package.json` scripts:

```json
"types:db": "supabase gen types typescript --local > lib/types/database.ts"
```

Expected: `lib/types/database.ts` contains `export type Database = { public: { Tables: { patients: ... } } }`.

- [ ] **Step 2: Write the server client**

Create `lib/supabase/server.ts`:

```ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/types/database";

export async function createServerSupabase() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Called from a Server Component. Session refresh is handled by
            // middleware, so ignoring this is safe.
          }
        },
      },
    },
  );
}
```

- [ ] **Step 3: Write the browser client**

Create `lib/supabase/client.ts`:

```ts
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/types/database";

export function createBrowserSupabase() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
```

- [ ] **Step 4: Write the middleware helper**

Create `lib/supabase/middleware.ts`:

```ts
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/types/database";

const PUBLIC_PREFIXES = ["/login", "/forgot-password", "/callback"];

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isPublic =
    path === "/" || PUBLIC_PREFIXES.some((prefix) => path.startsWith(prefix));

  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  if (user && path.startsWith("/login")) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}
```

- [ ] **Step 5: Wire the middleware**

Create `middleware.ts` at the project root:

```ts
import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand|.*\\.png$).*)"],
};
```

- [ ] **Step 6: Write the failing session test**

Create `tests/unit/session.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { isPublicPath } from "@/lib/supabase/paths";

describe("isPublicPath", () => {
  it("treats the marketing home as public", () => {
    expect(isPublicPath("/")).toBe(true);
  });

  it("treats login as public", () => {
    expect(isPublicPath("/login")).toBe(true);
  });

  it("treats the dashboard as private", () => {
    expect(isPublicPath("/dashboard")).toBe(false);
  });

  it("treats a patient chart as private", () => {
    expect(isPublicPath("/patients/abc-123")).toBe(false);
  });
});
```

- [ ] **Step 7: Run the test to verify it fails**

```bash
npm test
```

Expected: FAIL, cannot resolve `@/lib/supabase/paths`.

- [ ] **Step 8: Extract the path rule and reuse it**

Create `lib/supabase/paths.ts`:

```ts
export const PUBLIC_PREFIXES = ["/login", "/forgot-password", "/callback"];

export function isPublicPath(path: string): boolean {
  return (
    path === "/" || PUBLIC_PREFIXES.some((prefix) => path.startsWith(prefix))
  );
}
```

In `lib/supabase/middleware.ts`, delete the local `PUBLIC_PREFIXES` constant, import `isPublicPath` from `@/lib/supabase/paths`, and replace the `isPublic` computation with `const isPublic = isPublicPath(path);`.

- [ ] **Step 9: Run the test to verify it passes**

```bash
npm test
```

Expected: PASS, 10 tests total.

- [ ] **Step 10: Write the membership lookup**

Create `lib/data/session.ts`:

```ts
import { createServerSupabase } from "@/lib/supabase/server";

export type MemberRole = "admin" | "clinician" | "staff";

export interface CurrentMembership {
  userId: string;
  orgId: string;
  role: MemberRole;
  fullName: string;
}

/**
 * Resolves the signed-in user and their organization membership.
 * Returns null when there is no session or no membership. Callers in the
 * (app) route group can assume middleware already rejected anonymous
 * requests, so a null here means a user exists with no membership.
 */
export async function getCurrentMembership(): Promise<CurrentMembership | null> {
  const supabase = await createServerSupabase();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("memberships")
    .select("org_id, role")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();
  if (!data) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("user_id", user.id)
    .maybeSingle();

  return {
    userId: user.id,
    orgId: data.org_id,
    role: data.role as MemberRole,
    fullName: profile?.full_name ?? user.email ?? "",
  };
}
```

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "feat: add Supabase clients, middleware guard, and session lookup

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 9: Login screen

**Files:**
- Create: `app/(auth)/layout.tsx`, `app/(auth)/login/page.tsx`, `app/(auth)/login/login-form.tsx`, `app/(auth)/login/actions.ts`, `components/brand/wordmark.tsx`
- Test: `tests/e2e/auth.spec.ts`

**Interfaces:**
- Consumes: `createServerSupabase` from Task 8, `Button` / `Input` / `Label` from Task 3.
- Produces: server action `signIn(prevState, formData): Promise<{ error: string | null }>`; component `<Wordmark className />`.

- [ ] **Step 1: Install Playwright**

```bash
npm install -D @playwright/test
npx playwright install chromium
```

Create `playwright.config.ts`:

```ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: "http://localhost:4400",
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 14"] } },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:4400",
    reuseExistingServer: true,
    timeout: 120000,
  },
});
```

- [ ] **Step 2: Write the failing end-to-end test**

Create `tests/e2e/auth.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

const EMAIL = "admin@northgate.test";
const PASSWORD = "LocalDev-2026-northgate";

test("an anonymous visitor is redirected from the dashboard to login", async ({
  page,
}) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
});

test("a wrong password shows a generic error and stays on login", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill("definitely-wrong");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert")).toContainText(
    "Those credentials did not match",
  );
  await expect(page).toHaveURL(/\/login/);
});

test("a valid sign in lands on the dashboard", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
});

test("a signed-in user visiting login is sent to the dashboard", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await page.goto("/login");
  await expect(page).toHaveURL(/\/dashboard/);
});
```

- [ ] **Step 3: Run the test to verify it fails**

```bash
npm run e2e -- --project=desktop
```

Expected: FAIL. `/login` 404s.

- [ ] **Step 4: Write the wordmark**

Create `components/brand/wordmark.tsx`:

```tsx
import Image from "next/image";
import { cn } from "@/lib/utils";

export function Wordmark({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/logo@2x.png"
      alt="Zyx EHR"
      width={160}
      height={160}
      priority
      className={cn("h-10 w-auto", className)}
    />
  );
}
```

- [ ] **Step 5: Write the auth layout**

Create `app/(auth)/layout.tsx`:

```tsx
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-dvh bg-paper text-ink-950">{children}</div>;
}
```

- [ ] **Step 6: Write the sign-in action**

Create `app/(auth)/login/actions.ts`:

```ts
"use server";

import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";

export interface SignInState {
  error: string | null;
}

/**
 * The failure message is deliberately generic. It must never reveal whether an
 * email address is registered.
 */
export async function signIn(
  _prevState: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/dashboard");

  if (!email || !password) {
    return { error: "Enter your email and password." };
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: "Those credentials did not match an account." };
  }

  redirect(next.startsWith("/") ? next : "/dashboard");
}
```

- [ ] **Step 7: Write the form**

Create `app/(auth)/login/login-form.tsx`:

```tsx
"use client";

import { useActionState } from "react";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, type SignInState } from "./actions";

const initial: SignInState = { error: null };

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(signIn, initial);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={next} />

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          aria-invalid={state.error ? true : undefined}
        />
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <Label htmlFor="password">Password</Label>
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="mb-1.5 text-xs font-medium text-brand-600 hover:underline"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        <Input
          id="password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          required
          aria-invalid={state.error ? true : undefined}
        />
      </div>

      {state.error ? (
        <p
          role="alert"
          className="rounded-lg border border-danger/25 bg-danger/5 px-3 py-2 text-sm text-danger"
        >
          {state.error}
        </p>
      ) : null}

      <Button type="submit" size="lg" pending={pending} className="w-full">
        {pending ? "Signing in" : "Sign in"}
      </Button>

      <p className="text-center text-sm text-ink-950/60">
        <Link href="/forgot-password" className="hover:text-brand-600">
          Forgot your password?
        </Link>
      </p>
    </form>
  );
}
```

- [ ] **Step 8: Write the page**

Create `app/(auth)/login/page.tsx`:

```tsx
import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in to Zyx EHR" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-ink-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(60rem 40rem at 15% 10%, rgba(27,156,224,0.35), transparent 60%), radial-gradient(40rem 30rem at 85% 80%, rgba(95,190,238,0.22), transparent 60%)",
          }}
        />
        <Link href="/" className="relative z-10">
          <Wordmark />
        </Link>
        <div className="relative z-10 max-w-md">
          <h2 className="font-[family-name:var(--font-display)] text-3xl leading-tight">
            The record your clinical team actually wants to open.
          </h2>
          <p className="mt-4 text-white/70">
            Charting, scheduling, and the full patient record in one place.
          </p>
        </div>
        <p className="relative z-10 text-xs text-white/40">
          Demo environment. Do not enter real patient information.
        </p>
      </aside>

      <main className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <div className="lg:hidden">
            <Link href="/">
              <Wordmark className="h-9" />
            </Link>
          </div>
          <h1 className="mt-8 font-[family-name:var(--font-display)] text-2xl font-semibold lg:mt-0">
            Sign in
          </h1>
          <p className="mt-1 mb-8 text-sm text-ink-950/60">
            Accounts are created by your administrator.
          </p>
          <LoginForm next={next ?? "/dashboard"} />
        </div>
      </main>
    </div>
  );
}
```

- [ ] **Step 9: Run the tests, expecting the dashboard tests to still fail**

```bash
npm run e2e -- --project=desktop
```

Expected: the redirect test and the wrong-password test PASS. The two dashboard tests FAIL because `/dashboard` does not exist yet. Task 10 closes them.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: add login screen with generic auth failure message

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 10: Application shell and dashboard

**Files:**
- Create: `app/(app)/layout.tsx`, `app/(app)/dashboard/page.tsx`, `app/(app)/coming-soon/page.tsx`, `components/app/top-bar.tsx`, `components/app/sign-out-button.tsx`, `app/(auth)/logout/route.ts`
- Test: `tests/e2e/auth.spec.ts` (existing), `tests/e2e/shell.spec.ts`

**Interfaces:**
- Consumes: `getCurrentMembership` from Task 8, `Wordmark` from Task 9.
- Produces: `<TopBar user={{ fullName: string; role: MemberRole }} />`. There is no side navigation anywhere.

- [ ] **Step 1: Write the failing shell test**

Create `tests/e2e/shell.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

const EMAIL = "admin@northgate.test";
const PASSWORD = "LocalDev-2026-northgate";

test.beforeEach(async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
});

test("the shell has no side navigation", async ({ page }) => {
  const complementary = page.locator("aside");
  await expect(complementary).toHaveCount(0);
});

test("primary navigation is present in the top bar", async ({ page }) => {
  const nav = page.getByRole("navigation", { name: "Primary" });
  for (const item of ["Dashboard", "Patients", "Schedule", "Tasks"]) {
    await expect(nav.getByRole("link", { name: item })).toBeVisible();
  }
});

test("an unbuilt module shows a coming soon page, not a 404", async ({
  page,
}) => {
  await page.goto("/coming-soon");
  await expect(page.getByRole("heading", { name: "Coming soon" })).toBeVisible();
});

test("sign out returns the user to login and re-guards the dashboard", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Account" }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
});
```

- [ ] **Step 2: Run to verify it fails**

```bash
npm run e2e -- --project=desktop tests/e2e/shell.spec.ts
```

Expected: FAIL at the `beforeEach`, dashboard does not exist.

- [ ] **Step 3: Write the top bar**

Create `components/app/top-bar.tsx`:

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Wordmark } from "@/components/brand/wordmark";
import { cn } from "@/lib/utils";
import { SignOutButton } from "./sign-out-button";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/patients", label: "Patients" },
  { href: "/schedule", label: "Schedule" },
  { href: "/tasks", label: "Tasks" },
];

export function TopBar({ fullName }: { fullName: string }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-6 px-4 sm:px-6">
        <Link href="/dashboard" className="shrink-0">
          <Wordmark className="h-8" />
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-500/10 text-brand-600"
                    : "text-ink-950/70 hover:bg-black/5 hover:text-ink-950",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              aria-label="Account"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="flex h-9 items-center gap-2 rounded-full border border-black/10 pl-1 pr-3 text-sm hover:bg-black/5"
            >
              <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-500 text-xs font-semibold text-white">
                {fullName.slice(0, 1).toUpperCase() || "Z"}
              </span>
              <span className="hidden sm:inline">{fullName}</span>
            </button>

            {menuOpen ? (
              <div className="absolute right-0 mt-2 w-48 rounded-xl border border-black/10 bg-white p-1 shadow-lg">
                <SignOutButton />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <nav
        aria-label="Primary mobile"
        className="flex gap-1 overflow-x-auto border-t border-black/5 px-4 py-2 md:hidden"
      >
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm text-ink-950/70"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
```

- [ ] **Step 4: Write sign out**

Create `components/app/sign-out-button.tsx`:

```tsx
"use client";

export function SignOutButton() {
  return (
    <form action="/logout" method="post">
      <button
        type="submit"
        className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-black/5"
      >
        Sign out
      </button>
    </form>
  );
}
```

Create `app/(auth)/logout/route.ts`:

```ts
import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/login", request.url), {
    status: 303,
  });
}
```

- [ ] **Step 5: Write the app layout**

Create `app/(app)/layout.tsx`:

```tsx
import { redirect } from "next/navigation";
import { TopBar } from "@/components/app/top-bar";
import { getCurrentMembership } from "@/lib/data/session";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const membership = await getCurrentMembership();
  if (!membership) redirect("/login");

  return (
    <div className="min-h-dvh bg-paper text-ink-950">
      <TopBar fullName={membership.fullName} />
      <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
```

- [ ] **Step 6: Write the dashboard and the placeholder page**

Create `app/(app)/dashboard/page.tsx`:

```tsx
import { Card } from "@/components/ui/card";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const supabase = await createServerSupabase();

  const [{ count: patientCount }, { count: openTasks }, { data: today }] =
    await Promise.all([
      supabase.from("patients").select("id", { count: "exact", head: true }),
      supabase
        .from("tasks")
        .select("id", { count: "exact", head: true })
        .eq("status", "open"),
      supabase
        .from("appointments")
        .select("id, starts_at, patients(first_name, last_name)")
        .order("starts_at")
        .limit(8),
    ]);

  return (
    <>
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
        Dashboard
      </h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-ink-950/60">Patients</p>
          <p className="numeric mt-1 text-3xl font-semibold">
            {patientCount ?? 0}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-ink-950/60">Open tasks</p>
          <p className="numeric mt-1 text-3xl font-semibold">
            {openTasks ?? 0}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-ink-950/60">Appointments today</p>
          <p className="numeric mt-1 text-3xl font-semibold">
            {today?.length ?? 0}
          </p>
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="text-sm font-semibold text-ink-950/70">
          Today&apos;s schedule
        </h2>
        <ul className="mt-3 divide-y divide-black/5">
          {(today ?? []).map((appointment) => (
            <li
              key={appointment.id}
              className="flex items-center justify-between py-2 text-sm"
            >
              <span className="numeric tabular-nums text-ink-950/60">
                {new Date(appointment.starts_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <span className="font-medium">
                {appointment.patients?.first_name}{" "}
                {appointment.patients?.last_name}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
```

Create `app/(app)/coming-soon/page.tsx`:

```tsx
import { Card } from "@/components/ui/card";

export const metadata = { title: "Coming soon" };

export default function ComingSoonPage() {
  return (
    <Card className="mx-auto max-w-lg text-center">
      <h1 className="font-[family-name:var(--font-display)] text-xl font-semibold">
        Coming soon
      </h1>
      <p className="mt-2 text-sm text-ink-950/60">
        This module is planned but not built yet.
      </p>
    </Card>
  );
}
```

- [ ] **Step 7: Run all end-to-end tests**

```bash
npx supabase db reset && npm run seed:admin -- admin@northgate.test 'LocalDev-2026-northgate' && npm run e2e
```

Expected: all specs PASS on both the desktop and mobile projects.

- [ ] **Step 8: Verify visually**

Start the dev server, sign in, and capture a screenshot of `/dashboard` at 1280x800 and at 390x844. Confirm: no side navigation, top bar present, brand blue on the active nav item, no purple anywhere, numbers rendered with tabular figures.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: add authenticated shell, dashboard, and sign out

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 11: Password reset

**Files:**
- Create: `app/(auth)/forgot-password/page.tsx`, `app/(auth)/forgot-password/actions.ts`, `app/(auth)/callback/route.ts`
- Test: `tests/e2e/reset.spec.ts`

**Interfaces:**
- Consumes: `createServerSupabase` from Task 8, `Button` / `Input` / `Label` from Task 3.
- Produces: server action `requestReset(prevState, formData): Promise<{ sent: boolean }>`.

- [ ] **Step 1: Write the failing test**

Create `tests/e2e/reset.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

test("the reset form confirms without revealing whether the account exists", async ({
  page,
}) => {
  await page.goto("/forgot-password");
  await page.getByLabel("Email").fill("nobody-at-all@example.test");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByRole("status")).toContainText(
    "If that email has an account",
  );
});
```

- [ ] **Step 2: Run to verify it fails**

```bash
npm run e2e -- --project=desktop tests/e2e/reset.spec.ts
```

Expected: FAIL, `/forgot-password` 404s.

- [ ] **Step 3: Write the action**

Create `app/(auth)/forgot-password/actions.ts`:

```ts
"use server";

import { headers } from "next/headers";
import { createServerSupabase } from "@/lib/supabase/server";

export interface ResetState {
  sent: boolean;
}

/**
 * Always reports success. Reporting whether an email is registered would be an
 * account enumeration vulnerability.
 */
export async function requestReset(
  _prevState: ResetState,
  formData: FormData,
): Promise<ResetState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { sent: false };

  const origin = (await headers()).get("origin") ?? "http://localhost:4400";
  const supabase = await createServerSupabase();

  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/callback?next=/dashboard`,
  });

  return { sent: true };
}
```

- [ ] **Step 4: Write the page**

Create `app/(auth)/forgot-password/page.tsx`:

```tsx
"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wordmark } from "@/components/brand/wordmark";
import { requestReset, type ResetState } from "./actions";

const initial: ResetState = { sent: false };

export default function ForgotPasswordPage() {
  const [state, formAction, pending] = useActionState(requestReset, initial);

  return (
    <main className="flex min-h-dvh items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Link href="/">
          <Wordmark className="h-9" />
        </Link>
        <h1 className="mt-8 font-[family-name:var(--font-display)] text-2xl font-semibold">
          Reset your password
        </h1>

        {state.sent ? (
          <p
            role="status"
            className="mt-6 rounded-lg border border-brand-500/25 bg-brand-500/5 px-3 py-3 text-sm"
          >
            If that email has an account, a reset link is on its way.
          </p>
        ) : (
          <form action={formAction} className="mt-6 space-y-5">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>
            <Button
              type="submit"
              size="lg"
              pending={pending}
              className="w-full"
            >
              Send reset link
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm">
          <Link href="/login" className="text-brand-600 hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
```

- [ ] **Step 5: Write the callback handler**

Create `app/(auth)/callback/route.ts`:

```ts
import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createServerSupabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(next, url.origin));
    }
  }

  return NextResponse.redirect(new URL("/login?error=link", url.origin));
}
```

- [ ] **Step 6: Run the test to verify it passes**

```bash
npm run e2e -- --project=desktop tests/e2e/reset.spec.ts
```

Expected: PASS. Local Supabase captures outbound mail at http://127.0.0.1:54324 (Inbucket) if you want to click the link manually.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: add password reset request and auth callback

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 12: Accessibility gate and full verification

**Files:**
- Create: `tests/e2e/a11y.spec.ts`
- Modify: `package.json`, `README.md`

**Interfaces:**
- Consumes: every route built so far.
- Produces: a passing axe run on `/login`, `/forgot-password`, and `/dashboard`, and a README that lets a new developer start the project from a clean machine.

- [ ] **Step 1: Install axe**

```bash
npm install -D @axe-core/playwright
```

- [ ] **Step 2: Write the failing accessibility test**

Create `tests/e2e/a11y.spec.ts`:

```ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const EMAIL = "admin@northgate.test";
const PASSWORD = "LocalDev-2026-northgate";

async function scan(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  return results.violations;
}

test("login has no accessibility violations", async ({ page }) => {
  await page.goto("/login");
  expect(await scan(page)).toEqual([]);
});

test("forgot password has no accessibility violations", async ({ page }) => {
  await page.goto("/forgot-password");
  expect(await scan(page)).toEqual([]);
});

test("dashboard has no accessibility violations", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  expect(await scan(page)).toEqual([]);
});

test("login is fully operable by keyboard", async ({ page }) => {
  await page.goto("/login");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.type(EMAIL);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.type(PASSWORD);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/dashboard/);
});
```

- [ ] **Step 3: Run and fix**

```bash
npm run e2e -- --project=desktop tests/e2e/a11y.spec.ts
```

Expected: violations reported on first run. Common causes and the fix for each:
- Contrast failure on `text-ink-950/60` over `bg-paper`: raise to `/70`.
- Missing document landmark: ensure every page renders exactly one `<h1>` and content sits inside `<main>`.
- The Tab count in the keyboard test depends on the final DOM order. Adjust the count to match reality rather than restructuring the page to match the test.

Iterate until the violations array is empty on all three routes.

- [ ] **Step 4: Write the README**

Create `README.md`:

```markdown
# Zyx EHR

An electronic health record. Marketing site, authentication, and clinical
application in one Next.js project.

**This system is not HIPAA-compliant. Do not enter real patient data.**

## Requirements

- Node 20 or newer
- Docker, running (for local Supabase)

## Setup

1. `npm install`
2. `npx supabase start`, then copy the printed keys into `.env.local` using
   `.env.example` as the template.
3. `npx supabase db reset` to apply migrations and load fictional seed data.
4. `npm run seed:admin -- admin@northgate.test 'LocalDev-2026-northgate'`
5. `npm run dev` and open http://localhost:4400

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server on port 4400 |
| `npm test` | Vitest unit tests |
| `npm run test:rls` | Row level security integration tests |
| `npm run e2e` | Playwright end-to-end tests |
| `npm run types:db` | Regenerate database types |

## Documents

- Specification: `docs/superpowers/specs/2026-08-01-zyx-ehr-design.md`
- Plans: `docs/superpowers/plans/`
```

- [ ] **Step 5: Run the whole suite**

```bash
npx supabase db reset \
  && npm run seed:admin -- admin@northgate.test 'LocalDev-2026-northgate' \
  && npm test \
  && npm run test:rls \
  && npm run e2e \
  && npm run build
```

Expected: every stage green, including a clean production build.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "test: add accessibility gate and document setup

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

## Definition of Done for This Plan

- A user signs in at `/login` and lands on `/dashboard`.
- An anonymous request to any `(app)` route redirects to login and returns to the requested path after signing in.
- Cross-tenant reads and writes are proven impossible by `npm run test:rls`.
- `staff` cannot author encounters. `audit_log` cannot be updated by anyone.
- No side navigation exists.
- No purple appears anywhere.
- `npm test`, `npm run test:rls`, `npm run e2e`, and `npm run build` all pass.
- Zero axe violations on every route built.

## Deferred to Later Plans

- Patients list, patient chart, schedule, tasks (plan 2).
- Marketing site, WebGL hero, scroll choreography (plan 3).
- Global `Cmd+K` patient search: built in plan 2 alongside the patients list, since it depends on the search query function.
