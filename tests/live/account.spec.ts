import path from 'node:path';

import { expect, test } from '@playwright/test';

import {
  API,
  authenticator,
  bearer,
  createAccount,
  createConfirmedAccount,
  emailedLink,
  newEmail,
  PASSWORD,
  signIn,
} from './journeys';

/** The account area (slice W3) against the real backend. */

test('photo, name, mobile number, and a new email address through its emailed link', async ({ page, request }) => {
  const account = await createConfirmedAccount(request);
  await page.goto('/login');
  await signIn(page, account.email);
  await expect(page).toHaveURL('/app');
  await page.getByRole('link', { name: 'Account', exact: true }).click();

  await page.getByLabel('Add a photo').setInputFiles(path.resolve('public/apple-touch-icon.png'));
  // Uploaded, prepared by the backend, and really shown: the security policy lets it through.
  const photo = page.getByRole('region', { name: 'Profile photo' }).locator('img');
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Remove' }).click();
  await page.getByRole('button', { name: 'Remove it' }).click();
  await expect(page.getByText('Add a photo')).toBeVisible();

  await page.getByRole('button', { name: 'Change mobile number' }).click();
  await page.getByLabel('New mobile number').fill('91234 56789');
  await page.getByRole('textbox', { name: 'Current password' }).fill('not the password');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('textbox', { name: 'Current password' })).toHaveAccessibleDescription(/not correct/);
  await page.getByRole('textbox', { name: 'Current password' }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('+919123456789')).toBeVisible();

  const email = newEmail();
  await page.getByRole('button', { name: 'Change email address' }).click();
  await page.getByLabel('New email address').fill(email);
  await page.getByRole('textbox', { name: 'Current password' }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Send the link' }).click();
  await expect(page.getByText(`Check ${email}`)).toBeVisible();
  await page.goto(await emailedLink(account.fullName, '/confirm-email-change'));
  await page.getByRole('button', { name: 'Confirm the new address' }).click();
  await expect(page.getByRole('heading', { name: 'Your email address is changed' })).toBeFocused();
  await page.getByRole('link', { name: 'Continue to your account' }).click();
  await expect(page.getByText(email)).toBeVisible();

  await page.getByRole('button', { name: 'Change name' }).click();
  await page.getByLabel('Full name').fill('Asha Rao');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Your name is changed.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('main').getByText('Asha Rao')).toBeVisible();
});

test('two-factor sign-in on and off, a new password, devices, and signing out everywhere', async ({
  page,
  context,
  request,
}) => {
  const account = await createConfirmedAccount(request);
  await page.goto('/login');
  await signIn(page, account.email);
  await expect(page).toHaveURL('/app');
  await page.getByRole('link', { name: 'Security', exact: true }).click();

  await page.getByRole('button', { name: 'Turn on two-factor sign-in' }).click();
  await page.getByRole('textbox', { name: 'Current password' }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Continue' }).click();
  const uri = await page.getByRole('link', { name: 'Open my authenticator app' }).getAttribute('href');
  await page.getByLabel('6-digit code').fill(authenticator(uri ?? '').generate({ timestamp: Date.now() }));
  await page.getByRole('button', { name: 'Turn on', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Save your recovery codes now' })).toBeFocused();
  const codes = await page.getByRole('region', { name: 'Two-factor sign-in' }).getByRole('listitem').allTextContents();
  expect(codes).toHaveLength(10);
  await page.getByRole('button', { name: 'I have saved them' }).click();

  // The tokens given with that change work, also after a reload.
  await page.reload();
  await page.getByRole('button', { name: 'Change password' }).click();
  await page.getByRole('textbox', { name: 'Current password' }).fill(PASSWORD);
  await page.getByLabel('Code', { exact: true }).fill(codes[0] ?? '');
  await page.getByRole('textbox', { name: 'New password' }).fill('a brand new passphrase');
  await page.getByRole('button', { name: 'Change the password' }).click();
  await expect(page.getByText('Your password is changed.')).toBeVisible();

  await page.getByRole('button', { name: 'Turn off two-factor sign-in' }).click();
  await page.getByRole('textbox', { name: 'Current password' }).fill('a brand new passphrase');
  await page.getByLabel('Code', { exact: true }).fill(codes[1] ?? '');
  await page.getByRole('button', { name: 'Turn off two-factor sign-in', exact: true }).last().click();
  await expect(page.getByRole('button', { name: 'Turn on two-factor sign-in' })).toBeVisible();

  const otherTab = await context.newPage();
  await otherTab.goto('/app/security');
  await expect(otherTab.getByText('This device')).toBeVisible();
  await page.getByRole('button', { name: 'Sign out everywhere' }).click();
  await page.getByRole('button', { name: 'Sign out everywhere' }).click();
  await expect(page).toHaveURL('/login');
  await expect(otherTab).toHaveURL('/login');
});

test('an invited person accepts, and works for the organization from then on', async ({ page, request }) => {
  const admin = await createConfirmedAccount(request);
  const headers = await bearer(request, admin.email);
  const name = `Sahyadri ${admin.fullName}`;
  const created = await request.post(`${API}/organizations`, {
    headers,
    data: {
      type: 'HOSPITAL',
      name,
      address: { line1: '12, Karve Road', locality: 'Erandwane', city: 'PUNE', pincode: '411004' },
    },
  });
  expect(created.status()).toBe(201);
  const organizationId: string = (await created.json()).data.organization.id;
  const invited = await createAccount(request);
  const verification = await emailedLink(invited.fullName, '/verify-email');
  const sent = await request.post(`${API}/organizations/${organizationId}/invitations`, {
    headers,
    data: { email: invited.email, role: 'ORG_STAFF' },
  });
  expect(sent.status()).toBe(201);

  const link = await emailedLink(`invited you to join ${name}`, '/invitations');
  await page.goto(link);
  await page.getByRole('main').getByRole('link', { name: 'Sign in' }).click();
  await signIn(page, invited.email);
  await expect(page).toHaveURL('/app');
  await page.goto(link);
  await expect(page.getByRole('heading', { name: 'Confirm your email address first' })).toBeVisible();
  await page.goto(verification);
  await page.getByRole('button', { name: 'Confirm my email address' }).click();
  await expect(page.getByRole('heading', { name: 'Your email address is confirmed' })).toBeVisible();

  await page.goto(link);
  await page.getByRole('button', { name: 'Accept and join' }).click();
  await page.getByRole('link', { name: 'Continue' }).click();
  await expect(page).toHaveURL(`/app?org=${organizationId}`);
  const choices = page.getByRole('region', { name: 'Where you work' }).getByRole('link');
  await expect(choices.filter({ hasText: name })).toHaveAttribute('aria-current', 'true');
  await choices.filter({ hasText: 'Personal account' }).click();
  await expect(page).toHaveURL('/app');

  await page.goto(link);
  await expect(page.getByRole('heading', { name: 'This invitation cannot be used' })).toBeVisible();
});
