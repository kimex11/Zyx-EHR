import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("renders its label", () => {
    render(<Button>Sign in</Button>);
    expect(screen.getByRole("button", { name: "Sign in" })).toBeDefined();
  });

  it("applies the brand background for the primary variant", () => {
    render(<Button variant="primary">Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    expect(button.className).toContain("bg-brand-500");
  });

  it("is disabled while pending", () => {
    render(<Button pending>Go</Button>);
    const button = screen.getByRole("button") as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });
});
