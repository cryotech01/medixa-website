import { defineConfig, devices } from '@playwright/test';

// End-to-end tests run against the built static site (out/), served the way Cloudflare Pages serves it
// (about.html at /about, 404.html for unknown paths). Run `npm run build` first.
const port = 4173;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    trace: 'retain-on-failure',
  },
  // Mobile first (design §9): a small Android phone, an iPhone on real WebKit, and a desktop.
  projects: [
    {
      name: 'android-360',
      use: { ...devices['Galaxy S9+'], viewport: { width: 360, height: 800 } },
    },
    {
      name: 'iphone-390',
      use: { ...devices['iPhone 13'], viewport: { width: 390, height: 844 } },
    },
    {
      name: 'desktop-1280',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: {
    command: 'npm run serve',
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
