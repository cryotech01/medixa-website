import { prepareApi, signedIn, user } from './api';
import { expect, expectNoAccessibilityViolations, expectNoHorizontalOverflow, test } from './fixtures';

/** The sign-in pages and the first signed-in page (design §5, slice W2), with prepared answers of the API. */
const TOKEN = 'a'.repeat(43);

const screens = [
  { path: '/login', heading: 'Sign in' },
  { path: '/register', heading: 'Create your account' },
  { path: '/forgot-password', heading: 'Forgot your password?' },
  { path: '/verify-email', heading: 'Get a new confirmation link' },
  { path: `/verify-email?token=${TOKEN}`, heading: 'Confirm your email address' },
  { path: '/reset-password', heading: 'This link no longer works' },
  { path: `/reset-password?token=${TOKEN}`, heading: 'Choose a new password' },
];

for (const { path, heading } of screens) {
  test(`${path.replace(TOKEN, '…')} is accessible, fits the screen and is never indexed`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page).toHaveTitle(/ \| DOTMEDIXA$/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    // A form sent before the page is ready must not put what was typed into the address.
    for (const form of await page.locator('form').all()) await expect(form).toHaveAttribute('method', 'post');
    if (/verify|reset/.test(path)) {
      await expect(page.locator('meta[name="referrer"]')).toHaveAttribute('content', 'no-referrer');
    }
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
  });
}

test('an empty registration form names every problem, in order, and calls nothing', async ({ page }) => {
  const requests = await prepareApi(page, {});
  await page.goto('/register');
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByLabel('Full name')).toBeFocused();
  await expect(page.getByLabel('Full name')).toHaveAccessibleDescription('Enter your full name');
  await expect(page.getByLabel('Email address')).toHaveAccessibleDescription('Enter your email address');
  await expect(page.getByLabel('Mobile number')).toHaveAccessibleDescription(/Enter an Indian mobile number/);
  await expect(page.getByRole('textbox', { name: 'Password' })).toHaveAccessibleDescription(/Use at least 10/);
  await expect(page.getByRole('checkbox')).toHaveAccessibleDescription(/Accept the terms of use/);
  await expectNoAccessibilityViolations(page);
  await expectNoHorizontalOverflow(page);
  expect(requests).toHaveLength(0);
});

test('registration sends the terms version of the API and shows field messages on their fields', async ({ page }) => {
  const requests = await prepareApi(page, {
    'GET /terms': { data: { version: '2027-01', url: 'https://dotmedixa.com/terms' } },
    'POST /auth/register': [
      { error: 'VALIDATION_ERROR', details: [{ path: 'email', message: 'Use another address' }] },
      { status: 202, data: { status: 'CHECK_EMAIL' } },
    ],
  });
  await page.goto('/register');
  await page.getByLabel('Full name').fill('Asha Kulkarni');
  await page.getByLabel('Email address').fill('asha@example.com');
  await page.getByLabel('Mobile number').fill('+91 98765-43210');
  await page.getByRole('textbox', { name: 'Password' }).fill('correct horse battery');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByLabel('Email address')).toHaveAccessibleDescription('Use another address');
  await expect(page.getByLabel('Email address')).toBeFocused();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeFocused();
  expect(requests.at(-1)?.postDataJSON()).toMatchObject({ termsVersion: '2027-01', captchaToken: 'dev-captcha-ok' });
});

test('sign-in says when to try again, and keeps what was typed', async ({ page }) => {
  await prepareApi(page, {
    'POST /auth/login': { status: 429, error: 'RATE_LIMITED', headers: { 'Retry-After': '840' } },
  });
  await page.goto('/login');
  await page.getByLabel('Email address').fill('asha@example.com');
  await page.getByRole('textbox', { name: 'Password' }).fill('correct horse battery');
  await page.getByRole('button', { name: 'Show password' }).click();
  await expect(page.getByRole('textbox', { name: 'Password' })).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Too many attempts. Please try again in 14 minutes.')).toBeVisible();
  await expect(page.getByLabel('Email address')).toHaveValue('asha@example.com');
  await expect(page.getByRole('button', { name: 'Sign in' })).not.toHaveAttribute('aria-disabled');
});

test('what someone types before the page is ready is kept', async ({ page }) => {
  const requests = await prepareApi(page, { 'POST /auth/login': { status: 401, error: 'INVALID_CREDENTIALS' } });
  let release = () => {};
  const ready = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/_next/static/**/*.js', async (route) => {
    await ready;
    await route.continue();
  });
  await page.goto('/login', { waitUntil: 'commit' });
  await page.getByLabel('Email address').fill('early@example.com');
  release();
  await page.waitForLoadState('networkidle');
  await page.getByRole('textbox', { name: 'Password' }).fill('correct horse battery');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('The email address or password is not correct.')).toBeVisible();
  expect(requests[0]?.postDataJSON()).toMatchObject({ email: 'early@example.com' });
});

test('an expired two-factor step goes back to the password, with the reason', async ({ page }) => {
  await prepareApi(page, {
    'POST /auth/login': { data: { mfaRequired: true, method: 'TOTP', challengeToken: TOKEN, expiresIn: 300 } },
    'POST /auth/mfa/verify': { status: 401, error: 'MFA_CHALLENGE_EXPIRED' },
  });
  await page.goto('/login');
  await page.getByLabel('Email address').fill('asha@example.com');
  await page.getByRole('textbox', { name: 'Password' }).fill('correct horse battery');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Enter your code' })).toBeFocused();
  await expectNoAccessibilityViolations(page);
  await page.getByLabel('6-digit code').fill('123 456');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeFocused();
  await expect(page.getByText(/Please sign in again/)).toBeVisible();
});

test('a team account without two-factor is sent to the admin app', async ({ page }) => {
  await prepareApi(page, {
    'POST /auth/login': { data: { mfaEnrollmentRequired: true, enrollmentToken: TOKEN, expiresIn: 300 } },
  });
  await page.goto('/login');
  await page.getByLabel('Email address').fill('asha@example.com');
  await page.getByRole('textbox', { name: 'Password' }).fill('correct horse battery');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Set up two-factor sign-in first' })).toBeFocused();
});

test.describe('/app', () => {
  test('shows the account, is accessible and fits the screen', async ({ page }) => {
    await prepareApi(page, { ...signedIn, 'GET /me': { data: { ...user, emailVerified: false } } });
    await page.goto('/app');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hello, Asha Kulkarni');
    await expect(page.getByText('Your email address is not confirmed yet')).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
  });

  test('loads nothing from any other company (design §2, C8)', async ({ page }) => {
    const hosts = new Set<string>();
    page.on('request', (request) => hosts.add(new URL(request.url()).host));
    await prepareApi(page, signedIn);
    await page.goto('/app');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hello, Asha Kulkarni');
    expect([...hosts].sort()).toEqual(['localhost:4000', 'localhost:4173']);
    const policy = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
    expect(policy).not.toContain('cloudflare');
  });

  test('without a session, opens the sign-in page', async ({ page }) => {
    await prepareApi(page, { 'POST /auth/refresh': { status: 401, error: 'REFRESH_INVALID' } });
    await page.goto('/app');
    await expect(page).toHaveURL('/login');
  });

  test('without a network, says so and tries again; it does not sign the person out', async ({ page }) => {
    await prepareApi(page, {
      ...signedIn,
      'POST /auth/refresh': [{ offline: true }, signedIn['POST /auth/refresh']],
    });
    await page.goto('/app');
    await expect(page.getByRole('heading', { name: 'We could not reach DOTMEDIXA' })).toBeFocused();
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hello, Asha Kulkarni');
  });

  test('asks for the current terms first, and opens after they are accepted (C10)', async ({ page }) => {
    const requests = await prepareApi(page, {
      ...signedIn,
      'GET /me': { data: { ...user, termsAcceptanceRequired: true } },
      'GET /terms': { data: { version: '2027-01', url: 'http://localhost:4173/terms' } },
      'POST /me/terms-acceptance': { data: user },
    });
    await page.goto('/app');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Our terms of use have changed');
    await expect(page.getByRole('link', { name: /Read the terms of use/ })).toHaveAttribute('href', /\/terms$/);
    await expectNoAccessibilityViolations(page);
    await page.getByRole('button', { name: 'I accept the terms of use' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hello, Asha Kulkarni');
    const accepted = requests.find((request) => request.url().endsWith('/terms-acceptance'));
    expect(accepted?.postDataJSON()).toEqual({ version: '2027-01' });
  });

  test('a sign-out that does not reach the API is not claimed', async ({ page }) => {
    await prepareApi(page, { ...signedIn, 'POST /auth/logout': { offline: true } });
    await page.goto('/app');
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByText(/You are still signed in/)).toBeVisible();
    await expect(page).toHaveURL('/app');
    await expectNoHorizontalOverflow(page);
  });
});

test('public pages link to sign-in without loading any app code', async ({ page, isMobile }) => {
  const requested: string[] = [];
  page.on('request', (request) => requested.push(request.url()));
  await page.goto('/');
  if (isMobile) await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(page.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/app');
  await page.waitForLoadState('networkidle');
  expect(requested.filter((url) => /localhost:4000|\/(app|login)(\.|\/|\?|$)/.test(url))).toEqual([]);
});

test('the brand panel is for wide screens: phones do not show it and do not download its picture', async ({
  page,
  isMobile,
}) => {
  const pictures: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/images/login-')) pictures.push(request.url());
  });
  await page.goto('/login', { waitUntil: 'networkidle' });
  const panel = page.getByRole('complementary', { name: 'About DOTMEDIXA' });
  if (isMobile) {
    await expect(panel).toBeHidden();
    expect(pictures).toEqual([]);
  } else if ((page.viewportSize()?.width ?? 0) >= 1024) {
    await expect(panel).toBeVisible();
    await expect.poll(() => pictures.length).toBe(1);
  }
});

test('the parts of a step move in once, and not at all with reduced motion', async ({ page }) => {
  const animations = () =>
    page.locator('.step-in form').evaluate((form) => {
      const { animationName, animationIterationCount } = getComputedStyle(form);
      return { animationName, animationIterationCount };
    });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/login');
  expect(await animations()).toEqual({ animationName: 'step-in', animationIterationCount: '1' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect((await animations()).animationName).toBe('none');
});
