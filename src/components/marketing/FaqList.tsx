import { CaretDown } from '@phosphor-icons/react/dist/ssr';

import type { FaqItem } from '@/content/faq';

/**
 * Questions as native <details>: keyboard and screen-reader support with no JavaScript, and every answer is in the
 * HTML for search engines. Opening is animated by CSS where the browser supports it (globals.css).
 */
export function FaqList({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className="divide-y divide-divider border-y border-divider">
      {items.map((item) => (
        <details key={item.question} className="group">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-base font-semibold text-ink hover:text-primary sm:text-lg [&::-webkit-details-marker]:hidden">
            {item.question}
            <CaretDown
              aria-hidden="true"
              size={20}
              weight="bold"
              className="shrink-0 text-primary transition-transform duration-(--duration-base) group-open:rotate-180"
            />
          </summary>
          <p className="max-w-3xl pb-6 pr-8 text-muted">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
