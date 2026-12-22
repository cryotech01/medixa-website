import { expect, expectNoAccessibilityViolations, expectNoHorizontalOverflow, test } from './fixtures';

test.describe('home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('shows one main heading, the logo link and the support address', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('link', { name: /home$/ })).toHaveAttribute('href', '/');
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'support@dotmedixa.com' })).toBeVisible();
  });

  test('fits the screen without sideways scrolling', async ({ page }) => {
    await expectNoHorizontalOverflow(page);
  });

  test('has no detectable accessibility problems', async ({ page }) => {
    await expectNoAccessibilityViolations(page);
  });

  test('the skip link moves focus to the main content', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard navigation is checked on desktop');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skip).toBeFocused();
    await skip.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });

  test('has Organization and WebSite structured data', async ({ page }) => {
    const block = await page.locator('script[type="application/ld+json"]').textContent();
    const types = (JSON.parse(block ?? '[]') as { '@type': string }[]).map((item) => item['@type']);
    expect(types).toEqual(['Organization', 'WebSite']);
  });

  test('describes itself to search engines and sharing apps', async ({ page }) => {
    await expect(page).toHaveTitle(/DOTMEDIXA/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /verified service engineers/i);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /^https?:\/\/[^/]+\/?$/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/default\.png$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-IN');
  });
});
