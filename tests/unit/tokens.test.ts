import { describe, expect, it } from "vitest";
import { brand } from "@/lib/tokens";

describe("brand tokens", () => {
  it("uses the logo blue as the primary", () => {
    expect(brand.brand500).toBe("#1B9CE0");
  });

  it("contains no purple", () => {
    const purples = ["#6B21A8", "#7C3AED", "#8B5CF6", "#A855F7"];
    const values = Object.values(brand).map((v) => v.toUpperCase());
    for (const purple of purples) {
      expect(values).not.toContain(purple);
    }
  });
});
