import { isPublicPath } from "@/lib/supabase/paths";

export interface MiddlewareInput {
  path: string;
  hasEnv: boolean;
  hasUser: boolean;
}

export type MiddlewareAction =
  | { type: "continue" }
  | { type: "redirect"; to: string; next?: string; reason?: "config" };

/**
 * Decides what middleware should do for a request.
 *
 * Pure on purpose: the routing rules are the security boundary for the whole
 * (app) route group, and they need to be testable without a live Supabase.
 *
 * When Supabase is unconfigured the site must degrade rather than fail. A
 * missing backend used to throw inside middleware, which returns 500 for every
 * route including public ones. Public pages now still render, and private
 * routes are refused, because with no backend no session can be verified.
 */
export function resolveMiddlewareAction({
  path,
  hasEnv,
  hasUser,
}: MiddlewareInput): MiddlewareAction {
  if (!hasEnv) {
    if (isPublicPath(path)) return { type: "continue" };
    // No backend means no verifiable session. Fail closed.
    return { type: "redirect", to: "/login", reason: "config" };
  }

  if (!hasUser && !isPublicPath(path)) {
    return { type: "redirect", to: "/login", next: path };
  }

  if (hasUser && path.startsWith("/login")) {
    return { type: "redirect", to: "/dashboard" };
  }

  return { type: "continue" };
}
