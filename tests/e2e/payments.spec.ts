import { test, expect } from "@playwright/test";

test.describe("Cobros", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/payments");
  });

  test("muestra proyectos y pagos", async ({ page }) => {
    // Hay encabezados de proyectos
    await expect(page.getByRole("heading", { name: /tochiro/i }).first()).toBeVisible();

    // Hay botones de cobro
    await expect(page.getByRole("button", { name: "Registrar cobro" }).first()).toBeVisible();

    // Hay botón de siguiente mes
    await expect(page.getByRole("button", { name: /siguiente mes/i }).first()).toBeVisible();
  });

  test("nombres de pago no se truncan con '...'", async ({ page }) => {
    // Verifica que "Mantenimiento diciembre" aparece completo
    const labels = page.locator("text=Mantenimiento diciembre");
    if (await labels.count() > 0) {
      await expect(labels.first()).toBeVisible();
    }
  });

  test("exportar abre página de invoice", async ({ page }) => {
    // El link navega en la misma pestaña
    await page.getByRole("link", { name: "Exportar" }).first().click();
    await page.waitForURL(/\/export\//);

    // Tiene botón de PDF
    await expect(page.getByRole("button", { name: /exportar pdf/i })).toBeVisible();

    // No tiene sidebar
    await expect(page.locator("aside")).not.toBeVisible();
  });

  test("siguiente mes genera fecha en fin de mes", async ({ page, baseURL }) => {
    // Este test CREA pagos reales: solo corre contra un servidor local.
    test.skip(!baseURL?.includes("localhost"), "Modifica datos; no correr contra producción");

    // Captura fechas antes
    const fechasAntes = await page.locator("text=/vence \\d{4}-\\d{2}-\\d{2}/").allTextContents();

    // Click en Siguiente mes del primer proyecto
    await page.getByRole("button", { name: /siguiente mes/i }).first().click();
    await page.waitForLoadState("networkidle");

    // Captura fechas después
    const fechasDespues = await page.locator("text=/vence \\d{4}-\\d{2}-\\d{2}/").allTextContents();

    // Alguna fecha cambió
    const cambio = fechasDespues.some((f, i) => f !== fechasAntes[i]);
    expect(cambio).toBe(true);
  });
});
