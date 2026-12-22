import { expect, expectNoAccessibilityViolations, test } from './fixtures';

// Files and responses that are not pages but matter for security and search (design §4.2, §11).
test.describe('site files', () => {
  test('every page carries its Content-Security-Policy before the first script', async ({ request }) => {
    for (const path of ['/', '/this-page-does-not-exist']) {
      const html = await (await request.get(path)).text();
      const policyAt = html.indexOf('http-equiv="Content-Security-Policy"');
      expect(policyAt, `${path} has a policy`).toBeGreaterThan(-1);
      expect(policyAt, `${path} policy comes before scripts`).toBeLessThan(html.indexOf('<script'));
      expect(html).not.toMatch(/script-src[^;"]*unsafe-inline/);
    }
  });

  test('robots.txt keeps the signed-in app out of search results and points to the sitemap', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Disallow: /app/');
    expect(robots).toMatch(/Sitemap: .+\/sitemap\.xml/);
    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.ok()).toBe(true);
    expect(await sitemap.text()).toContain('<loc>');
  });

  test('security.txt names the security contact', async ({ request }) => {
    const response = await request.get('/.well-known/security.txt');
    expect(response.ok()).toBe(true);
    const text = await response.text();
    expect(text).toContain('Contact: mailto:security@dotmedixa.com');
    expect(text).toMatch(/Expires: \d{4}-\d{2}-\d{2}T/);
  });

  test('the web app manifest describes the service accurately', async ({ request }) => {
    const manifest = await (await request.get('/manifest.webmanifest')).json();
    expect(manifest.name).toBe('DOTMEDIXA');
    expect(manifest.description).not.toMatch(/MRI systems/);
    expect(manifest.icons.some((icon: { purpose?: string }) => icon.purpose === 'maskable')).toBe(true);
  });

  test('an unknown address answers 404 with a helpful, unindexed page', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page does not exist.');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expectNoAccessibilityViolations(page);
  });
});
