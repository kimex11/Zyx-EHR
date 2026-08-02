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
        <Link href="/" className="inline-block">
          <Wordmark tone="ink" className="h-9" />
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
          <Link href="/login" className="text-brand-700 hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
