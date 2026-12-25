/** The HTTP client (design D8), typed from the backend's API document. */
import createClient from 'openapi-fetch';

import { config } from '@/config';

import { ApiError, toApiError } from './errors';
import type { paths } from './schema';

const AUTH_PATH = '/api/v1/auth/';
const TIMEOUT_MS = 30_000;
/** A 5 MB document takes well over 30 s on a slow mobile connection. */
const UPLOAD_TIMEOUT_MS = 180_000;

/**
 * Sends one request the way the contracts ask (design §2, C3): the refresh cookie and the X-Medixa-Client header go to
 * `/auth/*` only, and an access token goes in the Authorization header.
 */
export function sendRequest(request: Request, accessToken?: string): Promise<Response> {
  const isAuthCall = new URL(request.url).pathname.startsWith(AUTH_PATH);
  const headers = new Headers(request.headers);
  const isUpload = headers.get('Content-Type')?.startsWith('multipart/') ?? false;
  if (isAuthCall) headers.set('X-Medixa-Client', 'website');
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  return fetch(
    new Request(request, {
      headers,
      credentials: isAuthCall ? 'include' : 'omit',
      // Leaving the page must not lose the answer: it carries the new refresh cookie, and the old one no longer works.
      keepalive: isAuthCall,
      signal: AbortSignal.timeout(isUpload ? UPLOAD_TIMEOUT_MS : TIMEOUT_MS),
    }),
  );
}

export function createApi(send: (request: Request) => Promise<Response>) {
  return createClient<paths>({ baseUrl: config.apiUrl, fetch: send });
}

/** For calls made without being signed in. Signed-in calls use `api` from lib/session. */
export const publicApi = createApi((request) => sendRequest(request));

/** Waits for a call and returns its body; every failure, the network included, is thrown as an ApiError. */
export async function call<T>(request: Promise<{ data?: T; error?: unknown; response: Response }>): Promise<T> {
  let result;
  try {
    result = await request;
  } catch (error) {
    throw error instanceof ApiError ? error : new ApiError('NETWORK');
  }
  if (!result.response.ok) throw toApiError(result.error, result.response);
  return result.data as T;
}
