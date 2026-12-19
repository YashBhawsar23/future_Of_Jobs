import { defineConfig, devices } from '@playwright/test';

const isShowcaseMode = process.env.SHOWCASE_MODE === '1';
const port = isShowcaseMode ? 4185 : 4179;

export default defineConfig({
  testDir: './src/tests/e2e',
  timeout: 45_000,
  fullyParallel: false,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: isShowcaseMode
      ? 'npx vite preview --outDir dist-showcase --host 127.0.0.1 --port 4185'
      : 'npm run preview -- --host 127.0.0.1 --port 4179',
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
