import { createHash } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { buildPolicy, inlineScriptHashes, insertPolicy, usesAnalytics, usesCaptcha } from '../../scripts/csp-policy';

const sha = (text: string) => `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;

describe('inlineScriptHashes', () => {
  it('hashes inline scripts exactly as written, once each', () => {
    const html = '<script>a()</script><script id="x">b()</script><script>a()</script>';
    expect(inlineScriptHashes(html)).toEqual([sha('a()'), sha('b()')]);
  });

  it('ignores external and empty scripts', () => {
    const html = '<script src="/x.js" async=""></script><script></script><script noModule="" src="/y.js"></script>';
    expect(inlineScriptHashes(html)).toEqual([]);
  });

  it('hashes multi-line scripts including their whitespace', () => {
    const body = '\n  self.__next_f.push([1, "x"])\n';
    expect(inlineScriptHashes(`<script>${body}</script>`)).toEqual([sha(body)]);
  });
});

describe('buildPolicy', () => {
  it('allows uploaded photos only where it is told to', () => {
    const images = 'https://files.example.com';
    expect(buildPolicy([], 'https://api.dotmedixa.com')).toContain("img-src 'self' data:;");
    expect(buildPolicy([], 'https://api.dotmedixa.com', { images })).toContain(`img-src 'self' data: ${images};`);
  });

  const policy = buildPolicy([sha('a()')], 'https://api.dotmedixa.com');

  it('allows only the site, the hashed scripts and the API', () => {
    expect(policy).toContain(`script-src 'self' ${sha('a()')}`);
    expect(policy).toContain("connect-src 'self' https://api.dotmedixa.com");
    expect(policy).toContain("default-src 'self'");
  });

  it('never allows inline or evaluated scripts', () => {
    const scriptSource = policy.split('; ').find((directive) => directive.startsWith('script-src')) ?? '';
    expect(scriptSource).not.toContain('unsafe-inline');
    expect(scriptSource).not.toContain('unsafe-eval');
  });

  it('blocks plugins, base-tag hijacking and foreign form targets', () => {
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'none'");
    expect(policy).toContain("form-action 'self'");
  });
});

describe('insertPolicy', () => {
  it('places the policy right after <meta charset>, before any script', () => {
    const html = '<html><head><meta charSet="utf-8"/><script>a()</script></head></html>';
    const result = insertPolicy(html, "default-src 'self'");
    expect(result).toBe(
      `<html><head><meta charSet="utf-8"/><meta http-equiv="Content-Security-Policy" content="default-src 'self'"/><script>a()</script></head></html>`,
    );
  });

  it('refuses a page without <meta charset>', () => {
    expect(() => insertPolicy('<html><head></head></html>', "default-src 'self'")).toThrow(/meta charSet/);
  });
});

describe('data blocks and analytics', () => {
  it('does not hash JSON-LD data blocks, which never run', () => {
    const html = '<script type="application/ld+json">{"a":1}</script><script>run()</script>';
    expect(inlineScriptHashes(html)).toEqual([sha('run()')]);
  });

  it('allows Cloudflare Web Analytics only on pages that carry its beacon', () => {
    const page =
      '<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon="{}"></script>';
    expect(usesAnalytics(page)).toBe(true);
    expect(usesAnalytics('<script src="/_next/static/a.js"></script>')).toBe(false);

    const withAnalytics = buildPolicy([], 'https://api.dotmedixa.com', { analytics: true });
    expect(withAnalytics).toContain("script-src 'self' https://static.cloudflareinsights.com");
    expect(withAnalytics).toContain("connect-src 'self' https://api.dotmedixa.com https://cloudflareinsights.com");

    const without = buildPolicy([], 'https://api.dotmedixa.com');
    expect(without).not.toContain('cloudflareinsights');
  });
});

describe('captcha', () => {
  it('allows Turnstile only on pages with a captcha form', () => {
    expect(usesCaptcha('<form><div data-captcha=""></div></form>')).toBe(true);
    expect(usesCaptcha('<form></form>')).toBe(false);
    const withCaptcha = buildPolicy([], 'https://api.dotmedixa.com', { captcha: true });
    expect(withCaptcha).toContain("script-src 'self' https://challenges.cloudflare.com");
    expect(withCaptcha).toContain('frame-src https://challenges.cloudflare.com');
    const without = buildPolicy([], 'https://api.dotmedixa.com');
    expect(without).not.toContain('challenges.cloudflare.com');
    expect(without).toContain("frame-src 'none'");
  });
});
