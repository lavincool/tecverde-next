import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { dashboard } from "../src/messages/es-MX/dashboard";

test("anonymous dashboard visitors reach the staff login", async ({ page }) => {
  await page.goto("/dashboard/staff");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: dashboard.login.title })).toBeVisible();
});

test("staff login allows toggling password visibility", async ({ page }) => {
  await page.goto("/login");

  const passwordInput = page.getByLabel(dashboard.login.password, { exact: true });
  await expect(passwordInput).toHaveAttribute("type", "password");

  await passwordInput.fill("clave-temporal-123");

  const showButton = page.getByRole("button", { name: dashboard.login.showPassword });
  await expect(showButton).toHaveAttribute("aria-pressed", "false");
  await showButton.click();

  await expect(passwordInput).toHaveAttribute("type", "text");
  await expect(passwordInput).toHaveValue("clave-temporal-123");

  const hideButton = page.getByRole("button", { name: dashboard.login.hidePassword });
  await expect(hideButton).toBeVisible();
  await expect(hideButton).toHaveAttribute("aria-pressed", "true");
  await hideButton.click();

  await expect(passwordInput).toHaveAttribute("type", "password");
  await expect(page.getByRole("button", { name: dashboard.login.showPassword })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
});

for (const width of [360, 1280]) {
  test(`staff login fits a ${width}px viewport without horizontal overflow`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: dashboard.login.title })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`staff login in ${colorScheme} theme has no serious or critical accessibility findings`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/login");
    await expect(page.locator("html")).toHaveClass(new RegExp(`\\b${colorScheme}\\b`));
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      result.violations.filter(({ impact }) => impact === "critical" || impact === "serious"),
    ).toEqual([]);
  });
}

for (const path of ["sign-up/email", "admin/create-user"]) {
  test(`the ${path} endpoint is not exposed`, async ({ request }) => {
    const response = await request.post(`/api/auth/${path}`, { data: {} });
    expect(response.status()).toBe(404);
  });
}
