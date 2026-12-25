import { defineConfig, devices } from '@playwright/test';

import { API_PORT, SITE_ORIGIN } from './tests/live/settings';

// Sign-in journeys against the real backend (../medixa-backend) with an in-memory database: `npm run test:live`, after a
// build. Not part of CI, which has no copy of the backend; tests/e2e covers the same screens with prepared answers.
export default defineConfig({
  testDir: 'tests/live',
  outputDir: 'test-results-live/output',
  fullyParallel: true,
  // Every sign-in hashes a password on purpose slowly, so more workers only wait for each other.
  workers: 4,
  reporter: 'list',
  use: { baseURL: SITE_ORIGIN, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'iphone-webkit', use: { ...devices['iPhone 13'] } },
  ],
  webServer: [
    { command: 'npm run serve', url: SITE_ORIGIN, reuseExistingServer: true, timeout: 60_000 },
    {
      command: 'npx tsx tests/live/backend.ts',
      url: `http://localhost:${API_PORT}/health/ready`,
      // Never a backend that is already running: it could be the developer's own, with their real database.
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
