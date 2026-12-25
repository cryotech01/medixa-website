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

/**
 * Cloudflare Web Analytics site token (design Q5: public pages only, no cookies). Optional: when it is not set, no
 * analytics script is added and the CSP stays first-party only.
 */
export function readAnalyticsToken(value: string | undefined): string | undefined {
  if (!value) return undefined;
  if (!/^[a-f0-9]{32}$/.test(value)) {
    throw new Error('NEXT_PUBLIC_CF_ANALYTICS_TOKEN must be the 32-character token from Cloudflare Web Analytics.');
  }
  return value;
}

export const analyticsToken = readAnalyticsToken(process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN);

/**
 * The check against automated sign-ups (OD-46). Real environments use the Cloudflare Turnstile site key. A local
 * backend accepts a fixed test token instead, which is refused here for any other API address. With neither value the
 * forms that need the check say that they are not available.
 */
export type Captcha = { kind: 'turnstile'; siteKey: string } | { kind: 'test'; token: string };

export function readCaptcha(
  siteKey: string | undefined,
  testToken: string | undefined,
  apiUrl: string,
): Captcha | undefined {
  if (siteKey) {
    if (!/^[0-9]x[A-Za-z0-9_-]{20,}$/.test(siteKey)) {
      throw new Error('NEXT_PUBLIC_TURNSTILE_SITE_KEY must be the site key from Cloudflare Turnstile.');
    }
    return { kind: 'turnstile', siteKey };
  }
  if (testToken) {
    if (new URL(apiUrl).hostname !== 'localhost') {
      throw new Error('NEXT_PUBLIC_CAPTCHA_TEST_TOKEN works only with an API on localhost.');
    }
    return { kind: 'test', token: testToken };
  }
  return undefined;
}

export const captcha = readCaptcha(
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  process.env.NEXT_PUBLIC_CAPTCHA_TEST_TOKEN,
  config.apiUrl,
);
