import type { MetadataRoute } from 'next';

import { config } from '@/config';
import { isIndexable, servedCities } from '@/content/cities';

export const dynamic = 'force-static';

// Indexable public pages only. Legal pages (noindex until approved, OD-23) and city pages without local content
// (design Q6) are left out; app pages never appear (C9).
const publicPaths = [
  '/',
  '/for-hospitals',
  '/for-engineers',
  '/how-it-works',
  '/verification',
  '/faq',
  '/cities',
  '/about',
  '/contact',
  '/security',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const cityPaths = servedCities.filter(isIndexable).map((city) => `/cities/${city.slug}`);
  return [...publicPaths, ...cityPaths].map((path) => ({ url: new URL(path, config.siteUrl).toString() }));
}
