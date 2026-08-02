import { describe, expect, it } from "vitest";
import { resolveMiddlewareAction } from "@/lib/supabase/middleware-decision";

describe("resolveMiddlewareAction", () => {
  describe("when Supabase is configured", () => {
    it("passes an authenticated user through to a private route", () => {
      expect(
        resolveMiddlewareAction({
          path: "/dashboard",
          hasEnv: true,
          hasUser: true,
        }),
      ).toEqual({ type: "continue" });
    });

    it("redirects an anonymous user away from a private route", () => {
      expect(
        resolveMiddlewareAction({
          path: "/dashboard",
          hasEnv: true,
          hasUser: false,
        }),
      ).toEqual({ type: "redirect", to: "/login", next: "/dashboard" });
    });

    it("sends an authenticated user away from login", () => {
      expect(
        resolveMiddlewareAction({
          path: "/login",
          hasEnv: true,
          hasUser: true,
        }),
      ).toEqual({ type: "redirect", to: "/dashboard" });
    });

    it("leaves the marketing home alone for anonymous visitors", () => {
      expect(
        resolveMiddlewareAction({ path: "/", hasEnv: true, hasUser: false }),
      ).toEqual({ type: "continue" });
    });
  });

  describe("when Supabase is not configured", () => {
    it("still serves the marketing home rather than failing the request", () => {
      expect(
        resolveMiddlewareAction({ path: "/", hasEnv: false, hasUser: false }),
      ).toEqual({ type: "continue" });
    });

    it("still serves the login page", () => {
      expect(
        resolveMiddlewareAction({
          path: "/login",
          hasEnv: false,
          hasUser: false,
        }),
      ).toEqual({ type: "continue" });
    });

    it("refuses private routes instead of leaking them", () => {
      expect(
        resolveMiddlewareAction({
          path: "/dashboard",
          hasEnv: false,
          hasUser: false,
        }),
      ).toEqual({ type: "redirect", to: "/login", reason: "config" });
    });

    it("never treats a user as authenticated with no backend", () => {
      expect(
        resolveMiddlewareAction({
          path: "/patients/abc",
          hasEnv: false,
          hasUser: true,
        }),
      ).toEqual({ type: "redirect", to: "/login", reason: "config" });
    });
  });
});
