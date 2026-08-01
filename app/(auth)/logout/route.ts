import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createServerSupabase();
  // Local scope ends this session only. The default, global, revokes every
  // refresh token for the user, signing them out on every other device.
  await supabase.auth.signOut({ scope: "local" });
  return NextResponse.redirect(new URL("/login", request.url), {
    status: 303,
  });
}
