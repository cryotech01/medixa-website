import { defineConfig, devices } from '@playwright/test';

import { API_PORT, SITE_ORIGIN } from './tests/live/settings';

// Sign-in journeys against the real backend (../medixa-backend) with an in-memory database: `npm run test:live`, after a
// build. Not part of CI, which has no copy of the backend; tests/e2e covers the same screens with prepared answers.
export default defineConfig({
  testDir: 'tests/live',
  outputDir: 'test-results-live/output',
  fullyParallel: true,
  // Two at a time: more journeys only wait for each other, for the slow password hashing and for the database's disk.
  workers: 2,
  // The database writes to disk, and a busy or nearly full disk has made single answers take over 5 s. These tests check
  // that the journeys work, not how fast the test database is.
  timeout: 120_000,
  expect: { timeout: 30_000 },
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
