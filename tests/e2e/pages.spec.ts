import { expect, expectNoAccessibilityViolations, expectNoHorizontalOverflow, test } from './fixtures';

/**
 * Every public page (design §4.1): one <h1>, its own title, description and canonical URL, the right robots rule,
 * valid structured data, no accessibility problems and no sideways scrolling, on phone, iPhone and desktop.
 */
const pages = [
  { path: '/for-hospitals', jsonLd: ['BreadcrumbList', 'Service'] },
  { path: '/for-engineers', jsonLd: ['BreadcrumbList', 'Service'] },
  { path: '/how-it-works', jsonLd: ['BreadcrumbList'] },
  { path: '/verification', jsonLd: ['BreadcrumbList'] },
  { path: '/faq', jsonLd: ['BreadcrumbList', 'FAQPage'] },
  { path: '/cities', jsonLd: ['BreadcrumbList'] },
  { path: '/cities/pune', jsonLd: ['BreadcrumbList', 'Service'], noindex: true },
  { path: '/cities/mumbai', jsonLd: ['BreadcrumbList', 'Service'], noindex: true },
  { path: '/about', jsonLd: ['BreadcrumbList'] },
  { path: '/contact', jsonLd: ['BreadcrumbList'] },
  { path: '/security', jsonLd: ['BreadcrumbList'] },
  { path: '/terms', jsonLd: ['BreadcrumbList'], noindex: true },
  { path: '/privacy', jsonLd: ['BreadcrumbList'], noindex: true },
];

for (const { path, jsonLd, noindex = false } of pages) {
  test.describe(path, () => {
    test.beforeEach(async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
    });

    test('has one main heading, its own title, description and canonical URL', async ({ page }) => {
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(page).toHaveTitle(/ \| DOTMEDIXA$/);
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description?.length ?? 0).toBeGreaterThan(70);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${path}$`));
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', new RegExp(`${path}$`));
    });

    test(noindex ? 'is kept out of search results' : 'may be indexed', async ({ page }) => {
      const robots = page.locator('meta[name="robots"]');
      if (noindex) await expect(robots).toHaveAttribute('content', /noindex/);
      else await expect(robots).toHaveCount(0);
    });

    test('has valid structured data', async ({ page }) => {
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      const types = blocks.flatMap((block) =>
        [JSON.parse(block)].flat().map((item: { '@type': string }) => item['@type']),
      );
      expect(types.sort()).toEqual([...jsonLd].sort());
    });

    test('opens on the light page hero and ends with three related pages (UI brief §7)', async ({ page }) => {
      const heroColour = await page
        .getByRole('heading', { level: 1 })
        .evaluate((heading) => getComputedStyle(heading.closest('section') ?? heading).backgroundColor);
      // The light Medical Blue tint; the bold blue band belongs to the home page alone (UI brief §7.3).
      expect(heroColour).toBe('rgb(232, 241, 248)');
      const related = page.getByRole('region', { name: 'Where to go next.' });
      const links = related.getByRole('link');
      await expect(links).toHaveCount(3);
      const hrefs = await links.evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href')));
      expect(hrefs, 'a page never links to itself').not.toContain(path);
    });

    test('has no detectable accessibility problems and fits the screen', async ({ page }) => {
      await expectNoAccessibilityViolations(page);
      await expectNoHorizontalOverflow(page);
    });
  });
}

test('the sitemap lists exactly the indexable pages, and each one answers', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1] ?? '').pathname);
  expect(paths.sort()).toEqual(
    [
      '/',
      '/about',
      '/cities',
      '/contact',
      '/faq',
      '/for-engineers',
      '/for-hospitals',
      '/how-it-works',
      '/security',
      '/verification',
    ].sort(),
  );
  for (const path of paths) {
    const html = await (await request.get(path)).text();
    expect(html, path).not.toContain('noindex');
  }
});

test('every link on the public pages leads to a page that exists', async ({ page, request }) => {
  const checked = new Set<string>();
  for (const start of ['/', '/faq', '/cities']) {
    await page.goto(start);
    const hrefs = await page
      .locator('a[href^="/"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
    for (const href of hrefs) {
      const path = href.split('#')[0] ?? '';
      if (checked.has(path)) continue;
      checked.add(path);
      expect((await request.get(path)).status(), path).toBe(200);
    }
  }
  expect(checked.size).toBeGreaterThanOrEqual(14);
});
