import type { MetadataRoute } from 'next';

import { config } from '@/config';

export const dynamic = 'force-static';

// Signed-in pages are never indexed (security doc 03 §9). The app and auth paths are added here as they are built.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/app/'] }],
    sitemap: `${config.siteUrl}/sitemap.xml`,
  };
}
