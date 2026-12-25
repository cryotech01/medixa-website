/**
 * Pure functions behind scripts/csp.ts (design D4), kept separate so the unit tests can import them.
 */
import { createHash } from 'node:crypto';

const CHARSET_META = /<meta charSet="utf-8"\s*\/?>/i;
const INLINE_SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

/** Script types the browser runs. Data blocks such as JSON-LD are never run, so they need no hash. */
const EXECUTABLE_TYPE = /^(|text\/javascript|module|application\/javascript)$/i;

/** SHA-256 hashes, in CSP source form, of the inline scripts (those without `src`) in one HTML page. */
export function inlineScriptHashes(html: string): string[] {
  const hashes = new Set<string>();
  for (const match of html.matchAll(INLINE_SCRIPT)) {
    const attributes = match[1] ?? '';
    const body = match[2] ?? '';
    const type = /\btype\s*=\s*"([^"]*)"/i.exec(attributes)?.[1] ?? '';
    if (/\bsrc\s*=/i.test(attributes) || body.length === 0 || !EXECUTABLE_TYPE.test(type.trim())) continue;
    hashes.add(`'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`);
  }
  return [...hashes];
}

/** Cloudflare Web Analytics (design Q5): its script and the address it reports to. */
export const ANALYTICS_SCRIPT_ORIGIN = 'https://static.cloudflareinsights.com';
const ANALYTICS_REPORT_ORIGIN = 'https://cloudflareinsights.com';

/** True when the page includes the Cloudflare Web Analytics beacon (public pages, only when a token is set). */
export function usesAnalytics(html: string): boolean {
  return html.includes(`src="${ANALYTICS_SCRIPT_ORIGIN}/beacon.min.js"`);
}

/** Cloudflare Turnstile (OD-46): its script and the frame it opens. */
const CAPTCHA_ORIGIN = 'https://challenges.cloudflare.com';

/** True when the page has a form with the captcha (src/features/auth/useCaptcha.tsx). */
export function usesCaptcha(html: string): boolean {
  return /<div data-captcha=""/.test(html);
}

/**
 * The policy for one page. `apiOrigin` is the only other origin the site may call; the analytics origins are added
 * only to pages that carry the beacon, and the Turnstile origin only to pages with the captcha. `images` is where uploaded
 * photos come from, given only for the app.
 */
export function buildPolicy(
  scriptHashes: string[],
  apiOrigin: string,
  { analytics = false, captcha = false, images = '' } = {},
): string {
  const captchaScript = captcha ? ` ${CAPTCHA_ORIGIN}` : '';
  const analyticsScript = analytics ? ` ${ANALYTICS_SCRIPT_ORIGIN}` : '';
  const analyticsReport = analytics ? ` ${ANALYTICS_REPORT_ORIGIN}` : '';
  return [
    "default-src 'self'",
    `script-src 'self'${analyticsScript}${captchaScript} ${scriptHashes.join(' ')}`.trim(),
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data:${images && ` ${images}`}`,
    "font-src 'self'",
    `connect-src 'self' ${apiOrigin}${analyticsReport}`,
    captcha ? `frame-src ${CAPTCHA_ORIGIN}` : "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    // No upgrade-insecure-requests: every URL is relative or an explicit https origin in production, HSTS forces
    // HTTPS (public/_headers), and the directive would break the local http test server.
  ].join('; ');
}

/** Returns the page with the policy inserted after <meta charset>. Throws if the page has no such tag. */
export function insertPolicy(html: string, policy: string): string {
  const match = CHARSET_META.exec(html);
  if (!match) throw new Error('No <meta charSet="utf-8"> found: cannot place the Content-Security-Policy.');
  const end = match.index + match[0].length;
  return `${html.slice(0, end)}<meta http-equiv="Content-Security-Policy" content="${policy}"/>${html.slice(end)}`;
}
