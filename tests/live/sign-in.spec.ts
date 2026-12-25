import { randomUUID } from 'node:crypto';

import { expect, test } from '@playwright/test';

import { API, authenticator, bearer, createAccount, emailedLink, newEmail, PASSWORD, signIn } from './journeys';

test('register, confirm the email, sign in, reload and sign out', async ({ page, context }) => {
  const email = newEmail();
  const fullName = `Asha ${randomUUID().slice(0, 8)}`;

  await page.goto('/register');
  await page.getByLabel('Full name').fill(fullName);
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Mobile number').fill('98765 43210');
  await page.getByRole('textbox', { name: 'Password' }).fill('password12');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Create account' }).click();
  // The backend refuses a common password; its message belongs to the password field.
  await expect(page.getByRole('textbox', { name: 'Password' })).toHaveAccessibleDescription(/too common/);

  await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeFocused();

  const link = await emailedLink(fullName, '/verify-email');
  await page.goto(link);
  await page.getByRole('button', { name: 'Confirm my email address' }).click();
  await expect(page.getByRole('heading', { name: 'Your email address is confirmed' })).toBeVisible();

  await page.goto(link);
  await page.getByRole('button', { name: 'Confirm my email address' }).click();
  await expect(page.getByRole('heading', { name: 'This link no longer works' })).toBeFocused();

  await page.goto('/app');
  await expect(page).toHaveURL('/login');
  await signIn(page, email);
  await expect(page).toHaveURL('/app');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Hello, ${fullName}`);
  await expect(page.getByText('not confirmed yet')).toHaveCount(0);

  // The access token is in memory only (C1), and the refresh cookie is hidden from scripts.
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie])).toEqual([0, 0, '']);
  const cookie = (await context.cookies(`${API}/auth/refresh`)).find(({ name }) => name === 'medixa_rt');
  expect(cookie).toMatchObject({ httpOnly: true, sameSite: 'Strict', path: '/api/v1/auth' });

  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Hello, ${fullName}`);

  // Another tab of the same browser follows the sign-out.
  const otherTab = await context.newPage();
  await otherTab.goto('/app');
  await expect(otherTab.getByRole('heading', { level: 1 })).toHaveText(`Hello, ${fullName}`);
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/login');
  await expect(otherTab).toHaveURL('/login');
  await page.goto('/app');
  await expect(page).toHaveURL('/login');
});

test('two tabs that open the app at the same moment both stay signed in', async ({ page, context, request }) => {
  const account = await createAccount(request);
  await page.goto('/login');
  await signIn(page, account.email);
  await expect(page).toHaveURL('/app');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Hello');
  const second = await context.newPage();
  await Promise.all([page.reload(), second.goto('/app')]);
  for (const tab of [page, second]) {
    await expect(tab.getByRole('heading', { level: 1 })).toHaveText(`Hello, ${account.fullName}`);
  }
});

test('an unconfirmed address can sign in, is told so, and can ask for a new link', async ({ page, request }) => {
  const account = await createAccount(request);
  const first = await emailedLink(account.fullName, '/verify-email');
  await page.goto('/login');
  await signIn(page, account.email);
  await expect(page.getByText('Your email address is not confirmed yet')).toBeVisible();
  await page.getByRole('link', { name: 'Send the link again' }).click();
  await expect(page.getByRole('heading', { name: 'Get a new confirmation link' })).toBeVisible();
  await page.getByLabel('Email address').fill(account.email);
  await page.getByRole('button', { name: 'Send the link' }).click();
  await expect(page.getByRole('status')).toContainText('a new link is on its way');
  await expect.poll(() => emailedLink(account.fullName, '/verify-email')).not.toBe(first);
});

test('a forgotten password is replaced with the emailed link, which works once', async ({ page, request }) => {
  const account = await createAccount(request);
  await page.goto('/login');
  await page.getByRole('link', { name: 'Forgot your password?' }).click();
  await expect(page.getByRole('heading', { name: 'Forgot your password?' })).toBeVisible();
  await page.getByLabel('Email address').fill(account.email);
  await page.getByRole('button', { name: 'Send the link' }).click();
  await expect(page.getByRole('status')).toContainText('If this address has an account');

  const link = await emailedLink(account.fullName, '/reset-password');
  await page.goto(link);
  await page.getByRole('textbox', { name: 'New password' }).fill('password12');
  await page.getByRole('button', { name: 'Save the new password' }).click();
  await expect(page.getByRole('textbox', { name: 'New password' })).toHaveAccessibleDescription(/too common/);
  // A refused password does not use up the link.
  await page.getByRole('textbox', { name: 'New password' }).fill('a brand new passphrase');
  await page.getByRole('button', { name: 'Save the new password' }).click();
  await expect(page.getByRole('heading', { name: 'Your password is changed' })).toBeFocused();

  await page.goto(link);
  await page.getByRole('textbox', { name: 'New password' }).fill('yet another passphrase');
  await page.getByRole('button', { name: 'Save the new password' }).click();
  await expect(page.getByRole('heading', { name: 'This link no longer works' })).toBeVisible();

  await page.goto('/login');
  await signIn(page, account.email);
  await expect(page.getByRole('alert').filter({ hasText: 'not correct' })).toBeVisible();
  await signIn(page, account.email, 'a brand new passphrase');
  await expect(page).toHaveURL('/app');
});

test('after three wrong passwords the security check is asked for, and sign-in still works', async ({
  page,
  request,
}) => {
  const account = await createAccount(request);
  await page.goto('/login');
  const alert = page.getByRole('alert').filter({ hasText: /\S/ });
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const answer = page.waitForResponse(/\/auth\/login$/);
    await signIn(page, account.email, 'not the password');
    await answer;
    await expect(alert).toContainText('not correct');
  }
  await signIn(page, account.email);
  await expect(alert).toContainText('complete the security check');
  await signIn(page, account.email);
  await expect(page).toHaveURL('/app');
});

test('two-factor sign-in with an app code and with a recovery code', async ({ page, request }) => {
  const account = await createAccount(request);
  const headers = await bearer(request, account.email);
  const setup = await request.post(`${API}/auth/mfa/totp/setup`, {
    headers,
    data: { currentPassword: PASSWORD },
  });
  const totp = authenticator((await setup.json()).data.otpauthUri);
  // Each code works once, and one 30-second step early or late is accepted: set-up uses the code of this step, the
  // sign-in below the code of the next.
  const now = Date.now();
  const enabled = await request.post(`${API}/auth/mfa/totp/enable`, {
    headers,
    data: { code: totp.generate({ timestamp: now }) },
  });
  expect(enabled.status()).toBe(200);
  const recoveryCodes: string[] = (await enabled.json()).data.recoveryCodes;

  await page.goto('/login');
  await signIn(page, account.email);
  await expect(page.getByRole('heading', { name: 'Enter your code' })).toBeFocused();
  await page.getByLabel('6-digit code').fill('000000');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'That code is not correct' })).toBeVisible();
  await page.getByLabel('6-digit code').fill(totp.generate({ timestamp: now + 30_000 }));
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL('/app');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL('/login');

  await signIn(page, account.email);
  await page.getByRole('button', { name: 'Use a recovery code instead' }).click();
  await page.getByLabel('Recovery code').fill((recoveryCodes[0] ?? '').toLowerCase());
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText(`You have ${recoveryCodes.length - 1} codes left.`)).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page).toHaveURL('/app');
});

test('leaving a page while the session is being renewed does not lose the session', async ({ page, request }) => {
  const account = await createAccount(request);
  await page.goto('/login');
  await signIn(page, account.email);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Hello, ${account.fullName}`);
  for (let round = 1; round <= 5; round += 1) {
    // Leaves as soon as the API has the request, so the answer arrives after the page is gone.
    const renewal = page.waitForRequest((sent) => sent.url().endsWith('/auth/refresh') && sent.method() === 'POST');
    await page.goto('/app', { waitUntil: 'commit' });
    await renewal;
    await page.goto('/app/account');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Account');
  }
});
