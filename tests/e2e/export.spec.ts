import { test, expect } from "@playwright/test";

test.describe("Export PDF", () => {
  test("página limpia sin sidebar", async ({ page }) => {
    await page.goto("/export/1");

    // No hay sidebar desktop
    await expect(page.locator("aside")).not.toBeVisible();

    // Tiene botón Exportar PDF
    await expect(page.getByRole("button", { name: /exportar pdf/i })).toBeVisible();

    // Tiene monto pendiente
    await expect(page.getByText("Monto pendiente")).toBeVisible();

    // Muestra barra de progreso (siempre visible)
    await expect(page.getByText(/% completado/)).toBeVisible();
  });

  test("muestra nombre del proyecto y detalle de pagos", async ({ page }) => {
    await page.goto("/export/1");

    // Nombre del proyecto
    await expect(page.getByText("Tochiro Ventas")).toBeVisible();

    // Detalle de pagos
    await expect(page.getByText("Detalle de pagos")).toBeVisible();

    // Al menos un pago en la lista
    await expect(page.getByText("Cuota 1 de 3")).toBeVisible();
  });

  test("link Cobros lleva de vuelta a /payments", async ({ page }) => {
    await page.goto("/export/1");
    await page.getByRole("link", { name: /cobros/i }).click();
    await expect(page).toHaveURL("/payments");
  });
});
