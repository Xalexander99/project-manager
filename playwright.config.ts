import { defineConfig, devices } from "@playwright/test";
import { AUTH_FILE } from "./tests/session-path";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  retries: 1,
  use: {
    baseURL: "https://alexrh-projects.vercel.app",
    // Para correr local: baseURL: "http://localhost:3000"
    // Usa el Google Chrome instalado (el Chromium descargado por Playwright falló en esta PC)
    channel: "chrome",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    // Usa sesión guardada (ver tests/e2e/auth.setup.ts)
    storageState: AUTH_FILE,
  },
  projects: [
    // 1. Login una vez
    {
      name: "setup",
      testMatch: /auth\.setup\.ts/,
      use: { storageState: { cookies: [], origins: [] } },
    },
    // 2. Tests desktop usando sesión guardada
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"] },
      dependencies: ["setup"],
    },
    // 3. Tests mobile
    {
      name: "mobile",
      use: { ...devices["Pixel 5"] },
      dependencies: ["setup"],
    },
  ],
});
