import { expect, test } from './fixtures';
/**
 * Scroll motion (design §8): GSAP loads only after the first interaction, everything is readable without it, and
 * nothing moves for visitors who prefer reduced motion.
 */
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import type { Page } from '@playwright/test';

/** The built GSAP chunks: the large script files in out/ that contain the library (names are content hashes). */
const chunksDirectory = path.join('out', '_next', 'static', 'chunks');
const gsapChunks = readdirSync(chunksDirectory).filter((file) => {
  const text = readFileSync(path.join(chunksDirectory, file), 'utf8');
  return file.endsWith('.js') && text.length > 20_000 && text.includes('ScrollTrigger');
});

const gsapLoaded = (page: Page) =>
  page.evaluate(
    (chunks) =>
      performance.getEntriesByType('resource').some((entry) => chunks.some((chunk) => entry.name.endsWith(chunk))),
    gsapChunks,
  );

test('the GSAP chunks exist in the build', () => {
  expect(gsapChunks.length).toBeGreaterThanOrEqual(1);
});

test('GSAP is not part of the first load, and loads on the first scroll', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(await gsapLoaded(page)).toBe(false);
  await page.evaluate(() => window.scrollBy(0, 300));
  await expect.poll(() => gsapLoaded(page)).toBe(true);
});

test('all content is in the page and visible without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  for (const text of [
    'Post the fault',
    'We introduce you on one call',
    'Do the service work itself.',
    'Straight answers.',
  ]) {
    await page.getByText(text).scrollIntoViewIfNeeded();
    await expect(page.getByText(text)).toBeVisible();
  }
  await context.close();
});

test('sections below the screen reveal as they scroll into view', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const trust = page.getByRole('heading', { name: 'Clear about what we do, and what we do not.' });
  await page.evaluate(() => window.scrollBy(0, 200));
  await trust.scrollIntoViewIfNeeded();
  await expect(trust).toBeVisible();
  await expect(trust).toBeInViewport();
  // The reveal ends fully opaque.
  await expect
    .poll(() => trust.evaluate((heading) => getComputedStyle(heading.closest('[data-reveal]') as Element).opacity))
    .toBe('1');
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('GSAP is never downloaded and nothing is hidden', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollBy(0, 1500));
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    expect(await gsapLoaded(page)).toBe(false);
    const hidden = await page
      .locator('[data-reveal]')
      .evaluateAll((elements) => elements.filter((element) => getComputedStyle(element).opacity !== '1').length);
    expect(hidden).toBe(0);
  });
});
