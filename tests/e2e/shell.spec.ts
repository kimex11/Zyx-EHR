import { expect, test } from "@playwright/test";

const EMAIL = "admin@northgate.test";
const PASSWORD = "LocalDev-2026-northgate";

test.beforeEach(async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
});

test("the shell has no side navigation", async ({ page }) => {
  await expect(page.locator("aside")).toHaveCount(0);
});

test("primary navigation is present in the top bar", async ({ page }) => {
  // The desktop and mobile navs are the same links behind a breakpoint, and the
  // hidden one is absent from the accessibility tree. Assert on whichever is
  // exposed at the current viewport.
  const header = page.locator("header");
  for (const item of ["Dashboard", "Patients", "Schedule", "Tasks"]) {
    await expect(header.getByRole("link", { name: item })).toBeVisible();
  }
});

test("an unbuilt module shows a coming soon page, not a 404", async ({
  page,
}) => {
  await page.goto("/patients");
  await expect(page.getByRole("heading", { name: "Coming soon" })).toBeVisible();
});

test("sign out returns the user to login and re-guards the dashboard", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Account" }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
});
