import { readFileSync } from 'node:fs';
import path from 'node:path';

import type { Page, Request } from '@playwright/test';

import { prepareApi, signedIn, type Answer } from './api';
import { API_ORIGIN, expect, expectNoAccessibilityViolations, expectNoHorizontalOverflow, test } from './fixtures';

/** The equipment register (design §5, slice W5), with prepared answers of the API. */
const ORG = 'b'.repeat(24);
const CT = '1'.repeat(24);
const MRI = '2'.repeat(24);
const GE = '3'.repeat(24);
const MACHINE = 'e'.repeat(24);
const iso = '2026-12-25T05:00:00.000Z';
const at = `/organizations/${ORG}/equipment`;
const picture = path.resolve('public/apple-touch-icon.png');

const manage = ['org.view', 'org.members.view', 'equipment.view', 'equipment.manage'];
const context = (permissions: string[]) => ({
  type: 'ORGANIZATION',
  organization: {
    id: ORG,
    name: 'Sahyadri Imaging Centre',
    type: 'DIAGNOSTIC_CENTRE',
    status: 'ACTIVE',
    verificationStatus: 'VERIFIED',
  },
  role: 'ORG_ADMIN',
  permissions,
});

const photo = (id: string) => ({
  id: id.repeat(24),
  url: `${API_ORIGIN}/files/${id}.png`,
  thumbnailUrl: `${API_ORIGIN}/files/${id}-small.png`,
  expiresAt: iso,
  width: 400,
  height: 300,
  uploadedAt: iso,
});
const machine = {
  id: MACHINE,
  category: { id: CT, code: 'CT', name: 'CT' },
  brand: { id: GE, name: 'GE HealthCare' } as { id: string; name: string } | null,
  brandOther: null as string | null,
  model: 'Optima CT660',
  serialNumber: 'CT660-24-0193' as string | null,
  installationYear: 2019,
  department: 'Radiology, Block B',
  photoCount: 1,
  status: 'ACTIVE',
  decommission: null as object | null,
  lastServicedAt: iso,
  createdBy: '9'.repeat(24),
  version: 6,
  createdAt: iso,
  updatedAt: iso,
  photos: [photo('a')],
};
const job = {
  jobId: '7'.repeat(24),
  jobRef: 'MDX-PUN-000123',
  title: 'CT stops during a scan',
  jobType: { key: 'BREAKDOWN', name: 'Breakdown repair' },
  status: 'CLOSED',
  postedAt: iso,
  closedAt: iso,
  outcome: 'PARTIALLY',
};
const list = (data: object[], nextCursor: string | null = null) => ({ data, meta: { nextCursor, limit: 20 } });

async function prepare(page: Page, answers: Record<string, Answer | Answer[]> = {}) {
  const requests = await prepareApi(page, {
    ...signedIn,
    'GET /me/contexts': { data: [context([...manage, 'equipment.decommission'])] },
    'GET /catalog/cities': { data: [] },
    'GET /catalog/equipment-categories': {
      data: [
        { id: CT, code: 'CT', name: 'CT' },
        { id: MRI, code: 'MRI', name: 'MRI' },
      ],
    },
    'GET /catalog/equipment-brands': { data: [{ id: GE, name: 'GE HealthCare', categoryIds: [CT] }] },
    [`GET ${at}`]: list([machine]),
    [`GET ${at}/${MACHINE}`]: { data: machine },
    [`GET ${at}/${MACHINE}/service-history`]: list([job]),
    ...answers,
  });
  await page.route(`${API_ORIGIN}/files/**`, (route) =>
    route.fulfill({ contentType: 'image/png', body: readFileSync(picture) }),
  );
  return requests;
}
const sent = (requests: Request[], method: string) =>
  requests.filter((request) => request.method() === method && request.url().includes('/equipment')).at(-1);
const openMachine = (page: Page) => page.goto(`/app/equipment/machine?org=${ORG}&id=${MACHINE}`);

for (const { route, heading } of [
  { route: '/app/equipment', heading: 'Equipment' },
  { route: '/app/equipment/new', heading: 'Add a machine' },
  { route: '/app/equipment/machine', heading: 'Machine' },
]) {
  test(`${route} is accessible, fits the screen and is never indexed`, async ({ page }) => {
    await prepare(page);
    await page.goto(`${route}?org=${ORG}&id=${MACHINE}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByRole('navigation').getByRole('link', { name: 'Equipment' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(page.getByRole('main').getByText('Loading…')).toHaveCount(0);
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
  });
}

test.describe('register', () => {
  test('filters by state and kind, and shows more', async ({ page }) => {
    const second = { ...machine, id: 'f'.repeat(24), brand: null, brandOther: 'Trivitron', model: 'Elora' };
    const requests = await prepare(page, { [`GET ${at}`]: [list([machine], 'next'), list([second]), list([])] });
    await page.goto(`/app/equipment?org=${ORG}`);
    await expect(page.getByRole('link', { name: /GE HealthCare Optima CT660/ })).toContainText('Radiology, Block B');
    await page.getByRole('button', { name: 'Show more' }).click();
    await expect(page.getByRole('link', { name: /Trivitron Elora/ })).toBeVisible();
    expect(sent(requests, 'GET')?.url()).toContain('cursor=next');
    await page.getByLabel('Show', { exact: true }).selectOption('Out of use');
    await expect(page.getByText('No machine fits this choice')).toBeVisible();
    await page.getByLabel('Kind of machine').selectOption('MRI');
    await expect.poll(() => requests.at(-1)?.url()).toContain(`categoryId=${MRI}`);
    expect(requests.at(-1)?.url()).toContain('status=DECOMMISSIONED');
  });

  test('is offered without its controls to those who may only look', async ({ page }) => {
    await prepare(page, { 'GET /me/contexts': { data: [context(['org.view', 'equipment.view'])] } });
    await page.goto(`/app/equipment?org=${ORG}`);
    await expect(page.getByRole('link', { name: /Optima/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Add a machine' })).toHaveCount(0);
    await page.getByRole('link', { name: /Optima/ }).click();
    await expect(page.getByText('CT660-24-0193')).toBeVisible();
    await expect(page.getByRole('button', { name: /Edit|Remove|Take it out/ })).toHaveCount(0);
    await expect(page.getByText('Add another photo')).toHaveCount(0);
  });
});

test.describe('add', () => {
  test('a machine with a brand of the list', async ({ page }) => {
    const requests = await prepare(page, { [`POST ${at}`]: { status: 201, data: { ...machine, photos: [] } } });
    await page.goto(`/app/equipment?org=${ORG}`);
    await page.getByRole('link', { name: 'Add a machine' }).click();
    await page.getByRole('button', { name: 'Add the machine' }).click();
    await expect(page.getByLabel('Kind of machine')).toHaveAccessibleDescription('Choose the kind of machine');
    await expect(page.getByLabel('Model')).toHaveAccessibleDescription(/Enter the model/);
    await page.getByLabel('Kind of machine').selectOption('CT');
    await page.getByLabel('Brand (optional)').selectOption('GE HealthCare');
    await page.getByLabel('Model').fill('Optima CT660');
    await page.getByLabel('Year of installation').fill('1950');
    await page.getByRole('button', { name: 'Add the machine' }).click();
    await expect(page.getByLabel('Year of installation')).toHaveAccessibleDescription(/from 1970/);
    await page.getByLabel('Year of installation').fill('2019');
    await page.getByRole('button', { name: 'Add the machine' }).click();
    await expect(page).toHaveURL(`/app/equipment/machine?org=${ORG}&id=${MACHINE}`);
    expect(sent(requests, 'POST')?.postDataJSON()).toEqual({
      categoryId: CT,
      brandId: GE,
      model: 'Optima CT660',
      installationYear: 2019,
    });
  });

  test('a brand that is not in the list, and a refused phone number', async ({ page }) => {
    const requests = await prepare(page, {
      [`POST ${at}`]: {
        status: 422,
        error: 'CONTACT_DETAILS_NOT_ALLOWED',
        details: [{ path: 'department', message: 'Contains contact details' }],
      },
    });
    await page.goto(`/app/equipment/new?org=${ORG}`);
    await page.getByLabel('Kind of machine').selectOption('CT');
    await page.getByLabel('Brand (optional)').selectOption('Another brand');
    await page.getByLabel('Model').fill('Elora');
    await page.getByRole('button', { name: 'Add the machine' }).click();
    await expect(page.getByLabel('Name of the brand')).toHaveAccessibleDescription('Enter the brand');
    await page.getByLabel('Name of the brand').fill('Trivitron');
    // No listed brand makes this kind, so only the text box is left, with what was typed.
    await page.getByLabel('Kind of machine').selectOption('MRI');
    await expect(page.getByLabel('Brand (optional)')).toHaveValue('Trivitron');
    await page.getByLabel('Department').fill('Call 98765 43210');
    await page.getByRole('button', { name: 'Add the machine' }).click();
    await expect(page.getByLabel('Department')).toHaveAccessibleDescription(/Remove phone numbers/);
    expect(sent(requests, 'POST')?.postDataJSON()).toEqual({
      categoryId: MRI,
      brandOther: 'Trivitron',
      model: 'Elora',
      department: 'Call 98765 43210',
    });
  });
});

test.describe('machine', () => {
  test('is changed; an emptied field is cleared, and an unchanged kind is not sent', async ({ page }) => {
    const requests = await prepare(page, {
      [`PATCH ${at}/${MACHINE}`]: { data: { ...machine, brand: null, serialNumber: null, version: 7 } },
    });
    await openMachine(page);
    await page.getByRole('button', { name: 'Edit the machine' }).click();
    await page.getByLabel('Brand (optional)').selectOption('Not given');
    await page.getByLabel('Serial number').fill('');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.locator(':focus')).toContainText('The machine is saved.');
    expect(sent(requests, 'PATCH')?.postDataJSON()).toEqual({
      brandId: null,
      brandOther: null,
      model: 'Optima CT660',
      serialNumber: null,
      installationYear: 2019,
      department: 'Radiology, Block B',
      version: 6,
    });
  });

  test('photos are added and removed, at most five', async ({ page }) => {
    const five = { ...machine, photos: ['a', 'b', 'c', 'd', 'f'].map(photo) };
    const requests = await prepare(page, {
      [`POST ${at}/${MACHINE}/photos`]: { status: 201, data: five },
      [`DELETE ${at}/${MACHINE}/photos/${'a'.repeat(24)}`]: { data: machine },
    });
    await openMachine(page);
    const photos = page.getByRole('region', { name: 'Photos' });
    await photos.getByLabel('Add another photo').setInputFiles(path.resolve('package.json'));
    await expect(photos.getByRole('alert')).toContainText('JPEG or PNG');
    expect(sent(requests, 'POST')).toBeUndefined();
    await photos.getByLabel('Add another photo').setInputFiles(picture);
    await expect(photos.getByRole('img')).toHaveCount(5);
    await expect(photos.getByText('Add another photo')).toHaveCount(0);
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
    await photos.getByRole('button', { name: 'Remove photo 1' }).click();
    await photos.getByRole('button', { name: 'Remove it' }).click();
    await expect(photos.getByRole('img')).toHaveCount(1);
  });

  test('is taken out of use with a reason, and is read-only from then on', async ({ page }) => {
    const reason = 'Replaced by a new machine';
    const requests = await prepare(page, {
      [`POST ${at}/${MACHINE}/decommission`]: {
        data: {
          ...machine,
          status: 'DECOMMISSIONED',
          decommission: { decommissionedBy: machine.createdBy, decommissionedAt: iso, reason },
        },
      },
    });
    await openMachine(page);
    await page.getByRole('button', { name: 'Take it out of use' }).click();
    await page.getByRole('button', { name: 'Yes, take it out of use' }).click();
    await expect(page.getByLabel('Reason')).toHaveAccessibleDescription(/Write a short reason/);
    await page.getByLabel('Reason').fill(reason);
    await page.getByRole('button', { name: 'Yes, take it out of use' }).click();
    await expect(page.locator(':focus')).toContainText('is out of use');
    await expect(page.getByText('Out of use since 25 Dec 2026.')).toBeVisible();
    await expect(page.getByRole('button', { name: /Edit|Remove|Take it out/ })).toHaveCount(0);
    expect(sent(requests, 'POST')?.postDataJSON()).toEqual({ reason });
  });

  test('shows its service history, and says when it is not there', async ({ page }) => {
    await prepare(page, { [`GET ${at}/${'f'.repeat(24)}`]: { status: 404, error: 'NOT_FOUND' } });
    await openMachine(page);
    const history = page.getByRole('region', { name: 'Service history' });
    await expect(history).toContainText('CT stops during a scan');
    await expect(history).toContainText('Partly resolved');
    await page.goto(`/app/equipment/machine?org=${ORG}&id=${'f'.repeat(24)}`);
    await expect(page.getByText('This no longer exists, or it is not yours.')).toBeVisible();
  });
});
