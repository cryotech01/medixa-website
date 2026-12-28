import { randomUUID } from 'node:crypto';

import { expect, test } from '@playwright/test';

import { API, bearer, createConfirmedAccount, signIn } from './journeys';

const address = { line1: '12, Karve Road', locality: 'Erandwane', city: 'PUNE', pincode: '411004' };

/** One login, several roles: an engineer who also runs a centre and a hospital. */
test('one person is an engineer and the admin of two organizations, and switches between them', async ({
  page,
  request,
}) => {
  const account = await createConfirmedAccount(request);
  const id = randomUUID().slice(0, 8);
  const [centre, hospital] = [`Ravi Diagnostics ${id}`, `Ravi Hospital ${id}`];
  await page.goto('/login');
  await signIn(page, account.email);

  await page.getByRole('link', { name: 'Create your professional profile' }).click();
  await page.getByRole('checkbox', { name: 'Service engineer' }).check();
  await page.getByLabel('Years of experience').fill('12');
  await page.getByRole('button', { name: 'Create the profile' }).click();
  await expect(page).toHaveURL('/app/professional/verification');

  for (const [name, kind] of [
    [centre, 'Diagnostic centre'],
    [hospital, 'Hospital'],
  ] as const) {
    await page.getByRole('link', { name: 'Home', exact: true }).click();
    await page.getByRole('link', { name: 'Add a hospital or centre' }).click();
    await page.getByRole('radio', { name: kind }).check();
    await page.getByLabel('Name', { exact: true }).fill(name);
    await page.getByLabel('Building and street').fill(address.line1);
    await page.getByLabel('Area').fill(address.locality);
    await page.getByRole('radio', { name: 'Pune' }).check();
    await page.getByLabel('PIN code').fill(address.pincode);
    await page.getByRole('button', { name: 'Create the organization' }).click();
    await expect(page.getByText(`${name} is created`)).toBeVisible();
  }

  await page.getByRole('link', { name: 'Home', exact: true }).click();
  const choices = page.getByRole('region', { name: 'Where you work' }).getByRole('link');
  await expect(choices).toHaveCount(4);
  await choices.filter({ hasText: centre }).click();
  await expect(page.getByRole('region', { name: centre })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Your professional profile' })).toHaveCount(0);
  await choices.filter({ hasText: 'Service engineer' }).click();
  await expect(page.getByRole('region', { name: 'Your professional profile' })).toBeVisible();
  await expect(page.getByRole('region', { name: centre })).toHaveCount(0);
  await choices.filter({ hasText: hospital }).click();
  await page.getByRole('link', { name: 'Open the organization' }).click();
  await expect(page.getByRole('main').getByText(hospital).first()).toBeVisible();

  // Ten organizations are the limit; the eleventh is refused with a sentence that says so.
  const headers = await bearer(request, account.email);
  for (let number = 3; number <= 10; number += 1) {
    const data = { type: 'HOSPITAL', name: `${hospital} ${number}`, address };
    expect((await request.post(`${API}/organizations`, { headers, data })).status()).toBe(201);
  }
  await page.goto('/app/organization/new');
  await page.getByRole('radio', { name: 'Hospital' }).check();
  await page.getByLabel('Name', { exact: true }).fill(`${hospital} 11`);
  await page.getByLabel('Building and street').fill(address.line1);
  await page.getByLabel('Area').fill(address.locality);
  await page.getByRole('radio', { name: 'Pune' }).check();
  await page.getByLabel('PIN code').fill(address.pincode);
  await page.getByRole('button', { name: 'Create the organization' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'at most 10 organizations' })).toBeVisible();
});
