import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const EMAIL = "admin@northgate.test";
const PASSWORD = "LocalDev-2026-northgate";

async function scan(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();
  return results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`);
}

test("the marketing home has no accessibility violations", async ({ page }) => {
  await page.goto("/");
  expect(await scan(page)).toEqual([]);
});

test("login has no accessibility violations", async ({ page }) => {
  await page.goto("/login");
  expect(await scan(page)).toEqual([]);
});

test("forgot password has no accessibility violations", async ({ page }) => {
  await page.goto("/forgot-password");
  expect(await scan(page)).toEqual([]);
});

test("dashboard has no accessibility violations", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(EMAIL);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  expect(await scan(page)).toEqual([]);
});

test("login is fully operable by keyboard", async ({ page, isMobile }) => {
  // Tab order is not a meaningful interaction model on a touch device.
  test.skip(!!isMobile, "keyboard navigation is a desktop concern");
  await page.goto("/login");
  await page.getByLabel("Email").focus();
  await page.keyboard.type(EMAIL);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.type(PASSWORD);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/dashboard/);
});
