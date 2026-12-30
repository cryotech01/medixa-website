import { readFileSync } from 'node:fs';
import path from 'node:path';

import type { Page, Request } from '@playwright/test';

import { dayAfter } from '../../src/lib/format/dates';

import { prepareApi, signedIn, type Answer } from './api';
import { API_ORIGIN, expect, expectNoAccessibilityViolations, expectNoHorizontalOverflow, test } from './fixtures';

/** Work from the engineer's side (design §5, slice W7), with prepared answers of the API. */
const CT = '1'.repeat(24);
const JOB = '7'.repeat(24);
const RESPONSE = '8'.repeat(24);
const ASSIGNMENT = '5'.repeat(24);
const iso = '2026-12-25T05:00:00.000Z';

const suspended = ['pro.profile.view', 'pro.assignments.view', 'pro.assignments.wrapUp'];
const unverified = [...suspended, 'pro.profile.manage', 'pro.jobs.browse'];
const verified = [...unverified, 'pro.jobs.respond', 'pro.thread.post', 'pro.requests.create'];
const engineer = (permissions: string[]) => ({
  'GET /me/contexts': {
    data: [
      {
        type: 'PROFESSIONAL',
        profileStatus: 'ACTIVE',
        capabilities: [
          {
            type: 'SERVICE_ENGINEER',
            verificationStatus: 'VERIFIED',
            effectivelyVerified: permissions.includes('pro.jobs.respond'),
          },
        ],
        permissions,
      },
    ],
  },
});
const profile = {
  headline: null,
  bio: null,
  experienceYears: 12,
  specializations: [],
  serviceCities: ['PUNE', 'MUMBAI'],
  supportedCategoryIds: [CT],
  oemQualifications: [],
  isAcceptingJobs: true,
  capabilities: [{ type: 'SERVICE_ENGINEER', verificationStatus: 'VERIFIED', verifiedUntil: null }],
  identityVerification: { status: 'VERIFIED', verifiedUntil: null },
  status: 'ACTIVE',
  statusReason: null,
};
const photo = {
  id: 'c'.repeat(24),
  url: `${API_ORIGIN}/files/a.png`,
  thumbnailUrl: `${API_ORIGIN}/files/a-small.png`,
  expiresAt: iso,
  width: 400,
  height: 300,
  uploadedAt: iso,
};
const row = {
  id: JOB,
  jobRef: 'MDX-PUN-000123',
  view: 'FULL',
  jobType: { key: 'BREAKDOWN_REPAIR', name: 'Breakdown repair' },
  equipment: { categoryId: CT, categoryCode: 'CT', brandName: 'GE HealthCare', model: 'Optima CT660' },
  title: 'CT scanner does not start',
  city: 'PUNE',
  urgency: 'CRITICAL',
  postedAt: iso,
  canRespondAs: ['SERVICE_ENGINEER'],
  photoCount: 1,
  area: 'Erandwane' as string | null,
  requesterType: 'ORGANIZATION',
  responseCount: 2,
};
const job = {
  ...row,
  status: 'OPEN',
  faultDescription: 'The gantry shows error 42 at start-up.',
  preferredSchedule: { from: iso, to: null, note: 'After 6 pm' },
  photos: [photo] as object[],
};
const summary = {
  id: JOB,
  jobRef: row.jobRef,
  title: row.title,
  jobType: row.jobType,
  equipment: { categoryCode: 'CT', brandName: 'GE HealthCare', model: 'Optima CT660' },
  city: 'PUNE',
  urgency: 'CRITICAL',
  status: 'OPEN',
  onHold: false,
  postedAt: iso,
};
const quote = {
  type: 'FIXED',
  amountPaise: 1_250_000,
  maxAmountPaise: null as number | null,
  currency: 'INR',
  includes: 'Visit and repair' as string | null,
};
const response = {
  id: RESPONSE,
  respondedAs: 'SERVICE_ENGINEER',
  availability: { earliestAt: iso, note: 'Weekdays after 6 pm' },
  quote,
  quoteHistory: [] as object[],
  message: 'I have repaired this model before.' as string | null,
  status: 'SUBMITTED',
  threadMessageCount: 1,
  respondedAt: iso,
  updatedAt: iso,
  job: summary,
};
const thread = {
  open: true,
  messageCount: 1,
  messageLimit: 50,
  messages: [
    { id: 'd'.repeat(24), authorSide: 'REQUESTER', mine: false, body: 'Is the tube included?', createdAt: iso },
  ],
};
const assignment = {
  id: ASSIGNMENT,
  status: 'PENDING_INTRODUCTION',
  response,
  selectedAt: iso,
  connectedAt: null as string | null,
  notTakenDeadline: null,
  coverageEndsAt: null,
  notTaken: null,
  cancellation: null as object | null,
  completionReport: null,
  completion: null,
  job: { ...summary, status: 'PROFESSIONAL_SELECTED' },
  organization: null as object | null,
};
const list = (data: object[], nextCursor: string | null = null) => ({ data, meta: { nextCursor, limit: 20 } });

const FEED = 'GET /professional/jobs/feed';
const OPEN_JOB = `GET /professional/jobs/${JOB}`;
const RESPONSES = 'GET /professional/responses';
const ONE = `/professional/responses/${RESPONSE}`;
const ASSIGNED = `/professional/assignments/${ASSIGNMENT}`;

async function prepare(page: Page, answers: Record<string, Answer | Answer[]> = {}) {
  const requests = await prepareApi(page, {
    ...signedIn,
    ...engineer(verified),
    'GET /professional/profile': { data: profile },
    'GET /catalog/cities': { data: [] },
    'GET /catalog/equipment-categories': {
      data: [
        { id: CT, code: 'CT', name: 'CT' },
        { id: '2'.repeat(24), code: 'MRI', name: 'MRI' },
      ],
    },
    'GET /catalog/equipment-brands': { data: [] },
    'GET /catalog/job-types': {
      data: [
        { key: 'BREAKDOWN_REPAIR', name: 'Breakdown repair', respondingCapabilities: ['SERVICE_ENGINEER'] },
        { key: 'CLEANING', name: 'Cleaning', respondingCapabilities: ['SERVICE_TECHNICIAN'] },
      ],
    },
    [FEED]: list([row]),
    [OPEN_JOB]: { data: job },
    [RESPONSES]: list([]),
    [`GET ${ONE}`]: { data: response },
    [`GET ${ONE}/messages`]: { data: thread },
    'GET /professional/assignments': list([assignment]),
    [`GET ${ASSIGNED}`]: { data: assignment },
    'GET /professional/connects': {
      data: {
        plan: 'TRIAL',
        connectsPerMonth: null,
        month: { startsAt: iso, consumed: 3, restored: 1, used: 2 },
      },
    },
    ...answers,
  });
  await page.route(`${API_ORIGIN}/files/**`, (route) =>
    route.fulfill({ contentType: 'image/png', body: readFileSync(path.resolve('public/apple-touch-icon.png')) }),
  );
  return requests;
}
const all = (requests: Request[], call: string) =>
  requests.filter((item) => `${item.method()} ${new URL(item.url()).pathname.replace('/api/v1', '')}` === call);
const open = (page: Page, screen: string, id = '') =>
  page.goto(`/app/work${screen}?as=professional${id ? `&id=${id}` : ''}`);

for (const [screen, id, heading] of [
  ['', '', 'Find work'],
  ['/job', JOB, 'Job'],
  ['/responses', '', 'Your responses'],
  ['/response', RESPONSE, 'Your response'],
  ['/assignments', '', 'Your assignments'],
  ['/assignment', ASSIGNMENT, 'Assignment'],
] as const) {
  test(`/app/work${screen} is accessible, fits the screen and is never indexed`, async ({ page }) => {
    await prepare(page, screen === '/responses' ? { [RESPONSES]: list([response]) } : {});
    await open(page, screen, id);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    const menu = page.getByRole('navigation', { name: 'Service engineer or technician' });
    await expect(menu.getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('main').getByText('Loading…')).toHaveCount(0);
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
    // The three tabs stand in one row, also on the smallest phone.
    const tabs = page.getByRole('navigation', { name: 'Your work' });
    if ((await tabs.count()) > 0) expect((await tabs.boundingBox())?.height).toBeLessThan(60);
  });
}

test.describe('find work', () => {
  test('filters by what the engineer does, shows more, and marks answered jobs', async ({ page }) => {
    const second = { ...row, id: '6'.repeat(24), title: 'Maintenance of the CT', urgency: 'NORMAL', responseCount: 0 };
    const requests = await prepare(page, {
      [FEED]: [list([row], 'next'), list([second]), list([])],
      [RESPONSES]: list([response]),
    });
    await open(page, '');
    const first = page.getByRole('link', { name: /CT scanner does not start/ });
    await expect(first).toContainText('You responded');
    await expect(first).toContainText('Erandwane, Pune');
    await expect(first).toContainText('2 responses');
    await page.getByRole('button', { name: 'Show more' }).click();
    await expect(page.getByRole('link', { name: /Maintenance of the CT/ })).toContainText('no responses yet');
    await expect(page.getByLabel('Machine').getByRole('option')).toHaveText(['All machines', 'CT']);
    await expect(page.getByLabel('Kind of work').getByRole('option')).toHaveText(['All kinds', 'Breakdown repair']);
    await page.getByLabel('City').selectOption('Mumbai');
    await expect(page.getByText('Nothing fits this choice')).toBeVisible();
    expect(new URL(all(requests, FEED).at(-1)?.url() ?? '').search).toContain('city=MUMBAI');
  });

  test('jobs count against a daily quota, so they are asked for only when the person wants them', async ({ page }) => {
    const requests = await prepare(page);
    await open(page, '');
    await page.getByRole('link', { name: /CT scanner/ }).click();
    await expect(page.getByRole('region', { name: job.title })).toBeVisible();
    await page.getByRole('link', { name: 'All open jobs' }).click();
    await expect(page.getByRole('link', { name: /CT scanner/ })).toBeVisible();
    // Coming back to the browser tab.
    await page.evaluate(() => window.dispatchEvent(new Event('visibilitychange')));
    await page.getByRole('link', { name: /CT scanner/ }).click();
    await expect(page.getByRole('region', { name: job.title })).toBeVisible();
    expect(all(requests, FEED)).toHaveLength(1);
    expect(all(requests, OPEN_JOB)).toHaveLength(1);
    await page.getByRole('link', { name: 'All open jobs' }).click();
    await page.getByRole('button', { name: 'Look for new jobs' }).click();
    await expect.poll(() => all(requests, FEED).length).toBe(2);
  });

  test('says when the quota is used up, and keeps the jobs already shown', async ({ page }) => {
    await prepare(page, {
      [FEED]: [list([row], 'next'), { status: 429, error: 'QUOTA_EXCEEDED', headers: { 'Retry-After': '3600' } }],
    });
    await open(page, '');
    await page.getByRole('button', { name: 'Show more' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'You can look at more after midnight' })).toBeVisible();
    await expect(page.getByRole('link', { name: /CT scanner/ })).toBeVisible();
  });

  test('someone not verified yet sees the short view, and how to go on', async ({ page }) => {
    const launch = { ...job, view: 'LAUNCH', canRespondAs: [], photos: [] } as Partial<typeof job>;
    delete launch.area;
    delete launch.requesterType;
    delete launch.responseCount;
    await prepare(page, { ...engineer(unverified), [FEED]: list([launch]), [OPEN_JOB]: { data: launch } });
    await open(page, '');
    await expect(page.getByRole('link', { name: 'Open your verification' })).toBeVisible();
    await page.getByRole('link', { name: /CT scanner/ }).click();
    await expect(page.getByText('This job has 1 photo.')).toBeVisible();
    await expect(page.getByText('You can respond once our team has verified you.')).toBeVisible();
    await expect(page.getByText('Posted by')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Send your response' })).toHaveCount(0);
  });

  test('a job that is gone says so; a suspended engineer sees no jobs', async ({ page }) => {
    const requests = await prepare(page, { [OPEN_JOB]: { status: 404, error: 'NOT_FOUND' } });
    await open(page, '/job', JOB);
    await expect(page.getByText('This job is not open any more')).toBeVisible();
    // Jobs that do not exist count as probing, so there is no second try.
    expect(all(requests, OPEN_JOB)).toHaveLength(1);
    const later = await prepare(page, engineer(suspended));
    await open(page, '');
    await expect(page.getByText('You cannot look at jobs at the moment.')).toBeVisible();
    expect(all(later, FEED)).toHaveLength(0);
  });
});

test.describe('respond', () => {
  test('says what is missing, then sends the charge and the time', async ({ page }) => {
    const requests = await prepare(page, {
      [`POST /professional/jobs/${JOB}/responses`]: [
        { status: 422, error: 'CONTACT_DETAILS_NOT_ALLOWED', details: [{ path: 'message', message: 'Contains' }] },
        { status: 201, data: response },
      ],
    });
    await open(page, '/job', JOB);
    await expect(page.getByRole('img', { name: `Photo 1 of ${job.title}` })).toBeVisible();
    await expect(page.getByRole('region', { name: job.title })).toContainText('A hospital or diagnostic centre');
    await page.getByRole('radio', { name: 'Estimate' }).check();
    await page.getByLabel('To, in rupees').fill('100');
    const send = page.getByRole('button', { name: 'Send your response' });
    await send.click();
    await expect(page.getByLabel('From, in rupees')).toHaveAccessibleDescription(/like 2,500/);
    await expect(page.getByLabel('When could you come')).toHaveAccessibleDescription(/Choose the day and time/);
    await page.getByLabel('From, in rupees').fill('2,500');
    await page.getByLabel('When could you come').fill('2020-01-01T10:00');
    await send.click();
    await expect(page.getByLabel('To, in rupees')).toHaveAccessibleDescription(/more than the lower amount/);
    await expect(page.getByLabel('When could you come')).toHaveAccessibleDescription(/from now on/);
    await expectNoAccessibilityViolations(page);
    expect(all(requests, `POST /professional/jobs/${JOB}/responses`)).toHaveLength(0);

    const tomorrow = `${dayAfter(Date.now(), 1)}T18:30`;
    await page.getByLabel('To, in rupees').fill('5000.50');
    await page.getByLabel('When could you come').fill(tomorrow);
    await page.getByLabel('Message (optional)').fill('Call 98765 43210');
    await send.click();
    await expect(page.getByLabel('Message (optional)')).toHaveAccessibleDescription(/Remove phone numbers/);
    await page.getByLabel('Message (optional)').fill('I know this model.');
    await send.click();
    await expect(page).toHaveURL(new RegExp(`/app/work/response/?\\?as=professional&id=${RESPONSE}`));
    expect(all(requests, `POST /professional/jobs/${JOB}/responses`).at(-1)?.postDataJSON()).toEqual({
      respondedAs: 'SERVICE_ENGINEER',
      quote: { type: 'ESTIMATE_RANGE', amountPaise: 250_000, maxAmountPaise: 500_050 },
      availability: { earliestAt: `${tomorrow}:00+05:30` },
      message: 'I know this model.',
    });
  });

  test('is offered once for each job', async ({ page }) => {
    await prepare(page, { [RESPONSES]: list([response]) });
    await open(page, '/job', JOB);
    await expect(page.getByText('You have already responded to this job.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Send your response' })).toHaveCount(0);
    await page.getByRole('link', { name: 'Open your response' }).click();
    await expect(page.getByRole('region', { name: 'Your offer' })).toContainText('₹12,500, for the whole job');
  });
});

test.describe('response', () => {
  test('only what is new is sent; an old time may stay', async ({ page }) => {
    const changed = {
      ...response,
      quote: { ...quote, amountPaise: 1_000_000 },
      quoteHistory: [{ quote, changedAt: iso }],
    };
    const requests = await prepare(page, {
      [`GET ${ONE}`]: [{ data: response }, { data: changed }],
      [`PATCH ${ONE}`]: { data: changed },
    });
    await open(page, '/response', RESPONSE);
    await page.getByRole('button', { name: 'Change your response' }).click();
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Your changes are saved.')).toBeVisible();
    expect(all(requests, `PATCH ${ONE}`)).toHaveLength(0);
    await page.getByRole('button', { name: 'Change your response' }).click();
    await page.getByLabel('Your charge, in rupees').fill('9,000');
    await page.getByLabel('Message (optional)').fill('');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Your changes are saved.')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Your offer' })).toContainText('₹12,500, until');
    expect(all(requests, `PATCH ${ONE}`).at(-1)?.postDataJSON()).toEqual({
      quote: { type: 'FIXED', amountPaise: 900_000, includes: 'Visit and repair' },
      message: null,
    });
  });

  test('messages are answered, and the response is withdrawn', async ({ page }) => {
    const reply = { id: 'e'.repeat(24), authorSide: 'PROFESSIONAL', mine: true, body: 'Yes, it is.', createdAt: iso };
    const requests = await prepare(page, {
      [`GET ${ONE}`]: [{ data: response }, { data: { ...response, status: 'WITHDRAWN' } }],
      [`GET ${ONE}/messages`]: { data: thread },
      [`POST ${ONE}/messages`]: { status: 201, data: { ...thread, messages: [...thread.messages, reply] } },
      [`POST ${ONE}/withdraw`]: { data: { ...response, status: 'WITHDRAWN' } },
    });
    await open(page, '/response', RESPONSE);
    const messages = page.getByRole('region', { name: 'Questions and answers' });
    await expect(messages.getByRole('listitem')).toContainText('The requester');
    await messages.getByLabel('Your message').fill('Yes, it is.');
    await messages.getByRole('button', { name: 'Send' }).click();
    await expect(messages.getByRole('listitem').last()).toContainText('Yes, it is.');
    expect(all(requests, `POST ${ONE}/messages`).at(-1)?.postDataJSON()).toEqual({ body: 'Yes, it is.' });
    await page.getByRole('button', { name: 'Withdraw your response' }).click();
    await page.getByRole('button', { name: 'Yes, withdraw it' }).click();
    await expect(page.getByText('Your response is withdrawn.')).toBeVisible();
    await expect(page.getByText('You took this response back.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Change your response' })).toHaveCount(0);
  });

  test('on hold it can only be withdrawn', async ({ page }) => {
    await prepare(page, {
      [`GET ${ONE}`]: { data: { ...response, job: { ...summary, onHold: true } } },
      [`GET ${ONE}/messages`]: { data: { ...thread, open: false } },
    });
    await open(page, '/response', RESPONSE);
    await expect(page.getByText('The job is not shown for now.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Withdraw your response' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Change your response' })).toHaveCount(0);
    // It would be looked for in vain, which counts as probing.
    await expect(page.getByRole('link', { name: 'Read the whole job' })).toHaveCount(0);
  });
});

test.describe('assignment', () => {
  test('is declined before the introduction', async ({ page }) => {
    const cancelled = { ...assignment, status: 'CANCELLED', cancellation: { side: 'PROFESSIONAL', at: iso } };
    const requests = await prepare(page, {
      [`GET ${ASSIGNED}`]: [{ data: assignment }, { data: cancelled }],
      [`POST ${ASSIGNED}/decline`]: { data: cancelled },
    });
    await open(page, '/assignments');
    await expect(page.getByText('Introductions this month: 2.')).toBeVisible();
    await page.getByRole('link', { name: /CT scanner/ }).click();
    await expect(page.getByText('the job reference MDX-PUN-000123 ready')).toBeVisible();
    await expect(page.getByRole('region', { name: 'The requester' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Decline this job' }).click();
    await page.getByLabel('Reason (optional)').fill('Another job came first');
    await page.getByRole('button', { name: 'Yes, decline' }).click();
    await expect(page.getByText('You have declined.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Decline this job' })).toHaveCount(0);
    expect(all(requests, `POST ${ASSIGNED}/decline`).at(-1)?.postDataJSON()).toEqual({
      reason: 'Another job came first',
    });
  });

  test('names the requester after the introduction', async ({ page }) => {
    const organization = {
      name: 'Sahyadri Imaging Centre',
      logo: photo,
      address: {
        line1: '12, Karve Road',
        line2: null,
        locality: 'Erandwane',
        city: 'PUNE',
        state: 'Maharashtra',
        pincode: '411004',
      },
    };
    await prepare(page, {
      [`GET ${ASSIGNED}`]: { data: { ...assignment, status: 'CONNECTED', connectedAt: iso, organization } },
    });
    await open(page, '/assignment', ASSIGNMENT);
    const requester = page.getByRole('region', { name: 'The requester' });
    await expect(requester).toContainText('Sahyadri Imaging Centre');
    await expect(requester).toContainText('12, Karve Road, Erandwane, Pune 411004');
    await expect(page.getByRole('button', { name: 'Decline this job' })).toHaveCount(0);
    await expectNoAccessibilityViolations(page);
  });
});

test.describe('after the introduction', () => {
  const hence = (hours: number) => new Date(Date.now() + hours * 3_600_000).toISOString();
  const connected = { ...assignment, status: 'CONNECTED', connectedAt: iso, notTakenDeadline: hence(1) };
  const report = {
    workCompleted: false,
    sparePartNeeded: true,
    parts: [{ description: 'Flow sensor', quantity: 2, partNumber: null }],
    notes: null,
    at: iso,
  };
  const completed = (at: string) => ({ ...connected, status: 'COMPLETED', completion: { resolved: 'YES', at } });

  test('the report names the parts, and is sent once', async ({ page }) => {
    const requests = await prepare(page, {
      [`GET ${ASSIGNED}`]: [{ data: connected }, { data: { ...connected, completionReport: report } }],
      [`POST ${ASSIGNED}/completion-report`]: [
        {
          status: 422,
          error: 'CONTACT_DETAILS_NOT_ALLOWED',
          details: [{ path: 'parts.0.description', message: 'Contains' }],
        },
        { data: { ...connected, completionReport: report } },
      ],
    });
    await open(page, '/assignment', ASSIGNMENT);
    const form = page.getByRole('region', { name: 'Your report' });
    const send = form.getByRole('button', { name: 'Send your report' });
    await send.click();
    for (const name of ['Is the work done?', 'Is a spare part needed?']) {
      await expect(form.getByRole('group', { name })).toHaveAccessibleDescription('Choose an answer');
    }
    await form.getByRole('group', { name: 'Is the work done?' }).getByRole('radio', { name: 'No' }).check();
    const needed = form.getByRole('group', { name: 'Is a spare part needed?' });
    await needed.getByRole('radio', { name: 'Yes' }).check();
    await form.getByRole('button', { name: 'Add another part' }).click();
    const [first, second] = [form.getByRole('group', { name: 'Part 1' }), form.getByRole('group', { name: 'Part 2' })];
    await expect(second.getByLabel('What is needed')).toBeFocused();
    await second.getByLabel('What is needed').fill('Flow sensor, call 98765 43210');
    await second.getByLabel('How many').fill('0');
    await send.click();
    await expect(first.getByLabel('What is needed')).toHaveAccessibleDescription(/Name the part/);
    await expect(second.getByLabel('How many')).toHaveAccessibleDescription(/from 1 to 99/);
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
    expect(all(requests, `POST ${ASSIGNED}/completion-report`)).toHaveLength(0);

    await first.getByRole('button', { name: 'Remove part 1' }).click();
    await expect(form.getByRole('group', { name: 'Parts' })).toBeFocused();
    await expect(first.getByLabel('What is needed')).toHaveValue('Flow sensor, call 98765 43210');
    await first.getByLabel('How many').fill('2');
    await send.click();
    await expect(first.getByLabel('What is needed')).toHaveAccessibleDescription(/Remove phone numbers/);
    await first.getByLabel('What is needed').fill('Flow sensor');
    await send.click();
    await expect(page.getByText('Your report is sent. Thank you.')).toBeVisible();
    await expect(form).toContainText('2 × Flow sensor');
    await expect(send).toHaveCount(0);
    expect(all(requests, `POST ${ASSIGNED}/completion-report`).at(-1)?.postDataJSON()).toEqual({
      workCompleted: false,
      sparePartNeeded: true,
      parts: [{ description: 'Flow sensor', quantity: 2 }],
    });
  });

  test('without a missing part, none is asked for or sent', async ({ page }) => {
    const requests = await prepare(page, {
      [`GET ${ASSIGNED}`]: { data: connected },
      [`POST ${ASSIGNED}/completion-report`]: { data: connected },
    });
    await open(page, '/assignment', ASSIGNMENT);
    const form = page.getByRole('region', { name: 'Your report' });
    await form.getByRole('group', { name: 'Is the work done?' }).getByRole('radio', { name: 'Yes' }).check();
    const needed = form.getByRole('group', { name: 'Is a spare part needed?' });
    await needed.getByRole('radio', { name: 'Yes' }).check();
    await expect(form.getByRole('group', { name: 'Part 1' })).toBeVisible();
    await needed.getByRole('radio', { name: 'No' }).check();
    await expect(form.getByRole('group', { name: 'Part 1' })).toHaveCount(0);
    await form.getByLabel('Notes (optional)').fill('Reset the console.');
    await form.getByRole('button', { name: 'Send your report' }).click();
    await expect(page.getByText('Your report is sent. Thank you.')).toBeVisible();
    expect(all(requests, `POST ${ASSIGNED}/completion-report`).at(-1)?.postDataJSON()).toEqual({
      workCompleted: true,
      sparePartNeeded: false,
      parts: [],
      notes: 'Reset the console.',
    });
  });

  test('for 48 hours the work can be marked as not going ahead', async ({ page }) => {
    const ended = { ...connected, status: 'NOT_TAKEN', notTaken: { side: 'PROFESSIONAL', at: iso } };
    const requests = await prepare(page, {
      [`GET ${ASSIGNED}`]: [{ data: connected }, { data: ended }],
      [`POST ${ASSIGNED}/not-taken`]: { data: ended },
    });
    await open(page, '/assignment', ASSIGNMENT);
    await page.getByRole('button', { name: 'The work does not go ahead' }).click();
    await page.getByRole('button', { name: 'Yes, it does not go ahead' }).click();
    await expect(page.getByText('The requester is told that the work does not go ahead')).toBeVisible();
    await expect(page.getByText('You were introduced, but the work did not go ahead.')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Your report' })).toHaveCount(0);
    expect(all(requests, `POST ${ASSIGNED}/not-taken`).at(-1)?.postDataJSON()).toEqual({});
  });

  test('after the close: the answer, a late report for 7 days and feedback for 30', async ({ page }) => {
    const requests = await prepare(page, {
      ...engineer(suspended),
      [`GET ${ASSIGNED}`]: { data: completed(hence(-1)) },
      [`POST ${ASSIGNED}/feedback`]: {
        status: 201,
        data: { assignmentId: ASSIGNMENT, fromSide: 'PROFESSIONAL', receivedAt: iso },
      },
    });
    await open(page, '/assignment', ASSIGNMENT);
    await expect(page.getByText('The requester’s answer: resolved.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Send your report' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'The work does not go ahead' })).toHaveCount(0);
    await expectNoAccessibilityViolations(page);
    const form = page.getByRole('region', { name: 'Your feedback' });
    await form.getByRole('radio', { name: '5, excellent' }).check();
    await form.getByLabel('Comment (optional)').fill('Clear answers.');
    await form.getByRole('button', { name: 'Send your feedback' }).click();
    await expect(form.getByText('Thank you.')).toBeVisible();
    expect(all(requests, `POST ${ASSIGNED}/feedback`).at(-1)?.postDataJSON()).toEqual({
      score: 5,
      comment: 'Clear answers.',
    });

    await prepare(page, { [`GET ${ASSIGNED}`]: { data: completed(hence(-8 * 24)) } });
    await page.reload();
    await expect(form).toBeVisible();
    await expect(page.getByRole('button', { name: 'Send your report' })).toHaveCount(0);

    await prepare(page, { [`GET ${ASSIGNED}`]: { data: completed(hence(-31 * 24)) } });
    await page.reload();
    await expect(page.getByText('The requester’s answer: resolved.')).toBeVisible();
    await expect(form).toHaveCount(0);
  });
});

test('notifications and the overview lead to the work', async ({ page }) => {
  const notice = (id: string, kind: string, target: string) => ({
    id: id.repeat(24),
    type: 'JOB_POSTED',
    context: { type: 'PROFESSIONAL', organizationId: null },
    title: 'News',
    body: 'About a job.',
    link: { kind, id: target },
    readAt: iso,
    createdAt: iso,
  });
  await prepare(page, {
    'GET /me/notifications': list([
      notice('1', 'FEED_JOB', JOB),
      notice('2', 'RESPONSE', RESPONSE),
      notice('3', 'ASSIGNMENT', ASSIGNMENT),
    ]),
  });
  await page.goto('/app/notifications');
  for (const [name, screen, id] of [
    ['Open the job', 'job', JOB],
    ['Open your response', 'response', RESPONSE],
    ['Open the assignment', 'assignment', ASSIGNMENT],
  ] as const) {
    await expect(page.getByRole('link', { name })).toHaveAttribute(
      'href',
      new RegExp(`/app/work/${screen}/?\\?as=professional&id=${id}`),
    );
  }
  await page.goto('/app?as=professional');
  await page.getByRole('main').getByRole('link', { name: /^Work/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Find work');
});
