import { readFileSync } from 'node:fs';
import path from 'node:path';

import type { Page, Request } from '@playwright/test';

import { dayAfter } from '../../src/lib/format/dates';

import { prepareApi, signedIn, user, type Answer } from './api';
import { API_ORIGIN, expect, expectNoAccessibilityViolations, expectNoHorizontalOverflow, test } from './fixtures';

/** Jobs from the requester's side (design §5, slice W6), with prepared answers of the API. */
const ORG = 'b'.repeat(24);
const CT = '1'.repeat(24);
const GE = '3'.repeat(24);
const MACHINE = 'e'.repeat(24);
const JOB = '7'.repeat(24);
const RESPONSE = '8'.repeat(24);
const iso = '2026-12-25T05:00:00.000Z';
const picture = path.resolve('public/apple-touch-icon.png');

const staff = ['org.view', 'org.members.view', 'equipment.view', 'equipment.manage', 'jobs.view', 'jobs.create'];
const admin = [...staff, 'jobs.manage.own', 'jobs.manage.any'];
const organization = (permissions: string[], verificationStatus = 'VERIFIED') => ({
  type: 'ORGANIZATION',
  organization: {
    id: ORG,
    name: 'Sahyadri Imaging Centre',
    type: 'DIAGNOSTIC_CENTRE',
    status: 'ACTIVE',
    verificationStatus,
  },
  role: 'ORG_ADMIN',
  permissions,
});
const engineer = (permissions: string[]) => ({
  type: 'PROFESSIONAL',
  profileStatus: 'ACTIVE',
  capabilities: [{ type: 'SERVICE_ENGINEER', verificationStatus: 'VERIFIED', effectivelyVerified: true }],
  permissions,
});
const engineerProfile = {
  headline: null,
  bio: null,
  experienceYears: 12,
  specializations: [],
  serviceCities: ['PUNE'],
  supportedCategoryIds: [CT],
  oemQualifications: [],
  isAcceptingJobs: true,
  capabilities: [{ type: 'SERVICE_ENGINEER', verificationStatus: 'VERIFIED', verifiedUntil: null }],
  identityVerification: { status: 'VERIFIED', verifiedUntil: null },
  status: 'ACTIVE',
  statusReason: null,
};

const jobType = (key: string, name: string) => ({
  key,
  name,
  description: `About ${name.toLowerCase()}`,
  postableByOrganizations: key !== 'HELPER',
  postableByCapabilities: ['SERVICE_ENGINEER'],
  respondingCapabilities: ['SERVICE_ENGINEER'],
});
const job = {
  id: JOB,
  jobRef: 'MDX-PUN-000123',
  requesterType: 'ORGANIZATION',
  postedBy: user.id,
  jobType: { key: 'BREAKDOWN_REPAIR', name: 'Breakdown repair' },
  equipmentId: MACHINE as string | null,
  equipment: { categoryId: CT, categoryCode: 'CT', brandId: GE, brandName: 'GE HealthCare', model: 'Optima CT660' },
  title: 'CT scanner does not start',
  faultDescription: 'The gantry shows error 42 at start-up and the console stays on the first screen.',
  city: 'PUNE',
  area: 'Erandwane' as string | null,
  urgency: 'CRITICAL',
  preferredSchedule: null as object | null,
  status: 'OPEN',
  responseCount: 0,
  postedAt: iso,
  firstResponseAt: null,
  expiresAt: '2027-01-08T05:00:00.000Z',
  closedAt: null,
  outcome: null as object | null,
  pausedAt: null as string | null,
  hidden: null as object | null,
  photoCount: 0,
  photos: [] as object[],
  version: 4,
  updatedAt: iso,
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
const quote = {
  type: 'FIXED',
  amountPaise: 12_500_000,
  maxAmountPaise: null,
  currency: 'INR',
  includes: 'Visit and repair',
};
const response = {
  id: RESPONSE,
  respondedAs: 'SERVICE_ENGINEER',
  availability: { earliestAt: iso, note: 'Weekdays after 6 pm' },
  quote,
  quoteHistory: [{ quote: { ...quote, amountPaise: 15_000_000 }, changedAt: iso }],
  message: 'I have repaired this model before.',
  status: 'SUBMITTED',
  threadMessageCount: 1,
  respondedAt: iso,
  updatedAt: iso,
  responder: {
    verifiedCapabilities: ['SERVICE_ENGINEER'],
    experienceYears: 12,
    specializations: ['Tubes'],
    jobsCompleted: 1,
  },
};
const range = {
  ...response,
  id: '9'.repeat(24),
  quote: { ...quote, type: 'ESTIMATE_RANGE', amountPaise: 50_050, maxAmountPaise: 90_000 },
  threadMessageCount: 0,
};
const message = (id: string, authorSide: string, mine: boolean, body: string) => ({
  id: id.repeat(24),
  authorSide,
  mine,
  body,
  createdAt: iso,
});
const thread = {
  open: true,
  messageCount: 1,
  messageLimit: 50,
  messages: [message('1', 'PROFESSIONAL', false, 'Is the tube under warranty?')],
};
const profile = {
  verifiedCapabilities: ['SERVICE_ENGINEER'],
  experienceYears: 12,
  specializations: ['Tube replacement'],
  jobsCompleted: 1,
  headline: 'CT specialist',
  bio: 'Twelve years on CT scanners.',
  serviceCities: ['PUNE'],
};
const assignment = {
  id: '5'.repeat(24),
  status: 'PENDING_INTRODUCTION',
  response,
  selectedAt: iso,
  connectedAt: null as string | null,
  notTakenDeadline: null,
  coverageEndsAt: null,
  notTaken: null,
  cancellation: null,
  completionReport: null,
  completion: null,
  professional: profile,
  professionalName: null as string | null,
  professionalPhoto: null,
};
const posted = {
  from: null as string | null,
  to: 'OPEN',
  actorRole: 'REQUESTER',
  reason: null as string | null,
  at: iso,
};
const machine = {
  id: MACHINE,
  category: { id: CT, code: 'CT', name: 'CT' },
  brand: { id: GE, name: 'GE HealthCare' },
  brandOther: null,
  model: 'Optima CT660',
  serialNumber: null,
  installationYear: 2019,
  department: 'Radiology',
  photoCount: 0,
  status: 'ACTIVE',
  decommission: null,
  lastServicedAt: null,
  createdBy: user.id,
  version: 1,
  createdAt: iso,
  updatedAt: iso,
};
const list = (data: object[], nextCursor: string | null = null) => ({ data, meta: { nextCursor, limit: 20 } });

const orgBase = `/organizations/${ORG}/jobs`;
const requestBase = '/professional/requests';

function answersFor(base: string, shown: typeof job): Record<string, Answer | Answer[]> {
  return {
    [`GET ${base}`]: list([shown]),
    [`GET ${base}/${JOB}`]: { data: shown },
    [`GET ${base}/${JOB}/history`]: { data: [{ ...posted, to: 'OPEN' }] },
    [`GET ${base}/${JOB}/responses`]: list([response, range]),
    [`GET ${base}/${JOB}/assignments`]: { data: [assignment] },
    [`GET ${base}/${JOB}/responses/${RESPONSE}/professional`]: { data: profile },
    [`GET ${base}/${JOB}/responses/${RESPONSE}/messages`]: { data: thread },
  };
}

async function prepare(page: Page, answers: Record<string, Answer | Answer[]> = {}, shown = job) {
  const requests = await prepareApi(page, {
    ...signedIn,
    'GET /me/contexts': { data: [organization(admin)] },
    'GET /catalog/cities': {
      data: [
        { code: 'PUNE', name: 'Pune' },
        { code: 'MUMBAI', name: 'Mumbai' },
      ],
    },
    'GET /catalog/equipment-categories': { data: [{ id: CT, code: 'CT', name: 'CT' }] },
    'GET /catalog/equipment-brands': { data: [{ id: GE, name: 'GE HealthCare', categoryIds: [CT] }] },
    'GET /catalog/job-types': {
      data: [jobType('BREAKDOWN_REPAIR', 'Breakdown repair'), jobType('HELPER', 'Helper')],
    },
    [`GET /organizations/${ORG}`]: { data: { id: ORG, address: { city: 'PUNE' } } },
    [`GET /organizations/${ORG}/members`]: { data: [] },
    [`GET /organizations/${ORG}/equipment`]: list([machine]),
    ...answersFor(orgBase, shown),
    ...answers,
  });
  await page.route(`${API_ORIGIN}/files/**`, (route) =>
    route.fulfill({ contentType: 'image/png', body: readFileSync(picture) }),
  );
  return requests;
}
const asEngineer = (permissions = ['pro.profile.view', 'pro.profile.manage', 'pro.requests.create']) => ({
  'GET /me/contexts': { data: [engineer(permissions)] },
  'GET /professional/profile': { data: engineerProfile },
  ...answersFor(requestBase, { ...job, requesterType: 'INDIVIDUAL', equipmentId: null }),
});
const sent = (requests: Request[], method: string, end: string) =>
  requests.filter((request) => request.method() === method && new URL(request.url()).pathname.endsWith(end)).at(-1);
const openJob = (page: Page) => page.goto(`/app/jobs/view?org=${ORG}&id=${JOB}`);
const openResponse = (page: Page) => page.goto(`/app/jobs/response?org=${ORG}&id=${JOB}&response=${RESPONSE}`);

for (const { who, query, menu, headings } of [
  { who: 'organization', query: `org=${ORG}`, menu: 'Jobs', headings: ['Jobs', 'Post a job', 'Job', 'Response'] },
  {
    who: 'engineer',
    query: 'as=professional',
    menu: 'Requests',
    headings: ['Your requests', 'Post a request', 'Request', 'Response'],
  },
]) {
  for (const [index, route] of ['', '/new', '/view', '/response'].entries()) {
    test(`/app/jobs${route} (${who}) is accessible, fits the screen and is never indexed`, async ({ page }) => {
      await prepare(page, who === 'engineer' ? asEngineer() : {});
      await page.goto(`/app/jobs${route}?${query}&id=${JOB}&response=${RESPONSE}`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(headings[index] ?? '');
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await expect(page.getByRole('navigation').getByRole('link', { name: menu })).toHaveAttribute(
        'aria-current',
        'page',
      );
      await expect(page.getByRole('main').getByText('Loading…')).toHaveCount(0);
      await expectNoAccessibilityViolations(page);
      await expectNoHorizontalOverflow(page);
    });
  }
}

test.describe('list', () => {
  test('filters by status and by who posted, and shows more', async ({ page }) => {
    const second = { ...job, id: '6'.repeat(24), title: 'Maintenance of the MRI', status: 'CLOSED' };
    const requests = await prepare(page, {
      [`GET ${orgBase}`]: [list([{ ...job, responseCount: 2 }], 'next'), list([second]), list([])],
    });
    await page.goto(`/app/jobs?org=${ORG}`);
    const row = page.getByRole('link', { name: /CT scanner does not start/ });
    await expect(row).toContainText('2 responses');
    await expect(row).toContainText('GE HealthCare Optima CT660');
    await page.getByRole('button', { name: 'Show more' }).click();
    await expect(page.getByRole('link', { name: /Maintenance of the MRI/ })).toContainText('Closed');
    await page.getByLabel('Show', { exact: true }).selectOption('Cancelled');
    await expect(page.getByText('Nothing fits this choice')).toBeVisible();
    await page.getByLabel('Posted by').selectOption('Me');
    await expect
      .poll(() => new URL(sent(requests, 'GET', orgBase)?.url() ?? '').search)
      .toContain(`status=CANCELLED&postedBy=${user.id}`);
  });

  test('someone who may not post sees no button, and an unverified engineer is told why', async ({ page }) => {
    await prepare(page, { 'GET /me/contexts': { data: [organization(['org.view', 'jobs.view'])] } });
    await page.goto(`/app/jobs?org=${ORG}`);
    await expect(page.getByRole('link', { name: /CT scanner/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Post a job' })).toHaveCount(0);
    await prepare(page, asEngineer(['pro.profile.view', 'pro.profile.manage']));
    await page.goto('/app/jobs?as=professional');
    await expect(page.getByText('once our team has verified you')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Post a request' })).toHaveCount(0);
  });
});

test.describe('post', () => {
  test('says what is missing, then posts a job for a machine of the register', async ({ page }) => {
    const requests = await prepare(page, { [`POST ${orgBase}`]: { status: 201, data: job } });
    await page.goto(`/app/jobs/new?org=${ORG}&machine=${MACHINE}`);
    await expect(page.getByLabel('Machine')).toHaveValue(MACHINE);
    await expect(page.getByRole('radio', { name: 'Pune' })).toBeChecked();
    // Not a kind of work an organization can post.
    await expect(page.getByRole('radio', { name: 'Helper' })).toHaveCount(0);
    await page.getByLabel('Until').fill(dayAfter(Date.now(), 1));
    await page.getByLabel('From').fill(dayAfter(Date.now(), 3));
    await page.getByRole('button', { name: 'Post the job' }).click();
    await expect(page.getByText('Choose the kind of work')).toBeVisible();
    await expect(page.getByText('Choose how urgent it is')).toBeVisible();
    await expect(page.getByLabel('Title')).toHaveAccessibleDescription(/Write a short title/);
    await expect(page.getByLabel('Until')).toHaveAccessibleDescription(/same day or a later one/);
    await expectNoAccessibilityViolations(page);
    expect(sent(requests, 'POST', orgBase)).toBeUndefined();

    await page.getByRole('radio', { name: 'Breakdown repair' }).check();
    await page.getByLabel('Title').fill(job.title);
    await page.getByLabel('What is wrong').fill(job.faultDescription);
    await page.getByRole('radio', { name: 'Critical' }).check();
    const until = dayAfter(Date.now(), 5);
    await page.getByLabel('Until').fill(until);
    await page.getByRole('button', { name: 'Post the job' }).click();
    await expect(page).toHaveURL(`/app/jobs/view?org=${ORG}&id=${JOB}`);
    expect(sent(requests, 'POST', orgBase)?.postDataJSON()).toEqual({
      jobType: 'BREAKDOWN_REPAIR',
      equipmentId: MACHINE,
      title: job.title,
      faultDescription: job.faultDescription,
      city: 'PUNE',
      urgency: 'CRITICAL',
      preferredSchedule: {
        from: `${dayAfter(Date.now(), 3)}T00:00:00+05:30`,
        to: `${until}T23:59:59+05:30`,
      },
    });
  });

  test('describes a machine that is not in the register; refusals reach their field', async ({ page }) => {
    const requests = await prepare(page, {
      [`POST ${orgBase}`]: [
        {
          status: 422,
          error: 'CONTACT_DETAILS_NOT_ALLOWED',
          details: [{ path: 'faultDescription', message: 'Contains contact details' }],
        },
        { status: 409, error: 'OPEN_JOB_LIMIT_REACHED' },
      ],
    });
    await page.goto(`/app/jobs/new?org=${ORG}`);
    await page.getByLabel('Machine', { exact: true }).selectOption('A machine that is not in the register');
    await page.getByRole('button', { name: 'Post the job' }).click();
    // Together with the messages of the other fields.
    await expect(page.getByLabel('Model')).toHaveAccessibleDescription(/Enter the model/);
    await expect(page.getByLabel('Title')).toHaveAccessibleDescription(/Write a short title/);
    await page.getByLabel('Kind of machine').selectOption('CT');
    await page.getByLabel('Brand (optional)').selectOption('Another brand');
    await page.getByLabel('Name of the brand').fill('Trivitron');
    await page.getByLabel('Model').fill('Elora');
    await page.getByRole('radio', { name: 'Breakdown repair' }).check();
    await page.getByLabel('Title').fill(job.title);
    await page.getByLabel('What is wrong').fill('Call 98765 43210, the scanner is down.');
    await page.getByRole('radio', { name: 'High' }).check();
    await page.getByRole('button', { name: 'Post the job' }).click();
    await expect(page.getByLabel('What is wrong')).toHaveAccessibleDescription(/Remove phone numbers/);
    await page.getByRole('button', { name: 'Post the job' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'only a few open jobs' })).toBeVisible();
    expect(sent(requests, 'POST', orgBase)?.postDataJSON().equipment).toEqual({
      categoryId: CT,
      brandOther: 'Trivitron',
      model: 'Elora',
    });
  });

  test('an engineer posts a request for a helper', async ({ page }) => {
    const requests = await prepare(page, {
      ...asEngineer(),
      [`POST ${requestBase}`]: { status: 201, data: job },
    });
    await page.goto('/app/jobs/new?as=professional');
    await page.getByRole('radio', { name: 'Helper' }).check();
    await page.getByLabel('Kind of machine').selectOption('CT');
    await page.getByLabel('Model').fill('Optima CT660');
    await page.getByLabel('Title').fill('Helper for a tube change');
    await page.getByLabel('What you need help with').fill('A second pair of hands on Saturday morning.');
    await page.getByRole('radio', { name: 'Scheduled' }).check();
    await page.getByRole('radio', { name: 'Mumbai' }).check();
    await page.getByRole('button', { name: 'Post the request' }).click();
    await expect(page).toHaveURL(`/app/jobs/view?as=professional&id=${JOB}`);
    expect(sent(requests, 'POST', requestBase)?.postDataJSON()).toEqual({
      jobType: 'HELPER',
      equipment: { categoryId: CT, model: 'Optima CT660' },
      title: 'Helper for a tube change',
      faultDescription: 'A second pair of hands on Saturday morning.',
      city: 'MUMBAI',
      urgency: 'SCHEDULED',
    });
  });
});

test.describe('job', () => {
  test('is changed with only what is new; a locked job keeps its machine and city', async ({ page }) => {
    const requests = await prepare(page, { [`PATCH ${orgBase}/${JOB}`]: { data: job } });
    await openJob(page);
    await page.getByRole('button', { name: 'Edit the details' }).click();
    await page.getByLabel('Area').fill('');
    await page.getByRole('radio', { name: 'Mumbai' }).check();
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Your changes are saved.')).toBeVisible();
    expect(sent(requests, 'PATCH', JOB)?.postDataJSON()).toEqual({
      city: 'MUMBAI',
      title: job.title,
      faultDescription: job.faultDescription,
      area: null,
      urgency: 'CRITICAL',
      preferredSchedule: null,
      version: 4,
    });

    await prepare(
      page,
      { [`PATCH ${orgBase}/${JOB}`]: { status: 409, error: 'CONFLICT' } },
      { ...job, responseCount: 2 },
    );
    await page.reload();
    await page.getByRole('button', { name: 'Edit the details' }).click();
    await expect(page.getByText('Engineers have already quoted')).toBeVisible();
    await expect(page.getByLabel('Machine')).toHaveCount(0);
    await expect(page.getByRole('radio', { name: 'Mumbai' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Something changed in the meantime' })).toBeVisible();
  });

  test('the typed brand of a machine can be taken away again', async ({ page }) => {
    const typed = { ...job, equipmentId: null, equipment: { ...job.equipment, brandId: null, brandName: 'Trivitron' } };
    const requests = await prepare(
      page,
      { 'GET /catalog/equipment-brands': { data: [] }, [`PATCH ${orgBase}/${JOB}`]: { data: job } },
      typed as unknown as typeof job,
    );
    await openJob(page);
    await page.getByRole('button', { name: 'Edit the details' }).click();
    await page.getByLabel('Brand (optional)').fill('');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Your changes are saved.')).toBeVisible();
    expect(sent(requests, 'PATCH', JOB)?.postDataJSON().equipment).toEqual({ categoryId: CT, model: 'Optima CT660' });
  });

  test('photos are added and removed', async ({ page }) => {
    await prepare(page, {
      [`POST ${orgBase}/${JOB}/photos`]: { status: 201, data: { ...job, photos: [photo] } },
      [`DELETE ${orgBase}/${JOB}/photos/${photo.id}`]: { data: job },
    });
    await openJob(page);
    const photos = page.getByRole('region', { name: 'Photos' });
    await photos.getByLabel('Add a photo').setInputFiles(path.resolve('package.json'));
    await expect(photos.getByRole('alert')).toContainText('JPEG or PNG');
    await photos.getByLabel('Add a photo').setInputFiles(picture);
    await expect(photos.getByRole('img', { name: `Photo 1 of ${job.title}` })).toBeVisible();
    await photos.getByRole('button', { name: 'Remove photo 1' }).click();
    await photos.getByRole('button', { name: 'Remove it' }).click();
    await expect(photos.getByText('No photos yet.')).toBeVisible();
  });

  test('is cancelled, with a reason only when one is needed', async ({ page }) => {
    const cancelled = { ...job, status: 'CANCELLED' };
    const requests = await prepare(page, {
      [`GET ${orgBase}/${JOB}`]: [{ data: job }, { data: cancelled }],
      [`POST ${orgBase}/${JOB}/cancel`]: { data: cancelled },
    });
    await openJob(page);
    await page.getByRole('button', { name: 'Cancel the job' }).click();
    await page.getByRole('button', { name: 'Yes, cancel it' }).click();
    await expect(page.getByText('It is cancelled.')).toBeVisible();
    await expect(page.getByText('This job was cancelled.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Edit the details' })).toHaveCount(0);
    expect(sent(requests, 'POST', '/cancel')?.postDataJSON()).toEqual({});

    await prepare(
      page,
      { [`GET ${orgBase}/${JOB}/history`]: { data: [posted, { ...posted, from: 'OPEN', to: 'IN_PROGRESS' }] } },
      { ...job, status: 'IN_PROGRESS' },
    );
    await page.reload();
    await page.getByRole('button', { name: 'Cancel the job' }).click();
    await page.getByRole('button', { name: 'Yes, cancel it' }).click();
    await expect(page.getByLabel('Reason')).toHaveAccessibleDescription(/Write a short reason/);
  });

  test('a colleague sees the job but cannot change it; a hidden job says why', async ({ page }) => {
    await prepare(
      page,
      { 'GET /me/contexts': { data: [organization([...staff, 'jobs.manage.own'])] } },
      { ...job, postedBy: '4'.repeat(24), hidden: { reason: 'The text names a patient.', at: iso } },
    );
    await openJob(page);
    await expect(page.getByText('Reason: The text names a patient.')).toBeVisible();
    await expect(page.getByText('On hold')).toBeVisible();
    for (const name of ['Edit the details', 'Cancel the job', 'Add a photo']) {
      await expect(page.getByRole('button', { name })).toHaveCount(0);
    }
    await page.getByRole('link', { name: /₹1,25,000/ }).click();
    await expect(page.getByText('Only the person who posted the job')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Choose this engineer' })).toHaveCount(0);
  });

  test('the chosen engineer is shown without a name until the introduction', async ({ page }) => {
    const selected = { ...job, status: 'PROFESSIONAL_SELECTED', responseCount: 2 };
    const requests = await prepare(
      page,
      {
        'GET /me/contexts': { data: [organization(admin, 'PENDING')] },
        [`GET ${orgBase}/${JOB}`]: [{ data: selected }, { data: job }],
        [`GET ${orgBase}/${JOB}/history`]: [
          { data: [posted, { ...posted, from: 'OPEN', to: 'PROFESSIONAL_SELECTED' }] },
          { data: [posted, { ...posted, from: 'PROFESSIONAL_SELECTED', to: 'OPEN', reason: 'Closer engineer' }] },
        ],
        [`POST ${orgBase}/${JOB}/selection/withdraw`]: { data: { ...assignment, status: 'CANCELLED' } },
      },
      selected,
    );
    await openJob(page);
    await expect(page.getByText('Keep the job reference MDX-PUN-000123 ready')).toBeVisible();
    await expect(page.getByText('our team verifies your organization before the call')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Who you chose' })).toContainText('₹1,25,000, for the whole job');
    await expectNoAccessibilityViolations(page);
    await page.getByRole('button', { name: 'Take your choice back' }).click();
    await page.getByLabel('Reason (optional)').fill('Closer engineer');
    await page.getByRole('button', { name: 'Yes, take it back' }).click();
    await expect(page.getByText('You can choose someone else.')).toBeVisible();
    await expect(page.getByRole('region', { name: 'History' })).toContainText('the choice was taken back');
    expect(sent(requests, 'POST', '/withdraw')?.postDataJSON()).toEqual({ reason: 'Closer engineer' });

    await prepare(
      page,
      {
        [`GET ${orgBase}/${JOB}/assignments`]: {
          data: [{ ...assignment, status: 'CONNECTED', connectedAt: iso, professionalName: 'Ravi Deshmukh' }],
        },
        [`GET ${orgBase}/${JOB}/history`]: { data: [posted, { ...posted, from: 'OPEN', to: 'IN_PROGRESS' }] },
      },
      { ...job, status: 'IN_PROGRESS' },
    );
    await page.reload();
    await expect(page.getByRole('region', { name: 'Who you chose' })).toContainText('Ravi Deshmukh');
  });
});

test.describe('close-out', () => {
  const now = () => new Date().toISOString();
  const report = {
    workCompleted: true,
    sparePartNeeded: true,
    parts: [
      { description: 'Flow sensor', quantity: 2, partNumber: 'FS-200' },
      { description: 'Cable', quantity: 1, partNumber: null },
    ],
    notes: 'Works for now.',
    at: iso,
  };
  const introduced = (notTakenDeadline: string) => ({
    ...assignment,
    status: 'CONNECTED',
    connectedAt: iso,
    professionalName: 'Ravi Deshmukh',
    notTakenDeadline,
    completionReport: report,
  });
  const running = { ...job, status: 'IN_PROGRESS' };
  const runningHistory = { data: [posted, { ...posted, from: 'PROFESSIONAL_SELECTED', to: 'IN_PROGRESS' }] };
  const closed = {
    ...job,
    status: 'CLOSED',
    outcome: { resolved: 'PARTIALLY', notes: 'A sensor is missing.', recordedAt: iso },
  };
  const closedHistory = { data: [posted, { ...posted, from: 'IN_PROGRESS', to: 'CLOSED' }] };
  const completed = (at: string) => ({
    ...introduced(iso),
    status: 'COMPLETED',
    completion: { resolved: 'PARTIALLY', at },
  });

  for (const { who, base, address, name } of [
    { who: 'an organization', base: orgBase, address: `org=${ORG}`, name: 'Close the job' },
    { who: 'an engineer', base: requestBase, address: 'as=professional', name: 'Close the request' },
  ]) {
    test(`${who} reads the report, closes with an answer, then gives private feedback`, async ({ page }) => {
      const feedback = `/${JOB}/assignments/${assignment.id}/feedback`;
      const requests = await prepare(page, {
        ...(base === requestBase ? asEngineer() : {}),
        [`GET ${base}/${JOB}`]: [{ data: running }, { data: closed }],
        [`GET ${base}/${JOB}/history`]: [runningHistory, closedHistory],
        [`GET ${base}/${JOB}/assignments`]: [{ data: [introduced(iso)] }, { data: [completed(now())] }],
        [`POST ${base}/${JOB}/close`]: [
          { status: 422, error: 'CONTACT_DETAILS_NOT_ALLOWED', details: [{ path: 'notes', message: 'Contains' }] },
          { data: closed },
        ],
        [`POST ${base}${feedback}`]: {
          status: 201,
          data: { assignmentId: assignment.id, fromSide: 'REQUESTER', receivedAt: iso },
        },
      });
      await page.goto(`/app/jobs/view?${address}&id=${JOB}`);
      const read = page.getByRole('region', { name: 'The engineer’s report' });
      await expect(read).toContainText('2 × Flow sensor (part number FS-200)');
      await expect(read).toContainText('1 × Cable');
      await expectNoAccessibilityViolations(page);
      await expectNoHorizontalOverflow(page);

      const close = page.getByRole('region', { name });
      await close.getByRole('button', { name }).click();
      await expect(close.getByRole('group', { name: 'Was the problem resolved?' })).toHaveAccessibleDescription(
        'Choose an answer',
      );
      expect(sent(requests, 'POST', '/close')).toBeUndefined();
      await close.getByRole('radio', { name: 'Partly' }).check();
      await close.getByLabel('Notes (optional)').fill('Call 98765 43210');
      await close.getByRole('button', { name }).click();
      await expect(close.getByLabel('Notes (optional)')).toHaveAccessibleDescription(/Remove phone numbers/);
      await close.getByLabel('Notes (optional)').fill('A sensor is missing.');
      await close.getByRole('button', { name }).click();
      await expect(page.getByText('It is closed.')).toBeVisible();
      await expect(page.getByText('Partly resolved.')).toBeVisible();
      await expect(close).toHaveCount(0);
      expect(sent(requests, 'POST', '/close')?.postDataJSON()).toEqual({
        resolved: 'PARTIALLY',
        notes: 'A sensor is missing.',
      });

      const form = page.getByRole('region', { name: 'Your feedback' });
      await form.getByRole('button', { name: 'Send your feedback' }).click();
      await expect(form.getByRole('group', { name: 'How did the engineer do?' })).toHaveAccessibleDescription(
        'Choose a number',
      );
      await expectNoAccessibilityViolations(page);
      await expectNoHorizontalOverflow(page);
      await form.getByRole('radio', { name: '4, good' }).check();
      await form.getByRole('button', { name: 'Send your feedback' }).click();
      await expect(form.getByText('Thank you.')).toBeVisible();
      expect(sent(requests, 'POST', feedback)?.postDataJSON()).toEqual({ score: 4 });
    });
  }

  test('for 48 hours the work can be marked as not going ahead', async ({ page }) => {
    const path = `${orgBase}/${JOB}/assignments/${assignment.id}/not-taken`;
    const deadline = new Date(Date.now() + 3_600_000).toISOString();
    const requests = await prepare(page, {
      [`GET ${orgBase}/${JOB}`]: [{ data: running }, { data: job }],
      [`GET ${orgBase}/${JOB}/history`]: [
        runningHistory,
        { data: [posted, { ...posted, from: 'IN_PROGRESS', to: 'OPEN' }] },
      ],
      [`GET ${orgBase}/${JOB}/assignments`]: { data: [introduced(deadline)] },
      [`POST ${path}`]: { data: { ...introduced(deadline), status: 'NOT_TAKEN' } },
    });
    await openJob(page);
    await page.getByRole('button', { name: 'The work does not go ahead' }).click();
    await page.getByLabel('Reason (optional)').fill('We did not agree on a date');
    await expectNoAccessibilityViolations(page);
    await page.getByRole('button', { name: 'Yes, open the job again' }).click();
    await expect(page.getByText('The job is open again. You can choose someone else.')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Responses' })).toBeVisible();
    expect(sent(requests, 'POST', '/not-taken')?.postDataJSON()).toEqual({ reason: 'We did not agree on a date' });
  });

  test('what is too late is not offered; a second feedback is explained', async ({ page }) => {
    await prepare(page, {
      [`GET ${orgBase}/${JOB}`]: { data: running },
      [`GET ${orgBase}/${JOB}/history`]: runningHistory,
      [`GET ${orgBase}/${JOB}/assignments`]: { data: [introduced(new Date(Date.now() - 60_000).toISOString())] },
    });
    await openJob(page);
    await expect(page.getByRole('region', { name: 'Who you chose' })).toContainText('Ravi Deshmukh');
    await expect(page.getByRole('button', { name: 'The work does not go ahead' })).toHaveCount(0);

    const late = new Date(Date.now() - 31 * 24 * 3_600_000).toISOString();
    const shut = { [`GET ${orgBase}/${JOB}`]: { data: closed }, [`GET ${orgBase}/${JOB}/history`]: closedHistory };
    await prepare(page, { ...shut, [`GET ${orgBase}/${JOB}/assignments`]: { data: [completed(late)] } });
    await page.reload();
    await expect(page.getByRole('region', { name: 'Who you chose' })).toContainText('Ravi Deshmukh');
    await expect(page.getByRole('region', { name: 'Your feedback' })).toHaveCount(0);

    await prepare(page, {
      ...shut,
      [`GET ${orgBase}/${JOB}/assignments`]: { data: [completed(now())] },
      [`POST ${orgBase}/${JOB}/assignments/${assignment.id}/feedback`]: { status: 409, error: 'CONFLICT' },
    });
    await page.reload();
    await page.getByRole('radio', { name: '1, poor' }).check();
    await page.getByRole('button', { name: 'Send your feedback' }).click();
    await expect(page.getByText('Feedback for this job was already given.')).toBeVisible();
  });

  test('a colleague reads the report but cannot close the job', async ({ page }) => {
    await prepare(page, {
      'GET /me/contexts': { data: [organization([...staff, 'jobs.manage.own'])] },
      [`GET ${orgBase}/${JOB}`]: { data: { ...running, postedBy: '4'.repeat(24) } },
      [`GET ${orgBase}/${JOB}/history`]: runningHistory,
      [`GET ${orgBase}/${JOB}/assignments`]: {
        data: [introduced(new Date(Date.now() + 3_600_000).toISOString())],
      },
    });
    await openJob(page);
    await expect(page.getByRole('region', { name: 'The engineer’s report' })).toBeVisible();
    for (const name of ['Close the job', 'The work does not go ahead', 'Cancel the job']) {
      await expect(page.getByRole('button', { name })).toHaveCount(0);
    }
  });
});

test.describe('responses', () => {
  test('are compared, questions are asked, and one is chosen', async ({ page }) => {
    const answered = { ...thread, messages: [...thread.messages, message('2', 'REQUESTER', true, 'Yes, until 2028.')] };
    const selected = { ...job, status: 'PROFESSIONAL_SELECTED' };
    const requests = await prepare(page, {
      [`GET ${orgBase}/${JOB}`]: [{ data: { ...job, responseCount: 2 } }, { data: selected }],
      [`GET ${orgBase}/${JOB}/history`]: [
        { data: [posted] },
        { data: [posted, { ...posted, from: 'OPEN', to: 'PROFESSIONAL_SELECTED' }] },
      ],
      [`POST ${orgBase}/${JOB}/responses/${RESPONSE}/messages`]: [
        { status: 422, error: 'CONTACT_DETAILS_NOT_ALLOWED', details: [{ path: 'body', message: 'Contains' }] },
        { status: 201, data: answered },
      ],
      [`GET ${orgBase}/${JOB}/responses/${RESPONSE}/messages`]: { data: thread },
      [`POST ${orgBase}/${JOB}/selection`]: [
        { status: 409, error: 'PROFESSIONAL_NOT_ELIGIBLE' },
        { status: 201, data: assignment },
      ],
    });
    await openJob(page);
    const responses = page.getByRole('region', { name: 'Responses' });
    await expect(responses.getByRole('link')).toHaveCount(2);
    await expect(responses.getByRole('link').last()).toContainText('₹500.50 to ₹900');
    await responses.getByRole('link', { name: /₹1,25,000/ }).click();

    await expect(page.getByRole('region', { name: 'The offer' })).toContainText('₹1,50,000, until');
    await expect(page.getByRole('region', { name: 'The profile' })).toContainText('Verified service engineer');
    const questions = page.getByRole('region', { name: 'Questions and answers' });
    await questions.getByRole('button', { name: 'Send' }).click();
    await expect(questions.getByLabel('Your message')).toHaveAccessibleDescription(/Write your message first/);
    await questions.getByLabel('Your message').fill('Call 98765 43210');
    await questions.getByRole('button', { name: 'Send' }).click();
    await expect(questions.getByLabel('Your message')).toHaveAccessibleDescription(/Remove phone numbers/);
    await questions.getByLabel('Your message').fill('Yes, until 2028.');
    await questions.getByRole('button', { name: 'Send' }).click();
    await expect(questions.getByRole('listitem').last()).toContainText('Yes, until 2028.');
    await expect(questions.getByLabel('Your message')).toHaveValue('');

    await page.getByRole('button', { name: 'Choose this engineer' }).click();
    await expectNoAccessibilityViolations(page);
    await page.getByRole('button', { name: 'Yes, choose' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Please choose someone else' })).toBeVisible();
    await page.getByRole('button', { name: 'Yes, choose' }).click();
    await expect(page).toHaveURL(`/app/jobs/view?org=${ORG}&id=${JOB}`);
    await expect(page.getByText('Our coordinator introduces both of you by phone.')).toBeVisible();
    expect(sent(requests, 'POST', '/selection')?.postDataJSON()).toEqual({ responseId: RESPONSE });
  });

  test('one that is no longer offered keeps its messages', async ({ page }) => {
    await prepare(page, {
      [`GET ${orgBase}/${JOB}/responses`]: list([]),
      [`GET ${orgBase}/${JOB}/responses/${RESPONSE}/messages`]: { data: { ...thread, open: false } },
    });
    await openResponse(page);
    await expect(page.getByText('This response cannot be chosen now.')).toBeVisible();
    await expect(page.getByText('Is the tube under warranty?')).toBeVisible();
    await expect(page.getByText('These messages are closed.')).toBeVisible();
    await expect(page.getByLabel('Your message')).toHaveCount(0);
  });
});

test('notifications and the overview lead to the job', async ({ page }) => {
  const notice = (id: string, type: string, context: object, link: object) => ({
    id: id.repeat(24),
    type,
    context,
    title: 'New response',
    body: 'Someone responded to your job.',
    link,
    readAt: iso,
    createdAt: iso,
  });
  await prepare(page, {
    'GET /me/notifications': list([
      notice(
        '1',
        'RESPONSE_RECEIVED',
        { type: 'ORGANIZATION', organizationId: ORG },
        { kind: 'ORGANIZATION_JOB', id: JOB },
      ),
      notice('2', 'RESPONSE_RECEIVED', { type: 'PROFESSIONAL', organizationId: null }, { kind: 'REQUEST', id: JOB }),
    ]),
  });
  await page.goto('/app/notifications');
  await expect(page.getByRole('link', { name: 'Open the job' })).toHaveAttribute(
    'href',
    new RegExp(`/app/jobs/view/?\\?org=${ORG}&id=${JOB}`),
  );
  await expect(page.getByRole('link', { name: 'Open the request' })).toHaveAttribute(
    'href',
    new RegExp(`/app/jobs/view/?\\?as=professional&id=${JOB}`),
  );
  await page.goto(`/app?org=${ORG}`);
  await expect(page.getByRole('main').getByRole('link', { name: /Jobs/ })).toContainText('1 open job');
  await expect(page.getByRole('main').getByRole('link', { name: 'Post a job' })).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
