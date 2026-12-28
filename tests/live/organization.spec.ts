import { randomUUID } from 'node:crypto';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import { dayAfter, formatDate } from '../../src/lib/format/dates';

import { API, bearer, createConfirmedAccount, signIn } from './journeys';

/** Organizations, team and verification request (slice W5) against the real backend. The review is the admin app's. */
test('an admin creates a centre, asks for verification, and works with a colleague in the team', async ({
  page,
  browser,
  request,
}) => {
  const admin = await createConfirmedAccount(request);
  const colleague = await createConfirmedAccount(request);
  const name = `Sahyadri ${randomUUID().slice(0, 8)}`;
  await page.goto('/login');
  await signIn(page, admin.email);
  await page.getByRole('link', { name: 'Add a hospital or centre' }).click();
  await page.getByRole('radio', { name: 'Diagnostic centre' }).check();
  await page.getByLabel('Name', { exact: true }).fill(name);
  await page.getByLabel('Building and street').fill('12, Karve Road');
  await page.getByLabel('Area').fill('Erandwane');
  await page.getByRole('radio', { name: 'Pune' }).check();
  await page.getByLabel('PIN code').fill('411004');
  // The right length, but a wrong check character: only the API knows.
  await page.getByLabel('GSTIN').fill('27AAPFU0939F1ZA');
  await page.getByRole('button', { name: 'Create the organization' }).click();
  await expect(page.getByLabel('GSTIN')).toHaveAccessibleDescription(/valid GSTIN/);
  await page.getByLabel('GSTIN').fill('27AAPFU0939F1ZV');
  await page.getByRole('button', { name: 'Create the organization' }).click();
  await expect(page.getByText(`${name} is created`)).toBeVisible();

  await page.getByRole('link', { name: 'Go to verification' }).click();
  await page.getByLabel('Note for our team').fill('Please call after 10');
  await page.getByRole('button', { name: 'Ask to be verified' }).click();
  await expect(page.getByText('You asked us to verify the organization')).toBeVisible();
  await expect(page.getByText('Being checked')).toBeVisible();

  await page.getByRole('link', { name: 'Details' }).click();
  const logo = page.getByRole('region', { name: 'Logo' });
  await logo.getByLabel('Add a logo').setInputFiles(path.resolve('public/apple-touch-icon.png'));
  await expect
    .poll(() => logo.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Edit the details' }).click();
  await page.getByLabel('Registration number').fill('PMC-1234');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('PMC-1234')).toBeVisible();

  await page.getByRole('link', { name: 'Team' }).click();
  // The own address is refused on the page, and by the API for anyone who gets around the page.
  await page.getByRole('button', { name: 'Invite a colleague' }).click();
  await page.getByLabel('Email address').fill(admin.email);
  await page.getByRole('button', { name: 'Send the invitation' }).click();
  await expect(page.getByLabel('Email address')).toHaveAccessibleDescription(/your own email address/);
  const orgId = new URL(page.url()).searchParams.get('org');
  const own = await request.post(`${API}/organizations/${orgId}/invitations`, {
    headers: await bearer(request, admin.email),
    data: { email: admin.email.toUpperCase(), role: 'ORG_STAFF' },
  });
  expect(own.status()).toBe(409);
  await page.getByLabel('Email address').fill(colleague.email);
  await page.getByLabel('Valid for').selectOption('Choose a date…');
  const until = dayAfter(Date.now(), 10);
  await page.getByLabel('Valid until').fill(until);
  await page.getByRole('button', { name: 'Send the invitation' }).click();
  await expect(page.getByText(`on its way to ${colleague.email}`)).toBeVisible();
  await expect(page.getByText(`valid until ${formatDate(until)}`)).toBeVisible();
  await page.getByRole('button', { name: 'Invite a colleague' }).click();
  await page.getByLabel('Email address').fill(colleague.email);
  await page.getByRole('button', { name: 'Send the invitation' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'already has an invitation' })).toBeVisible();

  const theirs = await (await browser.newContext()).newPage();
  await theirs.goto('/login');
  await signIn(theirs, colleague.email);
  await expect(theirs).toHaveURL('/app');
  // Without the emailed link: from the notification to the invitation, and in.
  await theirs.getByRole('link', { name: 'Notifications (1 unread)' }).click();
  await theirs.getByRole('link', { name: 'See the invitation' }).click();
  await theirs.getByRole('button', { name: 'Accept and join' }).click();
  await expect(theirs.getByRole('heading', { level: 1 })).toHaveText(name);
  await theirs.getByRole('navigation').getByRole('link', { name: 'Organization' }).click();
  await expect(theirs.getByText('12, Karve Road')).toBeVisible();
  await expect(theirs.getByRole('button', { name: 'Edit the details' })).toHaveCount(0);

  await page.reload();
  await page.getByRole('link', { name: 'Notifications (1 unread)' }).click();
  await expect(page.getByRole('heading', { name: `${colleague.fullName} joined your team` })).toBeVisible();
  await page.getByRole('link', { name: 'Open the team' }).click();
  const item = page.getByRole('listitem').filter({ hasText: colleague.fullName });
  await item.getByRole('button', { name: /^Suspend/ }).click();
  await item.getByLabel('Reason').fill('On leave until March');
  await item.getByRole('button', { name: 'Suspend', exact: true }).click();
  await expect(page.getByText(`${colleague.fullName} is suspended.`)).toBeVisible();
  await theirs.reload();
  await expect(theirs.getByText('You do not work in this organization')).toBeVisible();
  await item.getByRole('button', { name: /^Let in again/ }).click();
  await expect(page.getByText(`${colleague.fullName} is back.`)).toBeVisible();

  // The only admin cannot leave; with a second one, they can.
  await page.getByRole('button', { name: 'Leave' }).click();
  await page.getByRole('button', { name: 'Yes, leave' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'at least one active admin' })).toBeVisible();
  await item.getByRole('button', { name: /^Change/ }).click();
  await item.getByRole('radio', { name: 'Admin' }).check();
  await item.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText(`The details of ${colleague.fullName} are saved.`)).toBeVisible();
  await page.getByRole('button', { name: 'Yes, leave' }).click();
  await expect(page).toHaveURL('/app');
  await expect(page.getByText('You do not belong to a hospital or centre')).toBeVisible();
  await theirs.context().close();
});
