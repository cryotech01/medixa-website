/**
 * The signed-in session of one browser tab (design §2, C1–C3, C10). The access token lives only in this module's
 * memory. It comes from the refresh cookie, which scripts cannot read. Used by the pages under /app only: the sign-in
 * pages hold no token, and open /app as a new page once the cookie is set.
 */
import { call, createApi, publicApi, sendRequest } from '../api/client';
import { ApiError } from '../api/errors';
import type { paths } from '../api/schema';

export type User = paths['/api/v1/me']['get']['responses'][200]['content']['application/json']['data'];

export type SessionState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  /** The API could not be reached, so we do not know. Never treated as signed out. */
  | { status: 'unavailable' }
  | { status: 'signedIn'; user: User };

const LOADING: SessionState = { status: 'loading' };
const REFRESH_BEFORE_EXPIRY_SECONDS = 60;
const SUPERSEDED_WAIT_MS = 500;
/** The two calls that use the cookie document this header as required (auth doc §4.4). */
const FROM_WEBSITE = { params: { header: { 'X-Medixa-Client': 'website' as const } } };

let state: SessionState = LOADING;
let accessToken: string | undefined;
let refreshTimer: ReturnType<typeof setTimeout> | undefined;
let refreshing: Promise<void> | undefined;
/** Open while this tab follows the others. Announcing on it never reaches this tab itself. */
let followed: BroadcastChannel | undefined;
const listeners = new Set<() => void>();

export const getSession = () => state;
export const getServerSession = () => LOADING;

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setState(next: SessionState): void {
  state = next;
  listeners.forEach((listener) => listener());
}

function forgetToken(): void {
  accessToken = undefined;
  clearTimeout(refreshTimer);
}

function end(): void {
  forgetToken();
  setState({ status: 'signedOut' });
}

interface Tokens {
  accessToken: string;
  expiresIn: number;
}

function keepToken({ accessToken: token, expiresIn }: Tokens): void {
  accessToken = token;
  clearTimeout(refreshTimer);
  const seconds = Math.max(expiresIn - REFRESH_BEFORE_EXPIRY_SECONDS, 1);
  // A failure here is not shown: the next call meets an expired token and refreshes again.
  refreshTimer = setTimeout(() => void refresh().catch(() => undefined), seconds * 1000);
}

/**
 * Two refreshes at the same moment are normal (two tabs, or a page left while it refreshed): the second one waits for the
 * new cookie of the first and tries once more (C2).
 */
async function requestToken(mayRetry = true): Promise<void> {
  try {
    const { data } = await call(publicApi.POST('/api/v1/auth/refresh', FROM_WEBSITE));
    keepToken(data);
  } catch (error) {
    if (error instanceof ApiError && error.code === 'REFRESH_SUPERSEDED') {
      if (mayRetry) {
        await new Promise((resolve) => setTimeout(resolve, SUPERSEDED_WAIT_MS));
        return requestToken(false);
      }
    } else if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      end();
    }
    throw error;
  }
}

/** One refresh at a time, however many calls ask for it. */
function refresh(): Promise<void> {
  refreshing ??= requestToken().finally(() => {
    refreshing = undefined;
  });
  return refreshing;
}

async function errorCode(response: Response): Promise<unknown> {
  const body = (await response
    .clone()
    .json()
    .catch(() => undefined)) as { error?: { code?: unknown } } | undefined;
  return body?.error?.code;
}

async function sendSignedIn(request: Request): Promise<Response> {
  const again = request.clone();
  if (!accessToken) await refresh();
  const usedToken = accessToken;
  const response = await sendRequest(request, usedToken);
  if (response.status !== 401 && response.status !== 403) return response;

  const code = await errorCode(response);
  if (code === 'TOKEN_EXPIRED') {
    // Another call may have refreshed in the meantime.
    if (accessToken === usedToken) await refresh();
    return sendRequest(again, accessToken);
  }
  if (code === 'TOKEN_INVALID' || code === 'AUTH_REQUIRED') end();
  if (code === 'TERMS_ACCEPTANCE_REQUIRED' && state.status === 'signedIn') {
    updateUser({ ...state.user, termsAcceptanceRequired: true });
  }
  return response;
}

/** For calls of a signed-in person: adds the token, and refreshes it once when it has expired. */
export const api = createApi(sendSignedIn);

/** Shows a newer copy of the person's own account, as the API returned it. */
export function updateUser(user: User): void {
  setState({ status: 'signedIn', user });
}

/** Finds out who is signed in. Called when a page under /app opens, and by "Try again". */
export async function startSession(): Promise<void> {
  forgetToken();
  setState(LOADING);
  try {
    await refresh();
    const { data } = await call(api.GET('/api/v1/me'));
    updateUser(data);
  } catch {
    // `end` may have run meanwhile, which TypeScript cannot see.
    if ((state as SessionState).status !== 'signedOut') setState({ status: 'unavailable' });
  }
}

/** Tells the other tabs that someone signed in or out here, so none keeps showing another person's account. */
export function announceSessionChange(): void {
  const channel = followed ?? new BroadcastChannel('medixa-session');
  channel.postMessage('changed');
  if (channel !== followed) channel.close();
}

/** Starts again whenever another tab signs in or out. Returns the function that stops listening. */
export function followOtherTabs(): () => void {
  const channel = new BroadcastChannel('medixa-session');
  channel.onmessage = () => void startSession();
  followed = channel;
  return () => {
    channel.close();
    if (followed === channel) followed = undefined;
  };
}

/** Signs this device out. Throws when the API cannot be reached: the cookie then still works, so we must not claim it. */
export async function signOut(): Promise<void> {
  // A refresh that ends after the sign-out would set the cookie again.
  await refreshing?.catch(() => undefined);
  await call(publicApi.POST('/api/v1/auth/logout', FROM_WEBSITE));
  end();
  announceSessionChange();
}

/**
 * For changes that sign out every other device and give this one new tokens (password, two-factor, email address).
 * The other tabs of this browser share the new cookie, so they start again with it.
 */
export async function withNewTokens<T extends Tokens>(change: () => Promise<{ data: T }>): Promise<T> {
  // A refresh in the middle of the change would arrive with a cookie that no longer works.
  await refreshing?.catch(() => undefined);
  const { data } = await change();
  keepToken(data);
  announceSessionChange();
  return data;
}

/** Signs out every device, this one included. */
export async function signOutEverywhere(): Promise<void> {
  await refreshing?.catch(() => undefined);
  await call(api.POST('/api/v1/auth/logout-all'));
  end();
  announceSessionChange();
}
