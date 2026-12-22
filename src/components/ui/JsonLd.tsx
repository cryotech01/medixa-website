import { serializeJsonLd } from '@/lib/seo/json-ld';

type Data = Parameters<typeof serializeJsonLd>[0];

/** Structured data for search engines. A data block, not a script: the CSP does not need to allow it. */
export function JsonLd({ data }: { data: Data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
