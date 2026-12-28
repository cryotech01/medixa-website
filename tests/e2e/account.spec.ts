import type { Page } from '@playwright/test';

import { prepareApi, signedIn, user } from './api';
import { expect, expectNoAccessibilityViolations, expectNoHorizontalOverflow, test } from './fixtures';

/** The account area (design §5, slice W3), with prepared answers of the API. */
const TOKEN = 'a'.repeat(43);
const ORGANIZATION = 'b'.repeat(24);
const INVITATION = 'c'.repeat(24);
const tokens = { accessToken: 'new-token', expiresIn: 600 };
const codes = Array.from({ length: 10 }, (_, index) => `AB${index}2-CD34-EF56`);

const device = {
  id: 'd'.repeat(24),
  device: 'Chrome on Windows',
  client: 'WEBSITE',
  ip: '203.0.113.7',
  createdAt: '2026-12-24T05:00:00.000Z',
  lastRefreshedAt: '2026-12-25T05:30:00.000Z',
  expiresAt: '2027-01-24T05:00:00.000Z',
  current: true,
};
const phoneDevice = { ...device, id: 'e'.repeat(24), device: 'Safari on iPhone', current: false };

const invitation = {
  id: INVITATION,
  organization: { id: ORGANIZATION, name: 'Sahyadri Imaging Centre', type: 'DIAGNOSTIC_CENTRE', city: 'PUNE' },
  role: 'ORG_STAFF',
  designation: 'Radiographer',
  invitedBy: { fullName: 'Ravi Deshpande' },
  expiresAt: '2027-01-01T05:00:00.000Z',
};

const notice = (id: string, title: string, readAt: string | null) => ({
  id: id.repeat(24),
  type: 'ORG_INVITATION',
  context: { type: 'ACCOUNT', organizationId: null },
  title,
  body: 'You are now a member.',
  link: null,
  createdAt: '2026-12-25T05:00:00.000Z',
  readAt,
});

const contexts = [
  {
    type: 'ORGANIZATION',
    organization: {
      id: ORGANIZATION,
      name: 'Sahyadri Imaging Centre',
      type: 'DIAGNOSTIC_CENTRE',
      status: 'ACTIVE',
      verificationStatus: 'VERIFIED',
    },
    role: 'ORG_ADMIN',
    permissions: [],
  },
  { type: 'STAFF', roles: ['SUPPORT'], permissions: [] },
];

const password = (page: Page) => page.getByRole('textbox', { name: 'Current password' });

for (const { path, heading, editable } of [
  { path: '/app/account', heading: 'Account', editable: 3 },
  { path: '/app/security', heading: 'Security', editable: 2 },
  { path: '/app/notifications', heading: 'Notifications', editable: 0 },
]) {
  test(`${path} is accessible, fits the screen and is never indexed`, async ({ page }) => {
    await prepareApi(page, {
      ...signedIn,
      'GET /auth/sessions': { data: [device, phoneDevice] },
      'GET /me/notifications': {
        data: [notice('1', 'You joined a centre', null), notice('2', 'Your password was changed', device.createdAt)],
        meta: { nextCursor: null },
      },
    });
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.getByRole('link', { name: heading, exact: true })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByText('Loading…')).toHaveCount(0);
    const closed = page.getByRole('main').locator('button[aria-expanded="false"]');
    await expect(closed).toHaveCount(editable);
    for (let left = editable; left > 0; left -= 1) await closed.first().click();
    await expect(page.locator('form')).toHaveCount(editable);
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
  });
}

test.describe('home', () => {
  test('opens the workspace of an organization, remembers it at the API, and leaves team work out', async ({
    page,
  }) => {
    const requests = await prepareApi(page, {
      ...signedIn,
      'GET /me/contexts': { data: contexts },
      'POST /me/active-context': {},
      [`GET /organizations/${ORGANIZATION}/members`]: { data: [] },
      'GET /me/notifications/unread-count': {
        data: { total: 2, byContext: [{ type: 'ORGANIZATION', organizationId: ORGANIZATION, unread: 2 }] },
      },
    });
    await page.goto('/app');
    const cards = page.getByRole('region', { name: 'Where you work' }).getByRole('link');
    await expect(cards).toHaveCount(1);
    await expect(cards).toContainText('2 new');
    await expectNoAccessibilityViolations(page);
    await cards.click();
    await expect(page).toHaveURL(`/app?org=${ORGANIZATION}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sahyadri Imaging Centre');
    await expect
      .poll(() => requests.find((request) => request.url().endsWith('/active-context'))?.postDataJSON())
      .toEqual({
        type: 'ORGANIZATION',
        organizationId: ORGANIZATION,
      });
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
  });

  test('each workspace has its own menu, and the switcher works by keyboard', async ({ page }) => {
    await prepareApi(page, {
      ...signedIn,
      'GET /me/contexts': { data: contexts },
      'POST /me/active-context': {},
      [`GET /organizations/${ORGANIZATION}/members`]: { data: [] },
      'GET /me/notifications': { data: [], meta: { nextCursor: null } },
    });
    await page.goto(`/app?org=${ORGANIZATION}`);
    const menu = page.getByRole('navigation', { name: 'Sahyadri Imaging Centre' }).getByRole('link');
    await expect(menu).toHaveText(['Overview', 'Jobs', 'Equipment', 'Team', 'Organization']);
    await expect(menu.first()).toHaveAttribute('aria-current', 'page');

    // The bell does not leave the workspace.
    await page.getByRole('link', { name: 'Notifications' }).click();
    await expect(page).toHaveURL(`/app/notifications?org=${ORGANIZATION}`);
    await expect(menu).toHaveCount(5);

    const switcher = page.getByRole('button', { name: /Change workspace, now Sahyadri/ });
    const list = page.getByRole('list', { name: 'Workspaces' });
    await switcher.press('Enter');
    await expect(list.getByRole('link', { name: /Sahyadri/ })).toHaveAttribute('aria-current', 'true');
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
    await switcher.press('Escape');
    await expect(list).toHaveCount(0);
    await expect(switcher).toBeFocused();
    await switcher.click();
    await page.getByRole('heading', { level: 1 }).click();
    await expect(list).toHaveCount(0);
    await switcher.click();
    await list.getByRole('link', { name: /Personal account/ }).click();
    await expect(page).toHaveURL('/app');
    await expect(page.getByRole('navigation', { name: 'Personal account' }).getByRole('link')).toHaveText([
      'Home',
      'Account',
      'Security',
    ]);
  });

  test('a waiting invitation is accepted on the page, without the emailed link', async ({ page }) => {
    const requests = await prepareApi(page, {
      ...signedIn,
      'GET /me/contexts': [{ data: [] }, { data: contexts }],
      'GET /me/invitations': [{ data: [invitation] }, { data: [invitation] }, { data: [] }],
      [`GET /organizations/${ORGANIZATION}/members`]: { data: [] },
      [`POST /me/invitations/${INVITATION}/accept`]: [
        { status: 409, error: 'INVALID_STATE_TRANSITION' },
        { data: { organizationId: ORGANIZATION, name: 'Sahyadri Imaging Centre', role: 'ORG_STAFF' } },
      ],
    });
    await page.goto('/app');
    const panel = page.getByRole('region', { name: 'You are invited' });
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
    await panel.getByRole('button', { name: 'Accept and join' }).click();
    await expect(panel.getByRole('alert')).toContainText('suspended or full');
    await panel.getByRole('button', { name: 'Accept and join' }).click();
    await expect(page).toHaveURL(`/app?org=${ORGANIZATION}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sahyadri Imaging Centre');
    const accepted = requests.filter((request) => request.url().endsWith('/accept'));
    expect(accepted.at(-1)?.postDataJSON()).toEqual({});
  });

  test('shows a waiting invitation, which can be declined after a question', async ({ page }) => {
    const requests = await prepareApi(page, {
      ...signedIn,
      'GET /me/invitations': [{ data: [invitation] }, { data: [] }],
      [`POST /me/invitations/${INVITATION}/decline`]: {},
    });
    await page.goto('/app');
    const panel = page.getByRole('region', { name: 'You are invited' });
    await expect(panel).toContainText('Sahyadri Imaging Centre (Diagnostic centre, Pune)');
    await panel.getByRole('button', { name: 'Decline' }).click();
    expect(requests.some((request) => request.url().endsWith('/decline'))).toBe(false);
    await expect(panel.getByRole('button', { name: 'Decline it' })).toBeFocused();
    await panel.getByRole('button', { name: 'Decline it' }).click();
    await expect(panel).toHaveCount(0);
  });

  test('a list that does not load can be tried again', async ({ page }) => {
    await prepareApi(page, { ...signedIn, 'GET /me/contexts': [{ status: 403, error: 'FORBIDDEN' }, { data: [] }] });
    await page.goto('/app');
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByText('You do not belong to a hospital or centre')).toBeVisible();
  });
});

test.describe('account', () => {
  test('changes the name, and the focus returns to its button', async ({ page }) => {
    const requests = await prepareApi(page, { ...signedIn, 'PATCH /me': { data: { ...user, fullName: 'Asha Rao' } } });
    await page.goto('/app/account');
    await page.getByRole('button', { name: 'Change name' }).click();
    await expect(page.getByLabel('Full name')).toBeFocused();
    await page.getByLabel('Full name').fill('Asha Rao');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Your name is changed.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Change name' })).toBeFocused();
    expect(requests.at(-1)?.postDataJSON()).toEqual({ fullName: 'Asha Rao' });
  });

  test('puts a wrong password and a wrong code on their own fields', async ({ page }) => {
    const requests = await prepareApi(page, {
      ...signedIn,
      'GET /me': { data: { ...user, twoFactorEnabled: true } },
      'POST /me/email-change': [
        { status: 401, error: 'INVALID_CREDENTIALS' },
        { status: 401, error: 'MFA_INVALID_CODE' },
        { status: 202, data: {} },
      ],
    });
    await page.goto('/app/account');
    await page.getByRole('button', { name: 'Change email address' }).click();
    await page.getByLabel('New email address').fill('new@example.com');
    await password(page).fill('a password');
    await page.getByLabel('Code', { exact: true }).fill('123 456');
    const send = page.getByRole('button', { name: 'Send the link' });
    await send.click();
    await expect(password(page)).toHaveAccessibleDescription(/not correct/);
    await send.click();
    await expect(page.getByLabel('Code', { exact: true })).toHaveAccessibleDescription(/not correct/);
    await page.getByLabel('Code', { exact: true }).fill('ab12-cd34-ef56');
    await send.click();
    await expect(page.getByText(/Check new@example.com/)).toBeVisible();
    const sent = requests.filter((request) => request.url().endsWith('/email-change'));
    expect(sent[0]?.postDataJSON()).toEqual({
      newEmail: 'new@example.com',
      currentPassword: 'a password',
      code: '123456',
    });
    expect(sent[2]?.postDataJSON()).toMatchObject({ recoveryCode: 'ab12-cd34-ef56' });
  });

  test('refuses a file that is no photo, and uploads one that is', async ({ page }) => {
    const requests = await prepareApi(page, { ...signedIn, 'PUT /me/photo': { data: user } });
    await page.goto('/app/account');
    const input = page.getByLabel('Add a photo');
    await input.setInputFiles({ name: 'a.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') });
    await expect(page.getByText('Choose a JPEG or PNG photo.')).toBeVisible();
    expect(requests.some((request) => request.method() === 'PUT')).toBe(false);
    await input.setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('x') });
    await expect.poll(() => requests.some((request) => request.method() === 'PUT')).toBe(true);
    const upload = requests.find((request) => request.method() === 'PUT');
    expect(await upload?.headerValue('content-type')).toContain('multipart/form-data');
    await expect(page.getByText('Choose a JPEG or PNG photo.')).toHaveCount(0);
  });
});

test.describe('security', () => {
  test('turns two-factor sign-in on; the recovery codes stay on screen until they are saved', async ({
    page,
    isMobile,
  }) => {
    const requests = await prepareApi(page, {
      ...signedIn,
      'GET /auth/sessions': { data: [device] },
      'POST /auth/mfa/totp/setup': {
        data: {
          secret: 'JBSWY3DPEHPK3PXP',
          otpauthUri: 'otpauth://totp/DOTMEDIXA?secret=JBSWY3DPEHPK3PXP',
          expiresIn: 600,
        },
      },
      'POST /auth/mfa/totp/enable': { data: { ...tokens, recoveryCodes: codes } },
    });
    await page.goto('/app/security');
    await page.getByRole('button', { name: 'Turn on two-factor sign-in' }).click();
    await password(page).fill('a password');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByText('JBSW Y3DP EHPK 3PXP')).toBeVisible();
    // A phone cannot scan its own screen.
    await expect(page.getByRole('img', { name: 'QR code for your authenticator app' })).toBeVisible({
      visible: !isMobile,
    });
    await expectNoAccessibilityViolations(page);
    await page.getByLabel('6-digit code').fill('123456');
    await page.getByRole('button', { name: 'Turn on', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Save your recovery codes now' })).toBeFocused();
    for (const code of codes) await expect(page.getByText(code)).toBeVisible();
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
    // This tab must not start again on its own announcement: that would take the codes away.
    expect(requests.filter((request) => request.url().endsWith('/auth/refresh'))).toHaveLength(1);
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download' }).click();
    expect((await download).suggestedFilename()).toBe('dotmedixa-recovery-codes.txt');
    await page.getByRole('button', { name: 'I have saved them' }).click();
    await expect(page.getByText(codes[0] ?? '')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Turn off two-factor sign-in' })).toBeVisible();
  });

  test('changes the password and goes on with the new token', async ({ page }) => {
    const requests = await prepareApi(page, {
      ...signedIn,
      'GET /auth/sessions': { data: [device] },
      'POST /auth/password/change': { data: tokens },
    });
    await page.goto('/app/security');
    await page.getByRole('button', { name: 'Change password' }).click();
    await password(page).fill('a password');
    await page.getByRole('textbox', { name: 'New password' }).fill('a brand new passphrase');
    await page.getByRole('button', { name: 'Change the password' }).click();
    await expect(page.getByText('Your password is changed.')).toBeVisible();
    await page.getByRole('link', { name: 'Home', exact: true }).click();
    await expect.poll(() => requests.at(-1)?.headerValue('authorization')).toBe('Bearer new-token');
  });

  test('signs another device out, and then every device', async ({ page }) => {
    await prepareApi(page, {
      ...signedIn,
      'POST /auth/refresh': [signedIn['POST /auth/refresh'], { status: 401, error: 'REFRESH_INVALID' }],
      'GET /auth/sessions': [{ data: [device, phoneDevice] }, { data: [device] }],
      [`DELETE /auth/sessions/${phoneDevice.id}`]: {},
      'POST /auth/logout-all': {},
    });
    await page.goto('/app/security');
    await page.getByRole('button', { name: 'Sign out Safari on iPhone' }).click();
    await expect(page.getByText('Safari on iPhone')).toHaveCount(0);
    await expect(page.getByText('This device')).toBeVisible();
    await page.getByRole('button', { name: 'Sign out everywhere' }).click();
    await page.getByRole('button', { name: 'Sign out everywhere' }).click();
    await expect(page).toHaveURL('/login');
  });
});

test('notifications: the count, older ones, and marking all as read', async ({ page }) => {
  const count = signedIn['GET /me/notifications/unread-count'];
  const first = notice('1', 'You joined a centre', null);
  const older = { data: [notice('2', 'An older notice', device.createdAt)], meta: { nextCursor: null } };
  const requests = await prepareApi(page, {
    ...signedIn,
    'GET /me/notifications/unread-count': [{ data: { ...count.data, total: 1 } }, count],
    'GET /me/notifications': [
      { data: [first], meta: { nextCursor: 'next' } },
      older,
      { data: [{ ...first, readAt: device.createdAt }], meta: { nextCursor: 'next' } },
      older,
    ],
    'POST /me/notifications/read-all': { data: { updated: 1 } },
  });
  await page.goto('/app/notifications');
  await expect(page.getByRole('link', { name: 'Notifications (1 unread)' })).toBeVisible();
  await page.getByRole('button', { name: 'Show older' }).click();
  await expect(page.getByRole('heading', { name: 'An older notice' })).toBeVisible();
  expect(new URL(requests.at(-1)?.url() ?? '').searchParams.get('cursor')).toBe('next');
  await page.getByRole('button', { name: 'Mark all as read' }).click();
  await expect(page.getByRole('link', { name: 'Notifications', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Mark/ })).toHaveCount(0);
});

test('notifications lead to the invitation, and count as read then', async ({ page }) => {
  const requests = await prepareApi(page, {
    ...signedIn,
    'GET /me/notifications': {
      data: [notice('1', 'You are invited to join an organization', null)],
      meta: { nextCursor: null },
    },
    [`POST /me/notifications/${'1'.repeat(24)}/read`]: { data: {} },
    'GET /me/invitations': { data: [invitation] },
  });
  await page.goto('/app/notifications');
  await page.getByRole('link', { name: 'See the invitation' }).click();
  await expect(page.getByRole('region', { name: 'You are invited' })).toBeVisible();
  await expect.poll(() => requests.some((request) => request.url().endsWith('/read'))).toBe(true);
});

test.describe('emailed links', () => {
  const invitationLink = `/invitations?id=${INVITATION}&token=${TOKEN}`;

  test('an invitation asks a signed-out person to sign in, and keeps its token to itself', async ({ page }) => {
    await prepareApi(page, { 'POST /auth/refresh': { status: 401, error: 'REFRESH_INVALID' } });
    await page.goto(invitationLink);
    await expect(page.getByText(/You then find it on your home page/)).toBeVisible();
    await expect(page.locator('meta[name="referrer"]')).toHaveAttribute('content', 'no-referrer');
    await expect(page.getByRole('main').getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
  });

  test('an invitation is accepted with the emailed token', async ({ page }) => {
    const requests = await prepareApi(page, {
      ...signedIn,
      'GET /me/invitations': { data: [invitation] },
      [`POST /me/invitations/${INVITATION}/accept`]: {
        data: { organizationId: ORGANIZATION, name: 'Sahyadri Imaging Centre', role: 'ORG_STAFF' },
      },
    });
    await page.goto(invitationLink);
    await expect(page.getByRole('heading', { name: 'Join Sahyadri Imaging Centre' })).toBeFocused();
    await expectNoAccessibilityViolations(page);
    await page.getByRole('button', { name: 'Accept and join' }).click();
    await expect(page.getByRole('heading', { name: 'You joined Sahyadri Imaging Centre' })).toBeFocused();
    expect(requests.at(-1)?.postDataJSON()).toEqual({ token: TOKEN });
    await expect(page.getByRole('link', { name: 'Continue' })).toHaveAttribute('href', `/app?org=${ORGANIZATION}`);
  });

  test('an invitation for someone else, or for an unconfirmed address, says what to do', async ({ page }) => {
    await prepareApi(page, {
      ...signedIn,
      'GET /me/invitations': [{ status: 403, error: 'EMAIL_NOT_VERIFIED' }, { data: [] }],
    });
    await page.goto(invitationLink);
    await expect(page.getByRole('heading', { name: 'Confirm your email address first' })).toBeFocused();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'This invitation cannot be used' })).toBeFocused();
    await expect(page.getByText('asha@example.com')).toBeVisible();
  });

  test('a new email address is confirmed, or the link says that it no longer works', async ({ page }) => {
    await prepareApi(page, {
      ...signedIn,
      'POST /auth/email-change/confirm': [
        { data: { ...tokens, user: { ...user, email: 'new@example.com' } } },
        { error: 'VALIDATION_ERROR' },
      ],
    });
    const link = `/confirm-email-change?token=${TOKEN}`;
    await page.goto(link);
    await expect(page.locator('meta[name="referrer"]')).toHaveAttribute('content', 'no-referrer');
    await page.getByRole('button', { name: 'Confirm the new address' }).click();
    await expect(page.getByRole('heading', { name: 'Your email address is changed' })).toBeFocused();
    await expect(page.getByText('new@example.com')).toBeVisible();
    await expectNoAccessibilityViolations(page);
    await page.goto(link);
    await page.getByRole('button', { name: 'Confirm the new address' }).click();
    await expect(page.getByRole('heading', { name: 'This link no longer works' })).toBeFocused();
  });
});
