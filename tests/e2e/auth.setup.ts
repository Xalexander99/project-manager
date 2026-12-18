/**
 * Setup: guarda la sesión una sola vez para todos los tests.
 * Corre en modo headed: inicia sesión tú mismo en la ventana que se abre
 * (la contraseña nunca pasa por el código). Tienes 2 minutos.
 * Run with: npx playwright test --project=setup --headed
 */
import { test as setup } from "@playwright/test";
import path from "path";

export const AUTH_FILE = path.join(__dirname, "../.auth/session.json");

setup("authenticate", async ({ page }) => {
  setup.setTimeout(150_000);
  await page.goto("/login");

  // Espera a que el usuario complete el login manualmente y llegue al dashboard.
  await page.waitForURL((url) => !url.pathname.startsWith("/login"), { timeout: 120_000 });
  await page.context().storageState({ path: AUTH_FILE });
});
