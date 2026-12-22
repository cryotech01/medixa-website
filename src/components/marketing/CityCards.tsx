import { ArrowRight, MapPin } from '@phosphor-icons/react/dist/ssr';
import Link from 'next/link';

import { servedCities } from '@/content/cities';

/** One card per served city, plus a card that says where we go next. Grows by itself as cities are added. */
export function CityCards() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-reveal-stagger>
      {servedCities.map((city) => (
        <li key={city.slug}>
          <Link
            href={`/cities/${city.slug}`}
            className="group flex h-full flex-col rounded-lg border border-divider bg-surface p-6 transition-colors duration-(--duration-base) hover:border-primary"
          >
            <span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-primary">
              <MapPin aria-hidden="true" size={18} weight="bold" />
              {city.status === 'live' ? 'Live' : 'Launching'}
            </span>
            <span className="mt-3 text-2xl font-bold text-ink">{city.name}</span>
            <span className="text-sm text-muted">{city.state}</span>
            <span className="mt-5 inline-flex items-center gap-2 font-semibold text-primary">
              {city.name} page
              <ArrowRight
                aria-hidden="true"
                size={18}
                weight="bold"
                className="transition-transform duration-(--duration-fast) group-hover:translate-x-1"
              />
            </span>
          </Link>
        </li>
      ))}
      <li>
        <Link
          href="/cities"
          className="group flex h-full flex-col justify-between rounded-lg border border-dashed border-control-border p-6 transition-colors duration-(--duration-base) hover:border-primary"
        >
          <span>
            <span className="block text-2xl font-bold text-ink">More of India next</span>
            <span className="mt-2 block text-muted">We start in Maharashtra and grow city by city.</span>
          </span>
          <span className="mt-5 inline-flex items-center gap-2 font-semibold text-primary">
            All cities
            <ArrowRight
              aria-hidden="true"
              size={18}
              weight="bold"
              className="transition-transform duration-(--duration-fast) group-hover:translate-x-1"
            />
          </span>
        </Link>
      </li>
    </ul>
  );
}
