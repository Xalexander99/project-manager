import { test, expect } from "@playwright/test";

test.describe("Dashboard", () => {
  test("muestra stats correctas", async ({ page }) => {
    await page.goto("/");

    // Tiene heading
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

    // Muestra stat de Por cobrar
    await expect(page.getByText("Por cobrar").first()).toBeVisible();

    // Muestra stat de Cobrado
    await expect(page.getByText("Cobrado").first()).toBeVisible();

    // Hay al menos un proyecto
    await expect(page.getByText("Proyectos activos")).toBeVisible();
  });

  test("navega a Cobros", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /cobros/i }).first().click();
    await expect(page).toHaveURL("/payments");
    await expect(page.getByRole("heading", { name: "Cobros" })).toBeVisible();
  });
});
