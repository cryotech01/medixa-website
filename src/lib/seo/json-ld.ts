/**
 * Structured data (schema.org JSON-LD, design §4.2). Only facts that are true: no ratings, prices, addresses or
 * phone numbers that do not exist.
 */
import type { City } from '@/content/cities';
import type { FaqItem } from '@/content/faq';
import { site } from '@/content/site';

type JsonLd = Record<string, unknown>;

const absolute = (siteUrl: string, path: string) => new URL(path, siteUrl).toString();

export function organizationJsonLd(siteUrl: string, served: readonly City[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': absolute(siteUrl, '/#organization'),
    name: site.name,
    legalName: site.legalName,
    url: absolute(siteUrl, '/'),
    logo: absolute(siteUrl, '/icon-512.png'),
    email: site.supportEmail,
    description: site.description,
    areaServed: served.map((city) => ({ '@type': 'City', name: city.name })),
  };
}

export function websiteJsonLd(siteUrl: string): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': absolute(siteUrl, '/#website'),
    name: site.name,
    url: absolute(siteUrl, '/'),
    inLanguage: 'en-IN',
    publisher: { '@id': absolute(siteUrl, '/#organization') },
  };
}

export function serviceJsonLd(
  siteUrl: string,
  service: { name: string; description: string; path: string; audience: string },
  served: readonly City[],
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.description,
    url: absolute(siteUrl, service.path),
    serviceType: 'Medical imaging equipment service marketplace',
    provider: { '@id': absolute(siteUrl, '/#organization') },
    audience: { '@type': 'Audience', audienceType: service.audience },
    areaServed: served.map((city) => ({ '@type': 'City', name: city.name })),
  };
}

export function faqJsonLd(items: readonly FaqItem[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(siteUrl: string, crumbs: readonly Crumb[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absolute(siteUrl, crumb.path),
    })),
  };
}

/**
 * Serializes for a <script type="application/ld+json"> block. `<` is escaped so a value can never close the script
 * element.
 */
export function serializeJsonLd(data: JsonLd | readonly JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
