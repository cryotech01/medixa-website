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
    await page.getByRole('link', { name: 'DOTMEDIXA home' }).click();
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

  await page.getByRole('link', { name: 'DOTMEDIXA home' }).click();
  const cards = page.getByRole('region', { name: 'Where you work' }).getByRole('link');
  await expect(cards).toHaveCount(3);
  await cards.filter({ hasText: centre }).click();
  const heading = page.getByRole('heading', { level: 1 });
  const menu = page.getByRole('navigation').getByRole('link');
  await expect(heading).toHaveText(centre);
  await expect(menu).toHaveText(['Overview', 'Jobs', 'Equipment', 'Team', 'Organization']);
  const switchTo = async (name: string | RegExp) => {
    await page.getByRole('button', { name: /Change workspace/ }).click();
    await page.getByRole('list', { name: 'Workspaces' }).getByRole('link', { name }).click();
  };
  await switchTo(/Service engineer/);
  await expect(page.getByRole('region', { name: 'Your verification' })).toBeVisible();
  await expect(menu).toHaveText(['Overview', 'Work', 'Requests', 'Profile', 'Verification']);
  await switchTo(new RegExp(hospital));
  await expect(heading).toHaveText(hospital);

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
