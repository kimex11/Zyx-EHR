import { createServerSupabase } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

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
  // Unconfigured deployment: no backend, so no verifiable membership. Return
  // null rather than throwing, which would fail the build during prerender and
  // 500 at runtime instead of redirecting to login.
  if (!getSupabaseEnv()) return null;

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
