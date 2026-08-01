import { describe, expect, it } from "vitest";
import { isPublicPath } from "@/lib/supabase/paths";

describe("isPublicPath", () => {
  it("treats the marketing home as public", () => {
    expect(isPublicPath("/")).toBe(true);
  });

  it("treats login as public", () => {
    expect(isPublicPath("/login")).toBe(true);
  });

  it("treats the dashboard as private", () => {
    expect(isPublicPath("/dashboard")).toBe(false);
  });

  it("treats a patient chart as private", () => {
    expect(isPublicPath("/patients/abc-123")).toBe(false);
  });
});
