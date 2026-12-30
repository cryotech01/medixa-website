import type { Page } from '@playwright/test';

import { prepareApi, signedIn, user, type Answer } from './api';
import { expect, expectNoAccessibilityViolations, expectNoHorizontalOverflow, test } from './fixtures';

/** Professional profile and verification (design §5, slice W4), with prepared answers of the API. */
const CT = '1'.repeat(24);
const MRI = '2'.repeat(24);
const RECORD = 'c'.repeat(24);
const iso = '2026-12-25T05:00:00.000Z';
const inDays = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const catalog = {
  'GET /catalog/cities': {
    data: [
      { code: 'PUNE', name: 'Pune', state: 'Maharashtra' },
      { code: 'MUMBAI', name: 'Mumbai', state: 'Maharashtra' },
    ],
  },
  'GET /catalog/equipment-categories': {
    data: [
      { id: CT, code: 'CT', name: 'CT scanner' },
      { id: MRI, code: 'MRI', name: 'MRI' },
    ],
  },
  'GET /catalog/equipment-brands': { data: [] },
};

const capability = {
  type: 'SERVICE_ENGINEER',
  verificationStatus: 'NOT_SUBMITTED',
  verifiedUntil: null as string | null,
  decidedAt: null,
  addedAt: iso,
  effectivelyVerified: false,
};

const profile = {
  id: '9'.repeat(24),
  userId: user.id,
  status: 'ACTIVE',
  statusReason: null as string | null,
  statusChangedAt: null,
  identityVerification: { status: 'NOT_SUBMITTED', verifiedUntil: null as string | null, decidedAt: null },
  capabilities: [capability],
  headline: 'CT service engineer',
  bio: null,
  experienceYears: 12,
  specializations: ['CT tube replacement'],
  supportedCategoryIds: [CT],
  supportedBrandIds: [],
  serviceCities: ['PUNE'],
  isAcceptingJobs: true,
  photo: null,
  stats: { jobsWon: 0, jobsCompleted: 0 },
  version: 3,
  createdAt: iso,
  updatedAt: iso,
};

const documentType = (key: string, name: string, extra: object = {}) => ({
  id: key.padEnd(24, '0'),
  key,
  name,
  description: 'Your name and photo must be readable.',
  appliesTo: 'PROFESSIONAL_IDENTITY',
  capabilityType: null,
  requirement: 'REQUIRED',
  hasExpiry: false,
  acceptedFormats: ['PDF', 'JPEG', 'PNG'],
  ...extra,
});
const engineer = { appliesTo: 'PROFESSIONAL_CAPABILITY', capabilityType: 'SERVICE_ENGINEER' };
const documentTypes = [
  documentType('GOVT_PHOTO_ID', 'Government photo ID'),
  documentType('OEM_TRAINING', 'OEM training certificate', { ...engineer, requirement: 'OPTIONAL', hasExpiry: true }),
];

const document = {
  index: 0,
  documentType: { key: 'GOVT_PHOTO_ID', name: 'Government photo ID', hasExpiry: false },
  expiresOn: null,
  originalFileName: 'pan-card.pdf',
  format: 'PDF',
  sizeBytes: 240_000,
  uploadedAt: iso,
  scanStatus: 'CLEAN',
};

const record = {
  id: RECORD,
  subjectType: 'PROFESSIONAL_IDENTITY',
  capabilityType: null as string | null,
  status: 'DRAFT',
  documents: [] as object[],
  applicantNote: null,
  submittedAt: null as string | null,
  decision: null as object | null,
  revocation: null,
  withdrawnAt: null,
  previousRecordId: null,
  createdAt: iso,
  updatedAt: iso,
};
const refused = {
  ...record,
  id: 'd'.repeat(24),
  status: 'REJECTED',
  documents: [document],
  submittedAt: iso,
  decision: {
    outcome: 'REJECTED',
    reason: 'The photo is not readable.',
    validUntil: null,
    decidedAt: iso,
    documentFindings: [{ docIndex: 0, finding: 'Too dark' }],
  },
};

const prepare = (page: Page, answers: Record<string, Answer | Answer[]> = {}) =>
  prepareApi(page, {
    ...signedIn,
    ...catalog,
    'GET /me/contexts': {
      data: [
        {
          type: 'PROFESSIONAL',
          profileStatus: 'ACTIVE',
          capabilities: [{ type: 'SERVICE_ENGINEER', verificationStatus: 'PENDING', effectivelyVerified: false }],
          permissions: [],
        },
      ],
    },
    'GET /professional/profile': { data: profile },
    'GET /professional/verification-document-types': { data: documentTypes },
    'GET /professional/verification-records': { data: [] },
    ...answers,
  });

const identity = (page: Page) => page.getByRole('region', { name: 'Your identity' });

test.describe('profile', () => {
  test('is created from the home page, and leads to verification', async ({ page }) => {
    const requests = await prepare(page, {
      'GET /professional/profile': { status: 404, error: 'NOT_FOUND' },
      'POST /professional/profile': { status: 201, data: profile },
    });
    await page.goto('/app');
    await page.getByRole('link', { name: 'Create your professional profile' }).click();
    await page.getByRole('button', { name: 'Create the profile' }).click();
    await expect(page.getByRole('group', { name: 'I work as a' })).toHaveAccessibleDescription(/Choose at least one/);
    await expect(page.getByLabel('Years of experience')).toHaveAccessibleDescription(/Enter your years/);
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);

    await page.getByRole('checkbox', { name: 'Service engineer' }).check();
    await page.getByLabel('Years of experience').fill('12');
    await page.getByRole('checkbox', { name: 'Pune' }).check();
    await page.getByRole('checkbox', { name: 'CT scanner' }).check();
    await page.getByLabel('Special skills').fill('Tube replacement, , tube Replacement, Detectors');
    await page.getByRole('button', { name: 'Create the profile' }).click();
    await expect(page).toHaveURL('/app/professional/verification');
    const sent = requests.find((request) => request.method() === 'POST' && request.url().endsWith('/profile'));
    expect(sent?.postDataJSON()).toEqual({
      capabilities: ['SERVICE_ENGINEER'],
      experienceYears: 12,
      specializations: ['tube Replacement', 'Detectors'],
      supportedCategoryIds: [CT],
      supportedBrandIds: [],
      serviceCities: ['PUNE'],
      isAcceptingJobs: true,
    });
  });

  test('asks for a confirmed email address first', async ({ page }) => {
    await prepare(page, {
      'GET /me': { data: { ...user, emailVerified: false } },
      'GET /professional/profile': { status: 404, error: 'NOT_FOUND' },
    });
    await page.goto('/app/professional');
    await expect(page.getByText('Confirm your email address first.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create the profile' })).toHaveCount(0);
  });

  test('is shown and edited; contact details are refused on their own field', async ({ page }) => {
    const requests = await prepare(page, {
      'PATCH /professional/profile': [
        {
          status: 422,
          error: 'CONTACT_DETAILS_NOT_ALLOWED',
          details: [{ path: 'specializations.0', message: 'Contains contact details' }],
        },
        { data: { ...profile, headline: null, version: 4 } },
      ],
    });
    await page.goto('/app/professional');
    await expect(page.getByText('CT scanner')).toBeVisible();
    await expect(page.getByText('12 years')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Profile', exact: true })).toHaveAttribute('aria-current', 'page');
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
    await page.getByRole('button', { name: 'Edit the profile' }).click();
    await page.getByLabel('Headline').fill('');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByLabel('Special skills')).toHaveAccessibleDescription(/Remove phone numbers/);
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Your profile is saved.')).toBeVisible();
    const sent = requests.filter((request) => request.method() === 'PATCH');
    expect(sent.at(-1)?.postDataJSON()).toMatchObject({ headline: null, version: 3, supportedCategoryIds: [CT] });
  });

  test('a second kind of work can be added, and removed after a question', async ({ page }) => {
    const both = { ...profile, capabilities: [capability, { ...capability, type: 'SERVICE_TECHNICIAN' }] };
    await prepare(page, {
      'POST /professional/capabilities': { status: 201, data: both },
      'DELETE /professional/capabilities/SERVICE_TECHNICIAN': { data: profile },
    });
    await page.goto('/app/professional');
    const work = page.getByRole('region', { name: 'What you work as' });
    // The last one cannot be removed.
    await expect(work.getByRole('button', { name: 'Remove' })).toHaveCount(0);
    await work.getByRole('button', { name: 'Add service technician' }).click();
    const technician = work.getByRole('listitem').filter({ hasText: 'Service technician' });
    await technician.getByRole('button', { name: 'Remove' }).click();
    await technician.getByRole('button', { name: 'Remove it' }).click();
    await expect(technician).toHaveCount(0);
  });

  test('a suspended profile shows the reason and cannot be changed', async ({ page }) => {
    await prepare(page, {
      'GET /professional/profile': {
        data: { ...profile, status: 'SUSPENDED', statusReason: 'Complaint under review' },
      },
    });
    await page.goto('/app/professional');
    await expect(page.getByText('Reason: Complaint under review')).toBeVisible();
    await expect(page.getByRole('button', { name: /Edit|Add/ })).toHaveCount(0);
    await page.getByRole('link', { name: 'Verification', exact: true }).click();
    await expect(identity(page)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
  });
});

test.describe('verification', () => {
  test('from the first document to the request at our team', async ({ page }) => {
    const base = `/professional/verification-records/${RECORD}`;
    const pending = { ...record, status: 'PENDING', documents: [document], submittedAt: iso };
    const requests = await prepare(page, {
      'POST /professional/verification-records': { status: 201, data: record },
      [`POST ${base}/documents`]: { status: 201, data: { ...record, documents: [document] } },
      [`POST ${base}/submit`]: [
        { error: 'VALIDATION_ERROR', details: [{ path: 'documents', message: 'Add: Government photo ID' }] },
        { data: pending },
      ],
      [`POST ${base}/withdraw`]: { data: { ...pending, status: 'WITHDRAWN' } },
    });
    await page.goto('/app/professional/verification');
    await expect(identity(page)).toContainText('Government photo ID');
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);
    await identity(page).getByRole('button', { name: 'Start' }).click();
    await expect(identity(page).getByRole('paragraph').filter({ hasText: 'Not sent yet' })).toBeFocused();
    await identity(page).getByRole('button', { name: 'Send to our team' }).click();
    await expect(identity(page).getByRole('alert')).toContainText('Add: Government photo ID');

    const input = identity(page).getByLabel('Choose a file for Government photo ID');
    await input.setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('x') });
    await expect(identity(page).getByText('Choose a PDF or JPEG or PNG file.')).toBeVisible();
    await input.setInputFiles({
      name: 'big.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.alloc(5 * 1024 * 1024 + 1),
    });
    await expect(identity(page).getByText('Choose a file of at most 5 MB.')).toBeVisible();
    expect(requests.some((request) => request.url().endsWith('/documents'))).toBe(false);
    await input.setInputFiles({ name: 'pan-card.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') });
    await expect(identity(page).getByText('pan-card.pdf').first()).toBeVisible();
    await expectNoAccessibilityViolations(page);
    await expectNoHorizontalOverflow(page);

    await identity(page).getByLabel('Note for our team').fill('  PAN card  ');
    await identity(page).getByRole('button', { name: 'Send to our team' }).click();
    await expect(identity(page).getByText('Our team is checking them')).toBeVisible();
    const sent = requests.filter((request) => request.url().endsWith('/submit'));
    expect(sent[1]?.postDataJSON()).toEqual({ applicantNote: 'PAN card' });

    await identity(page).getByRole('button', { name: 'Take the request back' }).click();
    await identity(page).getByRole('button', { name: 'Take it back' }).click();
    await expect(identity(page).getByRole('button', { name: 'Start' })).toBeVisible();
  });

  test('the end date of a document is optional, but not half-typed', async ({ page, browserName }) => {
    const draft = { ...record, ...engineer, subjectType: 'PROFESSIONAL_CAPABILITY' };
    const undated = {
      ...document,
      originalFileName: 'oem.pdf',
      documentType: { key: 'OEM_TRAINING', name: 'OEM training certificate', hasExpiry: true },
    };
    const requests = await prepare(page, {
      'GET /professional/verification-records': { data: [draft] },
      [`POST /professional/verification-records/${RECORD}/documents`]: {
        status: 201,
        data: { ...draft, documents: [undated] },
      },
    });
    await page.goto('/app/professional/verification');
    const panel = page.getByRole('region', { name: 'Service engineer' });
    const file = { name: 'oem.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') };
    const uploads = () => requests.filter((request) => request.url().endsWith('/documents'));
    if (browserName === 'chromium') {
      // Only the first part of the date; WebKit's date box cannot be left half-typed.
      await panel.getByLabel('Valid until').pressSequentially('06');
      await panel.getByLabel(/Choose a file/).setInputFiles(file);
      await expect(panel.getByLabel('Valid until')).toHaveAccessibleDescription(/Complete the date/);
      expect(uploads()).toHaveLength(0);
      // The cursor moved on to the day, so one step back to clear the month.
      await panel.getByLabel('Valid until').press('ArrowLeft');
      await panel.getByLabel('Valid until').press('Backspace');
    }
    await panel.getByLabel(/Choose a file/).setInputFiles(file);
    await expect(panel.getByText('no end date given')).toBeVisible();
    await panel.getByLabel('Valid until').fill('2028-06-30');
    await panel.getByLabel(/Add another file/).setInputFiles(file);
    await expect(panel.getByLabel('Valid until')).toHaveValue('');
    expect(uploads()).toHaveLength(2);
  });

  test('a refusal shows the reason, and can be corrected', async ({ page }) => {
    await prepare(page, {
      'GET /professional/profile': {
        data: { ...profile, identityVerification: { ...profile.identityVerification, status: 'REJECTED' } },
      },
      'GET /professional/verification-records': { data: [refused] },
      'POST /professional/verification-records': { status: 201, data: record },
    });
    await page.goto('/app/professional/verification');
    await expect(identity(page).getByText('The photo is not readable.').first()).toBeVisible();
    await expect(identity(page).getByText('Too dark')).toBeVisible();
    await expectNoAccessibilityViolations(page);
    await identity(page).getByRole('button', { name: 'Correct and send again' }).click();
    await expect(identity(page).getByLabel('Note for our team')).toHaveAccessibleDescription(/what you corrected/);
  });

  test('a verified person sees until when, and can renew only in the last 30 days', async ({ page }) => {
    const verified = (identityDays: number, workDays: number) => ({
      ...profile,
      identityVerification: { status: 'VERIFIED', verifiedUntil: inDays(identityDays), decidedAt: iso },
      capabilities: [
        { ...capability, verificationStatus: 'VERIFIED', verifiedUntil: inDays(workDays), effectivelyVerified: true },
      ],
    });
    await prepare(page, { 'GET /professional/profile': { data: verified(200, 10) } });
    await page.goto('/app/professional/verification');
    await expect(page.getByText('You are verified as a service engineer.')).toBeVisible();
    await expect(identity(page).getByText('You can renew it from')).toBeVisible();
    await expect(identity(page).getByRole('button')).toHaveCount(0);
    const work = page.getByRole('region', { name: 'Service engineer' });
    await expect(work.getByRole('button', { name: 'Renew it' })).toBeVisible();
  });
});

test('home shows the state of the profile to someone who works with it', async ({ page }) => {
  await prepare(page, {
    'POST /me/active-context': {},
  });
  await page.goto('/app');
  await page.getByRole('link', { name: /Service engineer or technician/ }).click();
  const panel = page.getByRole('region', { name: 'Your verification' });
  await expect(panel.getByText('Not sent yet').first()).toBeVisible();
  await expectNoAccessibilityViolations(page);
  await expectNoHorizontalOverflow(page);
  await expect(page.getByRole('navigation').getByRole('link')).toHaveText([
    'Overview',
    'Work',
    'Requests',
    'Profile',
    'Verification',
  ]);
  await panel.getByRole('link', { name: 'Continue the verification' }).click();
  await expect(page).toHaveURL('/app/professional/verification');
});
