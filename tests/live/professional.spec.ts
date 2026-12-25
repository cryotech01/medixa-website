import path from 'node:path';

import { expect, test } from '@playwright/test';

import { createConfirmedAccount, signIn } from './journeys';

/** Professional profile and verification (slice W4) against the real backend. The review itself is the admin app's. */
test('an engineer creates a profile, changes it, and sends documents to our team', async ({ page, request }) => {
  const account = await createConfirmedAccount(request);
  await page.goto('/login');
  await signIn(page, account.email);
  await page.getByRole('link', { name: 'Create your professional profile' }).click();
  await page.getByRole('checkbox', { name: 'Service engineer' }).check();
  await page.getByLabel('Years of experience').fill('12');
  await page.getByRole('checkbox', { name: 'Pune' }).check();
  await page.getByRole('group', { name: 'Machines I service' }).getByRole('checkbox').first().check();
  await page.getByLabel('About your work').fill('Call me on 98765 43210');
  await page.getByRole('button', { name: 'Create the profile' }).click();
  await expect(page.getByLabel('About your work')).toHaveAccessibleDescription(/Remove phone numbers/);
  await page.getByLabel('About your work').fill('Twelve years on CT scanners.');
  await page.getByRole('button', { name: 'Create the profile' }).click();
  await expect(page).toHaveURL('/app/professional/verification');

  await page.getByRole('link', { name: 'Profile', exact: true }).click();
  await page.getByRole('button', { name: 'Edit the profile' }).click();
  await page.getByLabel('Special skills').fill('Tube replacement, Detectors');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Tube replacement, Detectors')).toBeVisible();
  await page.getByRole('button', { name: 'Add service technician' }).click();
  const technician = page.getByRole('listitem').filter({ hasText: 'Service technician' });
  await technician.getByRole('button', { name: 'Remove' }).click();
  await technician.getByRole('button', { name: 'Remove it' }).click();
  await expect(technician).toHaveCount(0);

  await page.getByRole('link', { name: 'Verification', exact: true }).click();
  const identity = page.getByRole('region', { name: 'Your identity' });
  await identity.getByRole('button', { name: 'Start' }).click();
  const image = path.resolve('public/apple-touch-icon.png');
  await identity.getByLabel(/Choose a file for Government photo ID/).setInputFiles(image);
  await expect(identity.getByText('apple-touch-icon.png').first()).toBeVisible();
  await identity.getByRole('button', { name: 'Send to our team' }).click();
  await expect(identity.getByRole('alert')).toContainText('Add: Recent photograph');

  const download = page.waitForEvent('download');
  await identity.getByRole('button', { name: /^Download/ }).click();
  expect((await download).suggestedFilename()).toBe('apple-touch-icon.png');
  await expect(page).toHaveURL('/app/professional/verification');

  // What was added is still there after a reload.
  await page.reload();
  await identity.getByLabel(/Choose a file for Recent photograph/).setInputFiles(image);
  await expect(identity.getByRole('button', { name: /^Remove/ })).toHaveCount(2);
  await identity.getByRole('button', { name: 'Send to our team' }).click();
  await expect(identity.getByText('Our team is checking them')).toBeVisible();
  await expect(identity.getByText('Being checked')).toBeVisible();
  await identity.getByRole('button', { name: 'Take the request back' }).click();
  await identity.getByRole('button', { name: 'Take it back' }).click();
  await expect(identity.getByText('Not sent yet')).toBeVisible();

  const work = page.getByRole('region', { name: 'Service engineer' });
  await work.getByRole('button', { name: 'Start' }).click();
  await work.getByLabel('Valid until').fill('2020-01-01');
  await work.getByLabel(/Choose a file for OEM training certificate/).setInputFiles(image);
  await expect(work.getByRole('alert')).toContainText('has expired');
  // A certificate without an end date is accepted (backend ADR-083).
  await work.getByLabel('Valid until').fill('');
  await work.getByLabel(/Choose a file for OEM training certificate/).setInputFiles(image);
  await expect(work.getByText('no end date given')).toBeVisible();
});
