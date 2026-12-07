import { defineConfig, devices } from "@playwright/test";

const testPort = Number(process.env.PLAYWRIGHT_PORT ?? 4187);
const testTimeout = Number(process.env.PLAYWRIGHT_TIMEOUT_MS ?? 120000);
const testWorkers = Number(process.env.PLAYWRIGHT_WORKERS ?? 4);
const externalBaseURL = process.env.PLAYWRIGHT_BASE_URL;
const chromiumExecutablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;

export default defineConfig({
  testDir: "./e2e",
  timeout: testTimeout,
  workers: testWorkers,
  expect: {
    timeout: 15000
  },
  use: {
    actionTimeout: 15000,
    baseURL: externalBaseURL ?? `http://127.0.0.1:${testPort}`,
    trace: "retain-on-failure"
  },
  webServer: externalBaseURL
    ? undefined
    : {
        command: `pnpm exec vite --force --host 127.0.0.1 --port ${testPort}`,
        url: `http://127.0.0.1:${testPort}`,
        reuseExistingServer: false
      },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        ...(chromiumExecutablePath
          ? { launchOptions: { executablePath: chromiumExecutablePath } }
          : {})
      }
    }
  ]
});
