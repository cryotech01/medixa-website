/**
 * Typed configuration (CLAUDE.md rule 6). The only place that reads environment variables. Next.js replaces
 * `process.env.NEXT_PUBLIC_*` with the build-time value, so each variable is read by its full literal name.
 * A missing or malformed value fails the build instead of shipping a broken site.
 */
export function readOrigin(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`${name} is not set. Copy .env.example to .env.local, or set it in the build environment.`);
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${name} must be an absolute URL, got "${value}".`);
  }
  if (url.pathname !== '/' || url.search || url.hash) {
    throw new Error(`${name} must be an origin only (scheme, host and port), got "${value}".`);
  }
  return url.origin;
}

export const config = {
  /** Public address of this website, used for canonical URLs, the sitemap and sharing cards. */
  siteUrl: readOrigin('NEXT_PUBLIC_SITE_URL', process.env.NEXT_PUBLIC_SITE_URL),
  /** Address of the Medixa API (backend PUBLIC_API_URL). */
  apiUrl: readOrigin('NEXT_PUBLIC_API_URL', process.env.NEXT_PUBLIC_API_URL),
} as const;
