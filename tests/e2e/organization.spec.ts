import path from 'node:path';

import type { Page } from '@playwright/test';

import { dayAfter, formatDate } from '../../src/lib/format/dates';

import { prepareApi, signedIn, user, type Answer } from './api';
import { expect, expectNoAccessibilityViolations, expectNoHorizontalOverflow, test } from './fixtures';

/** Organizations, their team and their verification (design §5, slice W5), with prepared answers of the API. */
const ORG = 'b'.repeat(24);
const iso = '2026-12-25T05:00:00.000Z';
const at = `/organizations/${ORG}`;
const GSTIN = '27AAPFU0939F1ZV';

const adminPermissions = [
  'org.view',
  'org.update',
  'org.verification.submit',
  'org.members.view',
  'org.members.manage',
];
const context = (extra: object = {}, organization: object = {}) => ({
  type: 'ORGANIZATION',
  organization: {
    id: ORG,
    name: 'Sahyadri Imaging Centre',
    type: 'DIAGNOSTIC_CENTRE',
    status: 'ACTIVE',
    verificationStatus: 'UNVERIFIED',
    ...organization,
  },
  role: 'ORG_ADMIN',
  permissions: adminPermissions,
  ...extra,
});
const asStaff = { role: 'ORG_STAFF', permissions: ['org.view', 'org.members.view'] };

const organization = {
  id: ORG,
  type: 'DIAGNOSTIC_CENTRE',
  name: 'Sahyadri Imaging Centre',
  address: {
    line1: '12, Karve Road',
    line2: null as string | null,
    locality: 'Erandwane',
    city: 'PUNE',
    state: 'Maharashtra',
    pincode: '411004',
  },
  registrationDetails: { gstin: GSTIN as string | null, registrationNumber: null },
  verificationStatus: 'UNVERIFIED',
  verifiedAt: null as string | null,
  status: 'ACTIVE',
  logo: null,
  version: 4,
  createdAt: iso,
  updatedAt: iso,
};

const member = (id: string, fullName: string, extra: object = {}) => ({
  id: id.repeat(24),
  userId: id.repeat(24),
  fullName,
  medixaId: 'MX-7K3Q-9XAB',
  role: 'ORG_STAFF',
  designation: null,
  status: 'ACTIVE',
  joinedAt: iso,
  statusChangedAt: null,
  isMe: false,
  version: 2,
  ...extra,
});
const me = member('1', 'Asha Kulkarni', { role: 'ORG_ADMIN', isMe: true });
const ravi = member('2', 'Ravi Deshpande', { designation: 'Radiographer' });
const RAVI = `${at}/members/${ravi.id}`;

const sent = {
  id: 'c'.repeat(24),
  email: 'm***@example.com',
  role: 'ORG_STAFF',
  designation: null,
  invitedBy: { userId: me.userId, fullName: me.fullName },
  createdAt: iso,
  expiresAt: '2027-01-01T05:00:00.000Z',
};

const review = {
  id: 'd'.repeat(24),
  status: 'PENDING',
  trigger: 'ORGANIZATION_REQUEST',
  submittedAt: iso,
  applicantNote: 'Call after 10',
  decision: null as object | null,
  revocation: null,
  resubmission: false,
};
const verification = (verificationStatus: string, records: object[] = []) => ({
  data: { verificationStatus, verifiedAt: verificationStatus === 'VERIFIED' ? iso : null, records },
});

const prepare = (page: Page, answers: Record<string, Answer | Answer[]> = {}) =>
  prepareApi(page, {
    ...signedIn,
    'GET /me/contexts': { data: [context()] },
    'GET /catalog/cities': {
      data: [
        { code: 'PUNE', name: 'Pune', state: 'Maharashtra' },
        { code: 'MUMBAI', name: 'Mumbai', state: 'Maharashtra' },
      ],
    },
    [`GET ${at}`]: { data: organization },
    [`GET ${at}/members`]: { data: [me, ravi] },
    [`GET ${at}/invitations`]: { data: [sent] },
    [`GET ${at}/verification-records`]: verification('UNVERIFIED'),
    ...answers,
  });

const inDays = (days: number) => formatDate(new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString());
const open = (page: Page, part = '') => page.goto(`/app/organization${part}?org=${ORG}`);
const item = (page: Page, name: string) => page.getByRole('listitem').filter({ hasText: name });

for (const { part, heading } of [
  { part: '', heading: 'Organization' },
  { part: '/team', heading: 'Team' },
  { part: '/verification', heading: 'Verification' },
  { part: '/new', heading: 'Add your hospital or centre' },
]) {
  test(`/app/organization${part} is accessible, fits the screen and is never indexed`, async ({ page }) => {
    await prepare(page);
    await open(page, part);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByRole('main').getByText('Loading…')).toHaveCount(0);
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
  });
}

test.describe('overview', () => {
  const withEquipment = [...adminPermissions, 'equipment.view', 'equipment.manage'];
  const machines = (data: object[]) => ({ data, meta: { limit: 20, nextCursor: null } });

  test('an admin sees what is left to set up', async ({ page }) => {
    await prepare(page, {
      'GET /me/contexts': { data: [context({ permissions: withEquipment })] },
      [`GET ${at}/equipment`]: machines([]),
    });
    await page.goto(`/app?org=${ORG}`);
    const setUp = page.getByRole('region', { name: 'Set up your organization' });
    await expect(setUp.getByText('1 of 3 done')).toBeVisible();
    await expect(setUp.getByText('Invite a colleague (done)')).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: /^Team/ })).toContainText(
      '2 members, 1 invitation waiting',
    );
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
    await setUp.getByRole('link', { name: 'Ask to be verified' }).click();
    await expect(page).toHaveURL(`/app/organization/verification?org=${ORG}`);
  });

  test('a staff member sees the parts, but nothing to set up', async ({ page }) => {
    const requests = await prepare(page, {
      'GET /me/contexts': { data: [context({ ...asStaff, permissions: [...asStaff.permissions, 'equipment.view'] })] },
      [`GET ${at}/equipment`]: machines([{}]),
    });
    await page.goto(`/app?org=${ORG}`);
    await expect(page.getByText('Diagnostic centre · Staff member').first()).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: /^Equipment/ })).toContainText('1 machine');
    await expect(page.getByText('Set up your organization')).toHaveCount(0);
    expect(requests.some((request) => request.url().endsWith(`${ORG}/invitations`))).toBe(false);
  });
});

test.describe('create', () => {
  test('from the home page, with a warning about a possible double, and on to verification', async ({ page }) => {
    const requests = await prepare(page, {
      'GET /me/contexts': [{ data: [] }, { data: [context()] }],
      'POST /organizations': [
        {
          status: 400,
          error: 'VALIDATION_ERROR',
          details: [{ path: 'registrationDetails.gstin', message: 'Must be a valid GSTIN' }],
        },
        { status: 201, data: { organization, possibleDuplicate: true } },
      ],
    });
    await page.goto('/app');
    await page.getByRole('link', { name: 'Add a hospital or centre' }).click();
    await page.getByRole('button', { name: 'Create the organization' }).click();
    await expect(page.getByRole('group', { name: 'What is it?' })).toHaveAccessibleDescription('Choose one');
    await expect(page.getByLabel('PIN code')).toHaveAccessibleDescription(/6 digits/);
    await expectNoAccessibilityViolations(page);

    await page.getByRole('radio', { name: 'Diagnostic centre' }).check();
    await page.getByLabel('Name', { exact: true }).fill('Sahyadri Imaging Centre');
    await page.getByLabel('Building and street').fill('12, Karve Road');
    await page.getByLabel('Area').fill('Erandwane');
    await page.getByRole('radio', { name: 'Pune' }).check();
    await page.getByLabel('PIN code').fill('411004');
    await page.getByLabel('GSTIN').fill('27aapfu0939f1za');
    await page.getByRole('button', { name: 'Create the organization' }).click();
    await expect(page.getByLabel('GSTIN')).toHaveAccessibleDescription(/Must be a valid GSTIN/);
    await page.getByLabel('GSTIN').fill(GSTIN.toLowerCase());
    await page.getByRole('button', { name: 'Create the organization' }).click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your organization is ready');
    await expect(page.getByText('Another organization has the same name')).toBeVisible();
    const created = requests.filter(
      (request) => request.method() === 'POST' && request.url().endsWith('/organizations'),
    );
    expect(created.at(-1)?.postDataJSON()).toEqual({
      type: 'DIAGNOSTIC_CENTRE',
      name: 'Sahyadri Imaging Centre',
      address: { line1: '12, Karve Road', locality: 'Erandwane', city: 'PUNE', pincode: '411004' },
      registrationDetails: { gstin: GSTIN },
    });
    // The new organization is not in the kept list of contexts yet; the page waits for it.
    await page.getByRole('link', { name: 'Go to verification' }).click();
    await expect(page).toHaveURL(`/app/organization/verification?org=${ORG}`);
    await expect(page.getByRole('button', { name: 'Ask to be verified' })).toBeVisible();
  });

  test('an eleventh organization is refused with the limit', async ({ page }) => {
    await prepare(page, { 'POST /organizations': { status: 409, error: 'INVALID_STATE_TRANSITION' } });
    await page.goto('/app/organization/new');
    await page.getByRole('radio', { name: 'Hospital' }).check();
    await page.getByLabel('Name', { exact: true }).fill('Eleventh Hospital');
    await page.getByLabel('Building and street').fill('1, Station Road');
    await page.getByLabel('Area').fill('Shivajinagar');
    await page.getByRole('radio', { name: 'Pune' }).check();
    await page.getByLabel('PIN code').fill('411005');
    await page.getByRole('button', { name: 'Create the organization' }).click();
    await expect(page.getByRole('main').getByRole('alert')).toContainText('at most 10 organizations');
  });

  test('needs a confirmed email address', async ({ page }) => {
    await prepare(page, { 'GET /me': { data: { ...user, emailVerified: false } } });
    await page.goto('/app/organization/new');
    await expect(page.getByText('Confirm your email address first')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create the organization' })).toHaveCount(0);
  });
});

test.describe('details', () => {
  test('are changed, with a warning when the organization is verified', async ({ page }) => {
    const verified = { ...organization, verificationStatus: 'VERIFIED', verifiedAt: iso };
    const requests = await prepare(page, {
      [`GET ${at}`]: { data: verified },
      [`PATCH ${at}`]: { data: { ...verified, name: 'Sahyadri Scans', verificationStatus: 'PENDING' } },
    });
    await open(page);
    await page.getByRole('button', { name: 'Edit the details' }).click();
    await expect(page.getByText('our team verifies the organization again')).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Pune' })).toBeChecked();
    await page.getByLabel('Name', { exact: true }).fill('Sahyadri Scans');
    await page.getByLabel('GSTIN').fill('');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('The details are saved.')).toBeVisible();
    await expect(page.getByRole('main').getByText('Being checked')).toBeVisible();
    // An emptied number is removed, and the version guards against a change made by someone else.
    expect(requests.find((request) => request.method() === 'PATCH')?.postDataJSON()).toMatchObject({
      name: 'Sahyadri Scans',
      registrationDetails: {},
      version: 4,
    });
  });

  test('a change made by someone else in the meantime is not overwritten', async ({ page }) => {
    await prepare(page, { [`PATCH ${at}`]: { status: 409, error: 'CONFLICT' } });
    await open(page);
    await page.getByRole('button', { name: 'Edit the details' }).click();
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('main').getByRole('alert')).toContainText('Something changed in the meantime');
  });

  test('a change that arrives while the form is open does not make the save overwrite it', async ({ page }) => {
    await page.clock.install();
    const requests = await prepare(page, {
      [`GET ${at}`]: [
        { data: organization },
        { data: { ...organization, name: 'Changed by a colleague', version: 5 } },
      ],
      [`PATCH ${at}`]: { status: 409, error: 'CONFLICT' },
    });
    await open(page);
    await page.getByRole('button', { name: 'Edit the details' }).click();
    // Coming back to the tab later reads the organization again, now with a new version.
    await page.clock.fastForward(40_000);
    await page.evaluate(() => window.dispatchEvent(new Event('visibilitychange')));
    const reads = () => requests.filter((request) => request.method() === 'GET' && request.url().endsWith(ORG)).length;
    await expect.poll(reads).toBe(2);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('main').getByRole('alert')).toContainText('Something changed in the meantime');
    expect(requests.find((request) => request.method() === 'PATCH')?.postDataJSON()).toMatchObject({ version: 4 });
  });

  test('the logo: a wrong file is refused here, a picture is uploaded', async ({ page }) => {
    const requests = await prepare(page, { [`PUT ${at}/logo`]: { data: organization } });
    await open(page);
    const logo = page.getByRole('region', { name: 'Logo' });
    await logo.getByLabel('Add a logo').setInputFiles(path.resolve('package.json'));
    await expect(logo.getByRole('alert')).toContainText('JPEG or PNG');
    expect(requests.some((request) => request.method() === 'PUT')).toBe(false);
    await logo.getByLabel('Add a logo').setInputFiles(path.resolve('public/apple-touch-icon.png'));
    await expect.poll(() => requests.some((request) => request.method() === 'PUT')).toBe(true);
    await expect(logo.getByRole('alert')).toHaveCount(0);
  });

  test('a staff member sees them, but changes nothing', async ({ page }) => {
    await prepare(page, { 'GET /me/contexts': { data: [context(asStaff)] } });
    await open(page);
    await expect(page.getByText('12, Karve Road')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Edit the details' })).toHaveCount(0);
    await expect(page.getByText('Add a logo')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Verification' })).toHaveCount(0);
    await open(page, '/verification');
    await expect(page.getByText('Only the admins of an active organization')).toBeVisible();
  });

  test('a suspended organization is read-only, and another one is not shown', async ({ page }) => {
    await prepare(page, {
      'GET /me/contexts': {
        data: [context({ permissions: ['org.view', 'org.members.view'] }, { status: 'SUSPENDED' })],
      },
    });
    await open(page);
    await expect(page.getByText('This organization is suspended.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Edit the details' })).toHaveCount(0);
    await page.goto(`/app/organization?org=${'f'.repeat(24)}`);
    await expect(page.getByText('You do not work in this organization')).toBeVisible();
  });
});

test.describe('team', () => {
  test('a role is changed, and the focus moves to the message', async ({ page }) => {
    const requests = await prepare(page, {
      [`GET ${at}/members`]: [{ data: [me, ravi] }, { data: [me, { ...ravi, role: 'ORG_ADMIN', version: 3 }] }],
      [`PATCH ${RAVI}`]: { data: ravi },
    });
    await open(page, '/team');
    await page.getByRole('button', { name: 'Change Ravi Deshpande' }).click();
    await item(page, 'Ravi').getByRole('radio', { name: 'Admin' }).check();
    await expectNoAccessibilityViolations(page);
    await item(page, 'Ravi').getByRole('button', { name: 'Save' }).click();
    const message = page.getByText('The details of Ravi Deshpande are saved.');
    await expect(message).toBeVisible();
    await expect(page.locator(':focus')).toContainText('The details of Ravi Deshpande are saved.');
    await expect(item(page, 'Ravi')).toContainText('Admin · Radiographer');
    expect(requests.find((request) => request.method() === 'PATCH')?.postDataJSON()).toEqual({
      role: 'ORG_ADMIN',
      designation: 'Radiographer',
      version: 2,
    });
  });

  test('suspending and removing need a reason', async ({ page }) => {
    const suspended = { ...ravi, status: 'SUSPENDED', version: 3 };
    const requests = await prepare(page, {
      [`GET ${at}/members`]: [{ data: [me, ravi] }, { data: [me, suspended] }, { data: [me] }],
      [`PATCH ${RAVI}`]: { data: suspended },
      [`POST ${RAVI}/revoke`]: { data: { ...suspended, status: 'REVOKED' } },
    });
    await open(page, '/team');
    await page.getByRole('button', { name: 'Suspend Ravi Deshpande' }).click();
    await item(page, 'Ravi').getByRole('button', { name: 'Suspend', exact: true }).click();
    await expect(page.getByLabel('Reason')).toHaveAccessibleDescription(/Write a short reason/);
    await page.getByLabel('Reason').fill('On leave until March');
    await item(page, 'Ravi').getByRole('button', { name: 'Suspend', exact: true }).click();
    await expect(page.getByText('Ravi Deshpande is suspended.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Let in again Ravi Deshpande' })).toBeVisible();
    expect(requests.find((request) => request.method() === 'PATCH')?.postDataJSON()).toEqual({
      status: 'SUSPENDED',
      reason: 'On leave until March',
      version: 2,
    });

    await page.getByRole('button', { name: 'Remove Ravi Deshpande' }).click();
    await page.getByLabel('Reason').fill('Left the centre');
    await item(page, 'Ravi').getByRole('button', { name: 'Remove', exact: true }).click();
    await expect(page.getByText('Ravi Deshpande is removed.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Change Ravi Deshpande' })).toHaveCount(0);
  });

  test('admins change only their own designation, and the last one cannot leave', async ({ page }) => {
    await prepare(page, { [`POST ${at}/leave`]: { status: 409, error: 'LAST_ORG_ADMIN' } });
    await open(page, '/team');
    const own = item(page, '(you)');
    await expect(own.getByRole('button')).toHaveCount(1);
    await own.getByRole('button', { name: 'Change' }).click();
    await expect(own.getByRole('radio')).toHaveCount(0);
    await expect(own.getByLabel('Designation')).toBeVisible();

    const leave = page.getByRole('region', { name: 'Leave this organization' });
    await leave.getByRole('button', { name: 'Leave' }).click();
    await leave.getByRole('button', { name: 'Yes, leave' }).click();
    await expect(leave.getByRole('alert')).toContainText('at least one active admin');
  });

  test('a staff member sees the team without its controls, and can leave', async ({ page }) => {
    const requests = await prepare(page, {
      'GET /me/contexts': [{ data: [context(asStaff)] }, { data: [] }],
      [`POST ${at}/leave`]: {},
    });
    await open(page, '/team');
    await expect(item(page, 'Ravi')).toBeVisible();
    await expect(page.getByRole('main').getByRole('button', { name: /^(Change|Suspend|Remove)/ })).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Invitations' })).toHaveCount(0);
    expect(requests.some((request) => request.url().endsWith('/invitations') && request.url().includes(ORG))).toBe(
      false,
    );
    await page.getByRole('button', { name: 'Leave' }).click();
    await page.getByRole('button', { name: 'Yes, leave' }).click();
    await expect(page).toHaveURL('/app');
    await expect(page.getByText('You do not belong to a hospital or centre')).toBeVisible();
  });

  test('the own address is not invited, however it is typed', async ({ page }) => {
    const requests = await prepare(page);
    await open(page, '/team');
    const panel = page.getByRole('region', { name: 'Invitations' });
    await panel.getByRole('button', { name: 'Invite a colleague' }).click();
    await expect(panel.getByLabel('Email address')).toBeFocused();
    await panel.getByLabel('Email address').fill('Asha@Example.com');
    await panel.getByRole('button', { name: 'Send the invitation' }).click();
    await expect(panel.getByLabel('Email address')).toHaveAccessibleDescription(/your own email address/);
    await expect(panel.getByText('on its way')).toHaveCount(0);
    expect(
      requests.some((request) => request.method() === 'POST' && request.url().endsWith(`${ORG}/invitations`)),
    ).toBe(false);
  });

  test('an invitation can be valid until a chosen date, up to 30 days ahead', async ({ page }) => {
    const requests = await prepare(page, { [`POST ${at}/invitations`]: { status: 201, data: sent } });
    await open(page, '/team');
    const panel = page.getByRole('region', { name: 'Invitations' });
    await panel.getByRole('button', { name: 'Invite a colleague' }).click();
    await expect(panel.getByLabel('Valid until')).toHaveCount(0);
    await panel.getByLabel('Email address').fill('meera@example.com');
    await panel.getByLabel('Valid for').selectOption('Choose a date…');
    const date = panel.getByLabel('Valid until');
    const send = panel.getByRole('button', { name: 'Send the invitation' });
    for (const wrong of ['', dayAfter(Date.now(), 0), dayAfter(Date.now(), 31)]) {
      await date.fill(wrong);
      await send.click();
      await expect(date).toHaveAccessibleDescription(new RegExp(`Choose a date from ${inDays(1)} to ${inDays(30)}`));
    }
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
    const posts = () =>
      requests.filter((request) => request.method() === 'POST' && request.url().endsWith('/invitations'));
    expect(posts()).toHaveLength(0);
    await date.fill(dayAfter(Date.now(), 10));
    await send.click();
    await expect(panel.getByText('on its way to meera@example.com')).toBeVisible();
    expect(posts()[0]?.postDataJSON()).toEqual({ email: 'meera@example.com', role: 'ORG_STAFF', validForDays: 10 });
  });

  test('an invitation is sent, refused when there already is one, and cancelled', async ({ page }) => {
    const requests = await prepare(page, {
      [`GET ${at}/invitations`]: [{ data: [] }, { data: [sent] }, { data: [] }],
      [`POST ${at}/invitations`]: [
        { status: 201, data: sent },
        { status: 409, error: 'CONFLICT' },
      ],
      [`DELETE ${at}/invitations/${sent.id}`]: {},
    });
    await open(page, '/team');
    const panel = page.getByRole('region', { name: 'Invitations' });
    await expect(panel.getByText('No invitation is waiting.')).toBeVisible();
    await panel.getByRole('button', { name: 'Invite a colleague' }).click();
    await panel.getByRole('button', { name: 'Send the invitation' }).click();
    await expect(panel.getByLabel('Email address')).toHaveAccessibleDescription(/Enter your email address/);
    await expect(panel.getByLabel('Valid for')).toHaveValue('7');
    await panel.getByLabel('Valid for').selectOption({ label: `14 days, until ${inDays(14)}` });
    await expectNoAccessibilityViolations(page);
    await panel.getByLabel('Email address').fill('meera@example.com');
    await panel.getByRole('button', { name: 'Send the invitation' }).click();
    await expect(page.locator(':focus')).toContainText('on its way to meera@example.com');
    await expect(panel.getByText('m***@example.com')).toBeVisible();
    expect(
      requests
        .find((request) => request.method() === 'POST' && request.url().endsWith(`${ORG}/invitations`))
        ?.postDataJSON(),
    ).toEqual({
      email: 'meera@example.com',
      role: 'ORG_STAFF',
      validForDays: 14,
    });
    await panel.getByRole('button', { name: 'Invite a colleague' }).click();
    await panel.getByLabel('Email address').fill('meera@example.com');
    await panel.getByRole('button', { name: 'Send the invitation' }).click();
    await expect(panel.getByRole('alert')).toContainText('already has an invitation');

    await panel.getByRole('button', { name: 'Cancel the invitation' }).click();
    await panel.getByRole('button', { name: 'Yes, cancel it' }).click();
    await expect(panel.getByText('No invitation is waiting.')).toBeVisible();
  });
});

test.describe('verification', () => {
  test('is asked for with a note, and the focus moves to the status', async ({ page }) => {
    const requests = await prepare(page, {
      [`GET ${at}`]: { data: { ...organization, registrationDetails: { gstin: null, registrationNumber: null } } },
      [`GET ${at}/verification-records`]: [verification('UNVERIFIED'), verification('PENDING', [review])],
      [`POST ${at}/verification-records`]: { status: 201, data: review },
    });
    await open(page, '/verification');
    await expect(page.getByText('Add a GSTIN or a registration number first')).toBeVisible();
    await page.getByLabel('Note for our team').fill('Call after 10');
    await page.getByRole('button', { name: 'Ask to be verified' }).click();
    await expect(page.getByText('You asked us to verify the organization')).toBeVisible();
    await expect(page.locator(':focus')).toContainText('Being checked');
    await expect(page.getByRole('button', { name: 'Ask to be verified' })).toHaveCount(0);
    expect(
      requests
        .find((request) => request.method() === 'POST' && request.url().endsWith('/verification-records'))
        ?.postDataJSON(),
    ).toEqual({
      applicantNote: 'Call after 10',
    });
  });

  test('a refusal shows its reason, and can be answered with a new request', async ({ page }) => {
    const refused = {
      ...review,
      status: 'REJECTED',
      decision: { outcome: 'REJECTED', reason: 'Nobody knew the applicant.', decidedAt: iso },
    };
    await prepare(page, { [`GET ${at}/verification-records`]: verification('REJECTED', [refused]) });
    await open(page, '/verification');
    await expect(page.getByText('What our team wrote')).toBeVisible();
    await expect(page.getByText('Nobody knew the applicant.').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Ask again' })).toBeVisible();
    await expectNoAccessibilityViolations(page);
  });

  test('a verified organization sees since when, and has nothing to send', async ({ page }) => {
    await prepare(page, { [`GET ${at}/verification-records`]: verification('VERIFIED') });
    await open(page, '/verification');
    await expect(page.getByText('since 25 Dec 2026')).toBeVisible();
    await expect(page.getByRole('main').getByRole('button')).toHaveCount(0);
  });
});
