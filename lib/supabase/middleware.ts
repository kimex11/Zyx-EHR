import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/types/database";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { resolveMiddlewareAction } from "@/lib/supabase/middleware-decision";

function applyAction(
  request: NextRequest,
  action: ReturnType<typeof resolveMiddlewareAction>,
  passthrough: NextResponse,
) {
  if (action.type === "continue") return passthrough;

  const url = request.nextUrl.clone();
  url.pathname = action.to;
  url.search = "";
  if (action.next) url.searchParams.set("next", action.next);
  if (action.reason) url.searchParams.set("error", action.reason);
  return NextResponse.redirect(url);
}

export async function updateSession(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const env = getSupabaseEnv();

  // No credentials: decide without touching Supabase. Constructing a client
  // here would throw and turn every route into a 500.
  if (!env) {
    return applyAction(
      request,
      resolveMiddlewareAction({ path, hasEnv: false, hasUser: false }),
      NextResponse.next({ request }),
    );
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(env.url, env.anonKey, {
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
  });

  let hasUser = false;
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    hasUser = !!user;
  } catch {
    // Auth service unreachable. Treat as signed out rather than failing the
    // request, so public pages keep serving during an outage.
    hasUser = false;
  }

  return applyAction(
    request,
    resolveMiddlewareAction({ path, hasEnv: true, hasUser }),
    response,
  );
}
