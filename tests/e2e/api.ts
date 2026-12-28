import type { Page, Request } from '@playwright/test';

import { API_ORIGIN } from './fixtures';

export interface Answer {
  status?: number;
  data?: unknown;
  meta?: unknown;
  /** An error code; the body then has the shape of the API standards §2. */
  error?: string;
  details?: { path: string; message: string }[];
  headers?: Record<string, string>;
  /** No answer at all, as without a network. */
  offline?: boolean;
}

export const user = {
  id: 'a'.repeat(24),
  medixaId: 'MX-7K3Q-9XAB',
  fullName: 'Asha Kulkarni',
  email: 'asha@example.com',
  phone: '+919876543210',
  emailVerified: true,
  phoneConfirmed: false,
  twoFactorEnabled: false,
  termsAcceptanceRequired: false,
  status: 'ACTIVE',
  photo: null,
  createdAt: '2026-12-25T05:00:00.000Z',
};

/**
 * Prepared answers of the API, so these tests need no backend (tests/live uses the real one). Several answers for one
 * call are given in order, and the last one repeats. Returns the requests that arrived.
 */
export async function prepareApi(page: Page, answers: Record<string, Answer | Answer[]>): Promise<Request[]> {
  const requests: Request[] = [];
  const queues = new Map(Object.entries(answers).map(([call, answer]) => [call, [answer].flat()]));
  await page.route(`${API_ORIGIN}/**`, async (route) => {
    const request = route.request();
    const cors = {
      'Access-Control-Allow-Origin': (await request.headerValue('origin')) ?? '*',
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Medixa-Client',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE',
      'Access-Control-Expose-Headers': 'X-Request-Id, Retry-After',
    };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    requests.push(request);
    const call = `${request.method()} ${new URL(request.url()).pathname.replace('/api/v1', '')}`;
    const queue = queues.get(call) ?? [];
    const answer = queue.length > 1 ? queue.shift() : queue[0];
    if (!answer) throw new Error(`No answer prepared for ${call}`);
    if (answer.offline) return route.abort('internetdisconnected');
    const { error, details, data, meta, headers } = answer;
    const status = answer.status ?? (error ? 400 : data === undefined ? 204 : 200);
    const body = error ? { error: { code: error, message: error, details, requestId: 'req-1' } } : { data, meta };
    return route.fulfill({
      status,
      headers: { ...cors, ...headers },
      ...(status === 204 ? {} : { contentType: 'application/json', body: JSON.stringify(body) }),
    });
  });
  return requests;
}

export const signedIn = {
  'POST /auth/refresh': { data: { accessToken: 'access-token', expiresIn: 600 } },
  'GET /me': { data: user },
  'GET /me/contexts': { data: [] },
  'GET /me/invitations': { data: [] },
  'GET /professional/profile': { status: 404, error: 'NOT_FOUND' },
  'GET /me/notifications/unread-count': {
    data: { total: 0, byContext: [] as { type: string; organizationId: string | null; unread: number }[] },
  },
};
