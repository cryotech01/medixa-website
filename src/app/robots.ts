import type { MetadataRoute } from 'next';

import { config } from '@/config';

export const dynamic = 'force-static';

// Signed-in pages are never indexed (security doc 03 §9). `/app$` is the page itself: a plain `/app` would also block
// /apple-touch-icon.png. The sign-in pages carry `noindex`, which a crawler sees only when it may open them.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/app$', '/app/'] }],
    sitemap: `${config.siteUrl}/sitemap.xml`,
  };
}
