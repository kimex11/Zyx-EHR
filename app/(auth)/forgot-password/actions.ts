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
