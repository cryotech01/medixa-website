import { beforeAll, describe, expect, it, vi } from 'vitest';

let readOrigin: (name: string, value: string | undefined) => string;

beforeAll(async () => {
  // src/config.ts reads the environment when it loads; give it valid values so the import succeeds.
  vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://dotmedixa.com');
  vi.stubEnv('NEXT_PUBLIC_API_URL', 'https://api.dotmedixa.com');
  ({ readOrigin } = await import('@/config'));
});

describe('readOrigin', () => {
  it('accepts an origin and normalises a trailing slash', () => {
    expect(readOrigin('X', 'https://api.dotmedixa.com/')).toBe('https://api.dotmedixa.com');
    expect(readOrigin('X', 'http://localhost:4000')).toBe('http://localhost:4000');
  });

  it('fails when the variable is missing', () => {
    expect(() => readOrigin('NEXT_PUBLIC_API_URL', undefined)).toThrow(/NEXT_PUBLIC_API_URL is not set/);
    expect(() => readOrigin('NEXT_PUBLIC_API_URL', '')).toThrow(/is not set/);
  });

  it('fails on a value that is not an absolute URL', () => {
    expect(() => readOrigin('X', 'api.dotmedixa.com')).toThrow(/absolute URL/);
  });

  it('fails on a path, query or fragment', () => {
    expect(() => readOrigin('X', 'https://dotmedixa.com/api')).toThrow(/origin only/);
    expect(() => readOrigin('X', 'https://dotmedixa.com/?a=1')).toThrow(/origin only/);
  });
});

describe('readAnalyticsToken', () => {
  it('is optional and accepts a Cloudflare token', async () => {
    const { readAnalyticsToken } = await import('@/config');
    expect(readAnalyticsToken(undefined)).toBeUndefined();
    expect(readAnalyticsToken('')).toBeUndefined();
    expect(readAnalyticsToken('0123456789abcdef0123456789abcdef')).toBe('0123456789abcdef0123456789abcdef');
  });

  it('rejects anything else, so no markup can be injected through it', async () => {
    const { readAnalyticsToken } = await import('@/config');
    expect(() => readAnalyticsToken('abc')).toThrow(/32-character token/);
    expect(() => readAnalyticsToken('0123456789abcdef0123456789abcde"')).toThrow();
  });
});

describe('readCaptcha', () => {
  const siteKey = '0x4AAAAAAAexample_example';

  it('uses the Turnstile site key when there is one', async () => {
    const { readCaptcha } = await import('@/config');
    expect(readCaptcha(siteKey, 'dev', 'http://localhost:4000')).toEqual({ kind: 'turnstile', siteKey });
    expect(readCaptcha('', '', 'https://api.dotmedixa.com')).toBeUndefined();
    expect(() => readCaptcha('key', undefined, 'https://api.dotmedixa.com')).toThrow(/site key/);
  });

  it('accepts the test token only with a local API', async () => {
    const { readCaptcha } = await import('@/config');
    expect(readCaptcha(undefined, 'dev', 'http://localhost:4000')).toEqual({ kind: 'test', token: 'dev' });
    expect(() => readCaptcha(undefined, 'dev', 'https://api.dotmedixa.com')).toThrow(/localhost/);
  });
});
