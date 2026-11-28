import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  timeout: 45000,
  preserveOutput: 'never',
  // Identity tests must not persist session cookies or temporary credentials in traces/HAR.
  use: { baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3002', trace: 'off' },
  projects: [{ name: 'chromium', use: { browserName: 'chromium', ...(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {}) } }],
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : [
    { command: 'npm run start', url: 'http://127.0.0.1:3000/api/health', reuseExistingServer: false, timeout: 30000 },
    { command: 'npm run start', url: 'http://127.0.0.1:3001/api/health', reuseExistingServer: false, timeout: 30000,
      env: { PORT: '3001', DATABASE_URL: 'postgresql://synthetic:placeholder@127.0.0.1:1/unavailable', APP_ORIGIN: 'http://localhost:3001' } },
  ],
});
