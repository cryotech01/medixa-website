import { describe, expect, it, vi } from 'vitest';

import worker from '../../worker/notify';

const site = 'https://dotmedixa.com';

async function send(
  fields: Record<string, string>,
  options: { origin?: string; allowed?: boolean; broken?: boolean } = {},
) {
  const put = vi.fn<(key: string, value: string) => Promise<void>>(async () => {
    if (options.broken) throw new Error('storage is down');
  });
  const env = { EMAILS: { put }, LIMITER: { limit: async () => ({ success: options.allowed ?? true }) } };
  const request = new Request(`${site}/notify`, {
    method: 'POST',
    headers: { Origin: options.origin ?? site },
    body: new URLSearchParams(fields),
  });
  const response = await worker.fetch(request, env);
  expect(response.status).toBe(303);
  return { goesTo: response.headers.get('Location'), saved: put.mock.calls.map(([key]) => key), calls: put.mock.calls };
}

describe('notify me form', () => {
  it('saves the address in lower case with only the date', async () => {
    const { goesTo, calls } = await send({ email: ' Asha@Example.COM ' });
    expect(goesTo).toBe('/#joined');
    expect(calls).toEqual([['asha@example.com', expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/)]]);
  });

  it.each(['', 'asha', 'asha@example', 'a b@example.com', '<b>@example.com', `${'a'.repeat(250)}@example.com`])(
    'refuses %j',
    async (email) => {
      expect(await send({ email })).toMatchObject({ goesTo: '/#invalid', saved: [] });
    },
  );

  it('saves nothing from other websites, after too many tries, or from spam programs', async () => {
    const email = 'asha@example.com';
    expect(await send({ email }, { origin: 'https://other.example' })).toMatchObject({ goesTo: '/#error', saved: [] });
    expect(await send({ email }, { allowed: false })).toMatchObject({ goesTo: '/#error', saved: [] });
    expect(await send({ email, website: 'spam' })).toMatchObject({ goesTo: '/#joined', saved: [] });
  });

  it('says so when saving fails', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect((await send({ email: 'asha@example.com' }, { broken: true })).goesTo).toBe('/#error');
    expect(JSON.stringify(log.mock.calls)).not.toContain('asha');
    log.mockRestore();
  });

  it('sends a visitor who opens /notify back to the page', async () => {
    const env = { EMAILS: { put: vi.fn() }, LIMITER: { limit: vi.fn() } };
    expect((await worker.fetch(new Request(`${site}/notify`), env)).headers.get('Location')).toBe('/');
  });
});
