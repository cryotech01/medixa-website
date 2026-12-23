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

test('anything that moves forever can be stopped by every visitor (WCAG 2.2.2)', async ({ page }) => {
  await page.goto('/');
  const endless = await page.evaluate(() =>
    document
      .getAnimations()
      .filter((animation) => animation.effect?.getComputedTiming().iterations === Infinity)
      .map((animation) => {
        const target = (animation.effect as KeyframeEffect).target as Element | null;
        // Stops on hover and on focus, so it must be focusable for keyboard and touch users.
        return target?.closest('[data-marquee]')?.getAttribute('tabindex') === '0';
      }),
  );
  // Only the equipment marquee moves forever.
  expect(endless).toEqual([true]);
});

test.describe('equipment marquee', () => {
  const state = (page: Page) =>
    page.locator('[data-marquee] .marquee-track').evaluate((element) => element.getAnimations()[0]?.playState);

  test('glides, and stops while the pointer is over it', async ({ page, isMobile }) => {
    test.skip(isMobile, 'hover needs a mouse; touch is checked below');
    await page.goto('/');
    await expect.poll(() => state(page)).toBe('running');
    await page.locator('[data-marquee]').hover();
    await expect.poll(() => state(page)).toBe('paused');
    await page.mouse.move(0, 0);
    await expect.poll(() => state(page)).toBe('running');
  });

  test('stops on a tap or keyboard focus, and starts again when left', async ({ page, isMobile }) => {
    await page.goto('/');
    const marquee = page.locator('[data-marquee]');
    if (isMobile) await marquee.tap();
    else await marquee.focus();
    await expect(marquee).toBeFocused();
    await expect.poll(() => state(page)).toBe('paused');
    // Leave it. On a phone, a tap elsewhere ends the hover state the tap left behind; focus then moves on (on an
    // iPhone only when the next tap lands on a link or button, so the test moves it directly).
    if (isMobile) await page.getByRole('heading', { level: 1 }).tap();
    await marquee.blur();
    await expect(marquee).not.toBeFocused();
    await expect.poll(() => state(page)).toBe('running');
  });

  test('is read once by screen readers', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('region', { name: 'Moving list of imaging equipment' }).getByRole('listitem'),
    ).toHaveCount(9);
    await expect(page.locator('[data-marquee]').getByRole('button')).toHaveCount(0);
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('stands still as a plain list', async ({ page }) => {
      await page.goto('/');
      const marquee = page.locator('[data-marquee]');
      // Animations only: while the page loads, Safari also lists 0.01 ms colour transitions, which move nothing.
      const animations = await marquee
        .locator('.marquee-track')
        .evaluate((element) => element.getAnimations().filter((item) => item instanceof CSSAnimation).length);
      expect(animations).toBe(0);
      // Every label is on screen at once: the list wraps instead of sliding.
      await marquee.scrollIntoViewIfNeeded();
      await expect(marquee.getByText('CT', { exact: true }).first()).toBeInViewport();
      await expect(marquee.getByText('PET-CT').first()).toBeInViewport();
    });

    test('shows each label once, with nothing cut off', async ({ page }) => {
      await page.goto('/');
      const marquee = page.locator('[data-marquee]');
      await expect(marquee.getByText('CT', { exact: true }).filter({ visible: true })).toHaveCount(1);
      await expect(marquee.locator('ul[aria-hidden="true"]')).toBeHidden();
      // The rounded, clipping frame is for the moving strip; around a wrapped list it cuts the corner labels.
      await expect(marquee).toHaveCSS('overflow-x', 'visible');
    });
  });
});

test.describe('scroll story', () => {
  test('shows the product screen of the step in the middle of the screen', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the product screens are shown on desktop only');
    await page.goto('/');
    const story = page.locator('[data-step-story]').first();
    await expect(story).toHaveAttribute('data-active', '0');

    // Scroll step by step, as a person would, until the fourth step reaches the middle.
    const fourth = story.locator('[data-step]').nth(3);
    for (let i = 0; i < 40; i++) {
      const top = await fourth.evaluate((step) => step.getBoundingClientRect().top);
      if (top < windowMiddle(page)) break;
      // Instant, not the site's smooth scrolling, so the position is known when it is checked.
      await page.evaluate(() => window.scrollBy({ top: 80, behavior: 'instant' }));
      await page.waitForTimeout(30);
    }
    await expect(story).toHaveAttribute('data-active', '3');
    await expect(fourth).toHaveAttribute('data-active', 'true');
    await expect(story.getByText('Choose one', { exact: true }).locator('..')).toHaveCSS('opacity', '1');
  });

  test('without JavaScript the first screen is shown, and the mock-up is hidden from screen readers', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    await page.goto('/how-it-works');
    const story = page.locator('[data-step-story]');
    await expect(story).toHaveAttribute('data-active', '0');
    const phone = story.locator(':scope > [aria-hidden="true"]');
    await phone.scrollIntoViewIfNeeded();
    // The screens are stacked in one place; only the active one is opaque.
    await expect(phone.getByText('Post a job', { exact: true }).locator('..')).toHaveCSS('opacity', '1');
    await expect(phone.getByText('Job closed', { exact: true }).locator('..')).toHaveCSS('opacity', '0');
    await context.close();
  });
});

/** About the middle of an 800 px high window, where a step becomes active (start: 'top 62%'). */
function windowMiddle(page: import('@playwright/test').Page): number {
  return (page.viewportSize()?.height ?? 800) * 0.58;
}
