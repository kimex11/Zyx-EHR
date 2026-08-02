"use server";

import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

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

  // Deployment misconfiguration, not a user error. Say so plainly instead of
  // throwing a 500 or implying the credentials were wrong.
  if (!getSupabaseEnv()) {
    return {
      error: "Sign in is unavailable: this deployment is not connected to a database.",
    };
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: "Those credentials did not match an account." };
  }

  redirect(next.startsWith("/") ? next : "/dashboard");
}
