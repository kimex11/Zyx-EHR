import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { Button } from "@/components/ui/button";

/**
 * Temporary landing page. The full marketing site, including the WebGL hero and
 * scroll choreography, is plan 3 of the implementation sequence.
 */
export default function MarketingHome() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-ink-950 text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(70rem 45rem at 20% 0%, rgba(27,156,224,0.30), transparent 60%), radial-gradient(50rem 35rem at 90% 90%, rgba(95,190,238,0.18), transparent 60%)",
        }}
      />

      <header className="relative z-10 mx-auto flex w-full max-w-[1400px] items-center justify-between px-6 py-6">
        <Wordmark className="h-9" />
        <Link href="/login">
          <Button size="sm">Sign in</Button>
        </Link>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 py-24 text-center">
        <h1 className="font-[family-name:var(--font-display)] text-4xl leading-tight font-semibold sm:text-6xl">
          The record your clinical team actually wants to open.
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-white/70">
          Charting, scheduling, and the full patient record in one place.
        </p>
        <div className="mt-10 flex justify-center gap-3">
          <Link href="/login">
            <Button size="lg">Sign in</Button>
          </Link>
        </div>
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-[1400px] px-6 py-8 text-xs text-white/50">
        Demo environment. Not HIPAA-compliant. Do not enter real patient
        information.
      </footer>
    </div>
  );
}
