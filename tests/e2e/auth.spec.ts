import { expect, test } from "@playwright/test";

const EMAIL = "admin@northgate.test";
const PASSWORD = "LocalDev-2026-northgate";

test("an anonymous visitor is redirected from the dashboard to login", async ({
  page,
}) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
});

test("a wrong password shows a generic error and stays on login", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill("definitely-wrong");
  await page.getByRole("button", { name: "Sign in" }).click();
  // Scoped to the form: Next renders its own role="alert" route announcer.
  await expect(page.locator("form [role='alert']")).toContainText(
    "Those credentials did not match",
  );
  await expect(page).toHaveURL(/\/login/);
});

test("a valid sign in lands on the dashboard", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
});

test("a signed-in user visiting login is sent to the dashboard", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await page.goto("/login");
  await expect(page).toHaveURL(/\/dashboard/);
});
