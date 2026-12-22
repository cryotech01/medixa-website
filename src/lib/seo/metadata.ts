import type { Metadata } from 'next';

import { site } from '@/content/site';

interface PageSeo {
  /** Short page title; the layout adds " | DOTMEDIXA". */
  title: string;
  /** 120 to 160 characters, written for people (design §4.2). */
  description: string;
  /** Path of the page, for the canonical URL, e.g. "/for-hospitals". */
  path: string;
  /** Pages that must stay out of search results (legal pages before approval, thin city pages). */
  noindex?: boolean;
}

const defaultImage = { url: '/og/default.png', width: 1200, height: 630, alt: site.name };

/**
 * Metadata for one public page. Next.js replaces (does not merge) a parent's `openGraph`, so the shared fields are
 * repeated here.
 */
export function pageMetadata({ title, description, path, noindex = false }: PageSeo): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: site.name,
      locale: 'en_IN',
      url: path,
      title: `${title} | ${site.name}`,
      description,
      images: [defaultImage],
    },
    twitter: { card: 'summary_large_image', title: `${title} | ${site.name}`, description },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
