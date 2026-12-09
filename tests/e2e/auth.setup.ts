/**
 * Setup: logs in once and saves the session for all tests.
 * Run with: npx playwright test --project=setup
 */
import { test as setup } from "@playwright/test";
import path from "path";

export const AUTH_FILE = path.join(__dirname, "../.auth/session.json");

setup("authenticate", async ({ page }) => {
  await page.goto("/login");

  // Fill password login form
  await page.getByLabel(/contraseña|password/i).fill(process.env.TEST_PASSWORD || "");
  await page.getByRole("button", { name: /entrar|iniciar|login/i }).click();

  // Wait for redirect to dashboard
  await page.waitForURL("/");
  await page.context().storageState({ path: AUTH_FILE });
});
