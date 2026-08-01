import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config } from "dotenv";

// Next reads .env.local automatically. Standalone node processes do not.
config({ path: ".env.local" });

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
