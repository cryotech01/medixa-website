/** Shared by the live journeys: accounts, emailed links, the authenticator app. */
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { expect, type APIRequestContext, type Page } from '@playwright/test';

import { API_PORT, BACKEND_LOG, CAPTCHA_TOKEN, SITE_ORIGIN } from './settings';

export const API = `http://localhost:${API_PORT}/api/v1`;
export const PASSWORD = 'correct horse battery staple';
export const newEmail = () => `live-${randomUUID().slice(0, 8)}@example.com`;

/**
 * The newest emailed link to `page` in an email that contains `text`, such as the name, which is unique here. The backend
 * prints emails to its log.
 */
export async function emailedLink(text: string, page: string): Promise<string> {
  let link: string | undefined;
  await expect
    .poll(
      () => {
        const emails = readFileSync(BACKEND_LOG, 'utf8').split('DEV EMAIL').slice(1);
        const mine = emails.filter((email) => email.includes(text)).join('\n');
        link = [
          ...mine.matchAll(new RegExp(`${SITE_ORIGIN}${page}\\?(id=[a-f0-9]{24}&)?token=[A-Za-z0-9_-]{43}`, 'g')),
        ].at(-1)?.[0];
        return link;
      },
      { timeout: 10_000 },
    )
    .toBeTruthy();
  return link ?? '';
}

export async function createAccount(request: APIRequestContext) {
  const account = { email: newEmail(), fullName: `Asha ${randomUUID().slice(0, 8)}`, password: PASSWORD };
  const { data: terms } = await (await request.get(`${API}/terms`)).json();
  const response = await request.post(`${API}/auth/register`, {
    data: { ...account, phone: '9876543210', termsVersion: terms.version, captchaToken: CAPTCHA_TOKEN },
  });
  expect(response.status()).toBe(202);
  return account;
}

export async function signIn(page: Page, email: string, password = PASSWORD) {
  await page.getByLabel('Email address').fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

/** Registers, confirms the address and signs in at the API; for journeys that begin after that. */
export async function createConfirmedAccount(request: APIRequestContext) {
  const account = await createAccount(request);
  const token = new URL(await emailedLink(account.fullName, '/verify-email')).searchParams.get('token');
  expect((await request.post(`${API}/auth/email/verify`, { data: { token } })).status()).toBe(200);
  return account;
}

/** A bearer header for calls that prepare a journey. */
export async function bearer(request: APIRequestContext, email: string) {
  const headers = { Origin: SITE_ORIGIN };
  const login = await request.post(`${API}/auth/login`, { headers, data: { email, password: PASSWORD } });
  return { ...headers, Authorization: `Bearer ${(await login.json()).data.accessToken}` };
}

/** Plays the authenticator app, with the backend's own library. */
export function authenticator(otpauthUri: string): { generate(options: { timestamp: number }): string } {
  const backend = path.resolve(process.env.MEDIXA_BACKEND_DIR ?? '../medixa-backend', 'package.json');
  const { URI } = createRequire(backend)('otpauth') as {
    URI: { parse(uri: string): { generate(options: { timestamp: number }): string } };
  };
  return URI.parse(otpauthUri);
}
