/**
 * Cities, built to grow across India (owner, 2026-12-22: "we want to work all over India, starting with Pune and
 * Mumbai"). Adding a city is one entry here: its page, the sitemap, the footer, the home page and the structured data
 * follow automatically.
 *
 * - `launching` / `live`: the city gets its own page and appears everywhere.
 * - `planned`: listed under "Coming next" on /cities only, with no page of its own (no thin pages, design §4.2).
 *
 * A city must also exist in the backend's city list (medixa-backend src/config/constants.ts, `backendCode`) before
 * hospitals and engineers there can use the platform. The website never claims a city the backend does not serve.
 *
 * `localDetails` is for real local knowledge from the owner (areas covered, how the coordinator works there, ...).
 * The page shows that section only when it is filled. Nothing here may be invented.
 */
export type CityStatus = 'launching' | 'live' | 'planned';

export interface City {
  slug: string;
  name: string;
  state: string;
  status: CityStatus;
  /** City code in the backend (`PUNE`, `MUMBAI`); required for launching and live cities. */
  backendCode?: string;
  /** One sentence for cards and the page description. */
  summary: string;
  /** Owner-supplied local facts; the section is hidden while empty. */
  localDetails: readonly string[];
}

export const cities: readonly City[] = [
  {
    slug: 'pune',
    name: 'Pune',
    state: 'Maharashtra',
    status: 'launching',
    backendCode: 'PUNE',
    summary:
      'Hospitals and diagnostic centres in Pune post imaging faults; verified engineers in Pune reply with their availability and charge.',
    localDetails: [],
  },
  {
    slug: 'mumbai',
    name: 'Mumbai',
    state: 'Maharashtra',
    status: 'launching',
    backendCode: 'MUMBAI',
    summary:
      'Hospitals and diagnostic centres in Mumbai post imaging faults; verified engineers in Mumbai reply with their availability and charge.',
    localDetails: [],
  },
];

/** Cities with their own page: launching or live. */
export const servedCities = cities.filter((city) => city.status !== 'planned');

/** Cities announced as coming next, without a page. */
export const plannedCities = cities.filter((city) => city.status === 'planned');

export function findServedCity(slug: string): City | undefined {
  return servedCities.find((city) => city.slug === slug);
}

/** "Pune and Mumbai", "Pune, Mumbai and Nagpur". */
export function cityList(list: readonly City[] = servedCities): string {
  const names = list.map((city) => city.name);
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

/**
 * Design Q6: a city page is indexed by search engines only when it carries real local content. Until then it is
 * published (people can open it) but marked noindex and left out of the sitemap, so it never counts as a thin page.
 */
export function isIndexable(city: City): boolean {
  return city.localDetails.length > 0;
}
