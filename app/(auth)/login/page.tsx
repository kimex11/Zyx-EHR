import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { LoginForm } from "./login-form";

export const metadata = { title: "Sign in to Zyx EHR" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;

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
        <Link href="/" className="relative z-10 w-fit">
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
        <p className="relative z-10 text-xs text-white/50">
          Demo environment. Do not enter real patient information.
        </p>
      </aside>

      <main className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <div className="lg:hidden">
            <Link href="/" className="inline-block">
              <Wordmark tone="ink" className="h-9" />
            </Link>
          </div>
          <h1 className="mt-8 font-[family-name:var(--font-display)] text-2xl font-semibold lg:mt-0">
            Sign in
          </h1>
          <p className="mt-1 mb-8 text-sm text-ink-950/70">
            Accounts are created by your administrator.
          </p>

          {error === "config" ? (
            <p
              role="status"
              className="mb-6 rounded-lg border border-danger/25 bg-danger/5 px-3 py-2 text-sm text-danger"
            >
              This deployment is not connected to a database yet, so sign in is
              unavailable.
            </p>
          ) : error === "link" ? (
            <p
              role="status"
              className="mb-6 rounded-lg border border-danger/25 bg-danger/5 px-3 py-2 text-sm text-danger"
            >
              That link has expired or was already used. Request a new one.
            </p>
          ) : null}
          <LoginForm next={next ?? "/dashboard"} />
        </div>
      </main>
    </div>
  );
}
