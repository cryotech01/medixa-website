import { randomUUID } from 'node:crypto';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import { API, bearer, createConfirmedAccount, signIn } from './journeys';

/** The equipment register (slice W5) against the real backend. Jobs, and so a filled history, come with W6. */
test('a machine is registered, photographed, changed and taken out of use', async ({ page, request }) => {
  const account = await createConfirmedAccount(request);
  const created = await request.post(`${API}/organizations`, {
    headers: await bearer(request, account.email),
    data: {
      type: 'HOSPITAL',
      name: `Sahyadri ${randomUUID().slice(0, 8)}`,
      address: { line1: '12, Karve Road', locality: 'Erandwane', city: 'PUNE', pincode: '411004' },
    },
  });
  const orgId = (await created.json()).data.organization.id as string;
  await page.goto('/login');
  await signIn(page, account.email);
  await expect(page).toHaveURL('/app');
  await page.goto(`/app/equipment?org=${orgId}`);
  await expect(page.getByText('No machines yet')).toBeVisible();

  await page.getByRole('link', { name: 'Add a machine' }).click();
  // The register has a list with the same label as the form, so the form must be there first.
  await expect(page.getByRole('heading', { level: 1, name: 'Add a machine' })).toBeVisible();
  await page.getByLabel('Kind of machine').selectOption('CT');
  await page.getByLabel('Brand (optional)').fill('GE HealthCare');
  await page.getByLabel('Model').fill('Optima CT660');
  await page.getByLabel('Department').fill('Call 98765 43210');
  await page.getByRole('button', { name: 'Add the machine' }).click();
  await expect(page.getByLabel('Department')).toHaveAccessibleDescription(/Remove phone numbers/);
  await page.getByLabel('Department').fill('Radiology');
  await page.getByRole('button', { name: 'Add the machine' }).click();
  await expect(page.getByRole('region', { name: 'GE HealthCare Optima CT660' })).toBeVisible();
  await expect(page.getByText('No jobs on this machine yet.')).toBeVisible();

  const photos = page.getByRole('region', { name: 'Photos' });
  await photos.getByLabel('Add a photo').setInputFiles(path.resolve('public/apple-touch-icon.png'));
  await expect
    .poll(() => photos.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);

  await page.getByRole('button', { name: 'Edit the machine' }).click();
  await page.getByLabel('Serial number').fill('CT660-24-0193');
  await page.getByLabel('Department').fill('');
  await page.getByLabel('Year of installation').fill('2019');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('The machine is saved.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('CT660-24-0193')).toBeVisible();
  await photos.getByRole('button', { name: 'Remove photo 1' }).click();
  await photos.getByRole('button', { name: 'Remove it' }).click();
  await expect(photos.getByText('No photos yet.')).toBeVisible();

  await page.getByRole('button', { name: 'Take it out of use' }).click();
  await page.getByLabel('Reason').fill('Replaced by a new machine');
  await page.getByRole('button', { name: 'Yes, take it out of use' }).click();
  await expect(page.getByText('Reason: Replaced by a new machine')).toBeVisible();
  await page.getByRole('link', { name: 'All machines' }).click();
  await expect(page.getByText('No machines yet')).toBeVisible();
  await page.getByLabel('Show', { exact: true }).selectOption('Out of use');
  await expect(page.getByRole('link', { name: /Optima CT660/ })).toBeVisible();
});
