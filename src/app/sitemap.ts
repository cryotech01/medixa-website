import type { MetadataRoute } from 'next';

import { config } from '@/config';

export const dynamic = 'force-static';

// Public pages only. Each public page is added here in the slice that builds it.
const publicPaths = ['/'];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map((path) => ({ url: new URL(path, config.siteUrl).toString() }));
}
