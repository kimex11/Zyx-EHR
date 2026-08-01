/**
 * Creates the first administrator for the demo organization.
 * Usage: npm run seed:admin -- admin@example.test 'a-strong-password'
 * The password is supplied by the operator on the command line and is never
 * written to any file in the repository.
 */
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

// Next reads .env.local automatically. Standalone node processes do not.
config({ path: ".env.local" });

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
