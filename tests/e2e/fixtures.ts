import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';

/** The API address of the test build (.github/workflows/ci.yml). */
export const API_ORIGIN = 'http://localhost:4000';

/**
 * Every page test gets these checks for free (design §10, §11):
 * - no Content-Security-Policy violation (recorded by a listener installed before any page script runs);
 * - no console error, no failed request for a file or prefetch, and no uncaught exception;
 * - helpers for accessibility and horizontal overflow.
 */
export const test = base.extend<{ pageProblems: string[] }>({
  pageProblems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      await page.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (event) => {
          const store = window as unknown as { __cspViolations?: string[] };
          (store.__cspViolations ??= []).push(`${event.violatedDirective}: ${event.blockedURI || 'inline'}`);
        });
      });
      page.on('console', (message) => {
        // Failed loads are reported by the response listener below, with their URL.
        if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) {
          problems.push(`console: ${message.text()}`);
        }
      });
      page.on('response', (response) => {
        // The page itself may be a deliberate 404 (the not-found test); any failed file or prefetch is a problem.
        // Answers of the API are prepared by the tests themselves (api.ts), errors included.
        if (response.url().startsWith(API_ORIGIN)) return;
        if (response.status() >= 400 && response.request().resourceType() !== 'document') {
          problems.push(`http ${response.status()}: ${response.url()}`);
        }
      });
      page.on('pageerror', (error) => problems.push(`exception: ${error.message}`));

      await use(problems);

      const violations = await page
        .evaluate(() => (window as unknown as { __cspViolations?: string[] }).__cspViolations ?? [])
        .catch(() => []);
      expect([...problems, ...violations.map((v) => `csp: ${v}`)]).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Fails on any WCAG 2.2 A/AA violation that axe can detect. */
export async function expectNoAccessibilityViolations(page: Page): Promise<void> {
  // Contrast is measured on the final look, not halfway through an entrance animation.
  // Endless animations (the marquee, which has a pause button) never finish, so they are left out.
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (animation) =>
          animation.playState !== 'running' || animation.effect?.getComputedTiming().iterations === Infinity,
      ),
  );
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
}

/** Fails if the page scrolls sideways, the most common mobile layout bug. */
export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}
