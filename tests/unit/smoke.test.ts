import { describe, expect, it } from "vitest";
import { appName } from "@/lib/constants";

describe("application constants", () => {
  it("exposes the product name", () => {
    expect(appName).toBe("Zyx EHR");
  });
});
