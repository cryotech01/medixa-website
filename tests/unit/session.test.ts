import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Session = typeof import('@/lib/session/session');

const user = { id: 'a'.repeat(24), fullName: 'Asha Kulkarni', termsAcceptanceRequired: false };
const json = (status: number, body: unknown) => Response.json(body, { status });
const failure = (status: number, code: string) => json(status, { error: { code, message: code, requestId: 'r-1' } });
const tokens = (accessToken: string) => json(200, { data: { accessToken, expiresIn: 600 } });

let session: Session;
let calls: Request[];
/** Prepared answers per path; the last one repeats. */
let answers: Record<string, (() => Response | Promise<Response>)[]>;

const callsTo = (path: string) => calls.filter(({ url }) => url.endsWith(path));

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.resetModules();
  calls = [];
  answers = {
    '/auth/refresh': [() => tokens('token-1')],
    '/me': [() => json(200, { data: user })],
    '/auth/logout': [() => new Response(null, { status: 204 })],
  };
  vi.stubGlobal('fetch', async (request: Request) => {
    calls.push(request);
    const queue = answers[new URL(request.url).pathname.replace('/api/v1', '')] ?? [];
    const answer = queue.length > 1 ? queue.shift() : queue[0];
    if (!answer) throw new TypeError('no answer');
    return answer();
  });
  session = await import('@/lib/session/session');
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('starting', () => {
  it('gets a token from the cookie, then the account; only /auth calls carry the cookie (C2, C3)', async () => {
    await session.startSession();
    expect(session.getSession()).toEqual({ status: 'signedIn', user });
    const [refresh, me] = calls;
    expect(refresh?.credentials).toBe('include');
    expect(refresh?.headers.get('X-Medixa-Client')).toBe('website');
    expect(me?.credentials).toBe('omit');
    expect(me?.headers.get('X-Medixa-Client')).toBeNull();
    expect(me?.headers.get('Authorization')).toBe('Bearer token-1');
  });

  it.each(['REFRESH_INVALID', 'SESSION_REVOKED'])('is signed out on %s', async (code) => {
    answers['/auth/refresh'] = [() => failure(401, code)];
    await session.startSession();
    expect(session.getSession()).toEqual({ status: 'signedOut' });
  });

  it('tries once more when another tab refreshed at the same moment', async () => {
    answers['/auth/refresh'] = [() => failure(401, 'REFRESH_SUPERSEDED'), () => tokens('token-2')];
    const started = session.startSession();
    // The short wait for the other refresh.
    await vi.advanceTimersByTimeAsync(500);
    await started;
    expect(session.getSession().status).toBe('signedIn');
    expect(callsTo('/auth/refresh')).toHaveLength(2);
  });

  it.each([
    ['no network', () => Promise.reject(new TypeError('failed'))],
    ['a server error', () => failure(503, 'SERVICE_UNAVAILABLE')],
    ['a rate limit', () => failure(429, 'RATE_LIMITED')],
    ['two superseded refreshes', () => failure(401, 'REFRESH_SUPERSEDED')],
  ])('never takes %s for a sign-out', async (_name, answer) => {
    answers['/auth/refresh'] = [answer];
    const started = session.startSession();
    await vi.advanceTimersByTimeAsync(500);
    await started;
    expect(session.getSession()).toEqual({ status: 'unavailable' });
  });
});

describe('calls while signed in', () => {
  it('refreshes once for several calls with an expired token, and repeats them', async () => {
    await session.startSession();
    calls = [];
    answers['/auth/refresh'] = [() => tokens('token-2')];
    vi.stubGlobal('fetch', async (request: Request) => {
      calls.push(request);
      if (request.url.endsWith('/auth/refresh')) return tokens('token-2');
      const fresh = request.headers.get('Authorization') === 'Bearer token-2';
      return fresh ? json(200, { data: user }) : failure(401, 'TOKEN_EXPIRED');
    });
    const results = await Promise.all([
      session.api.GET('/api/v1/me'),
      session.api.GET('/api/v1/me'),
      session.api.GET('/api/v1/me'),
    ]);
    expect(results.map(({ response }) => response.status)).toEqual([200, 200, 200]);
    expect(callsTo('/auth/refresh')).toHaveLength(1);
  });

  it('repeats a request with its body', async () => {
    await session.startSession();
    const bodies: string[] = [];
    answers['/me/terms-acceptance'] = [() => failure(401, 'TOKEN_EXPIRED'), () => json(200, { data: user })];
    const inner = globalThis.fetch as unknown as (request: Request) => Promise<Response>;
    vi.stubGlobal('fetch', async (request: Request) => {
      if (request.url.endsWith('/terms-acceptance')) bodies.push(await request.clone().text());
      return inner(request);
    });
    await session.api.POST('/api/v1/me/terms-acceptance', { body: { version: '2026-11' } });
    expect(bodies).toEqual(['{"version":"2026-11"}', '{"version":"2026-11"}']);
  });

  it('ends on TOKEN_INVALID', async () => {
    await session.startSession();
    answers['/me'] = [() => failure(401, 'TOKEN_INVALID')];
    await session.api.GET('/api/v1/me');
    expect(session.getSession()).toEqual({ status: 'signedOut' });
  });

  it('asks for the terms when any call says so (C10)', async () => {
    await session.startSession();
    answers['/me/contexts'] = [() => failure(403, 'TERMS_ACCEPTANCE_REQUIRED')];
    await session.api.GET('/api/v1/me/contexts');
    expect(session.getSession()).toEqual({ status: 'signedIn', user: { ...user, termsAcceptanceRequired: true } });
  });

  it('refreshes a minute before the token expires', async () => {
    await session.startSession();
    await vi.advanceTimersByTimeAsync(539_000);
    expect(callsTo('/auth/refresh')).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1_000);
    expect(callsTo('/auth/refresh')).toHaveLength(2);
  });
});

describe('signing out', () => {
  it('forgets the token and stops refreshing', async () => {
    await session.startSession();
    await session.signOut();
    expect(session.getSession()).toEqual({ status: 'signedOut' });
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect(callsTo('/auth/refresh')).toHaveLength(1);
  });

  it('does not claim a sign-out that did not reach the API', async () => {
    await session.startSession();
    answers['/auth/logout'] = [() => Promise.reject(new TypeError('failed'))];
    await expect(session.signOut()).rejects.toMatchObject({ code: 'NETWORK' });
    expect(session.getSession().status).toBe('signedIn');
  });
});

describe('changes that replace the tokens', () => {
  const change = () => session.withNewTokens(async () => ({ data: { accessToken: 'token-2', expiresIn: 600 } }));

  it('goes on with the new token, and refreshes on its schedule', async () => {
    await session.startSession();
    await vi.advanceTimersByTimeAsync(300_000);
    await change();
    await session.api.GET('/api/v1/me');
    expect(calls.at(-1)?.headers.get('Authorization')).toBe('Bearer token-2');
    await vi.advanceTimersByTimeAsync(539_000);
    expect(callsTo('/auth/refresh')).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1_000);
    expect(callsTo('/auth/refresh')).toHaveLength(2);
  });

  it('keeps the old token when the change is refused', async () => {
    await session.startSession();
    await expect(session.withNewTokens(() => Promise.reject(new Error('refused')))).rejects.toThrow('refused');
    await session.api.GET('/api/v1/me');
    expect(calls.at(-1)?.headers.get('Authorization')).toBe('Bearer token-1');
  });

  it('signs out everywhere only when the API did', async () => {
    await session.startSession();
    answers['/auth/logout-all'] = [
      () => Promise.reject(new TypeError('failed')),
      () => new Response(null, { status: 204 }),
    ];
    await expect(session.signOutEverywhere()).rejects.toMatchObject({ code: 'NETWORK' });
    expect(session.getSession().status).toBe('signedIn');
    await session.signOutEverywhere();
    expect(session.getSession()).toEqual({ status: 'signedOut' });
  });
});
