/** Shared by the live journeys: accounts, emailed links, the authenticator app. */
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

import { expect, type APIRequestContext, type Page } from '@playwright/test';

import { API_PORT, BACKEND_LOG, CAPTCHA_TOKEN, DATABASE_FILE, DATABASE_NAME, SITE_ORIGIN } from './settings';

export const API = `http://localhost:${API_PORT}/api/v1`;
export const PASSWORD = 'correct horse battery staple';
export const newEmail = () => `live-${randomUUID().slice(0, 8)}@example.com`;

/**
 * The newest emailed link to `page` in an email that contains `text`, such as the name, which is unique here. The backend
 * prints emails to its log.
 */
export async function emailedLink(text: string, page: string): Promise<string> {
  let link: string | undefined;
  await expect
    .poll(
      () => {
        const emails = readFileSync(BACKEND_LOG, 'utf8').split('DEV EMAIL').slice(1);
        const mine = emails.filter((email) => email.includes(text)).join('\n');
        link = [
          ...mine.matchAll(new RegExp(`${SITE_ORIGIN}${page}\\?(id=[a-f0-9]{24}&)?token=[A-Za-z0-9_-]{43}`, 'g')),
        ].at(-1)?.[0];
        return link;
      },
      { timeout: 10_000 },
    )
    .toBeTruthy();
  return link ?? '';
}

export async function createAccount(request: APIRequestContext) {
  const account = { email: newEmail(), fullName: `Asha ${randomUUID().slice(0, 8)}`, password: PASSWORD };
  const { data: terms } = await (await request.get(`${API}/terms`)).json();
  const response = await request.post(`${API}/auth/register`, {
    data: { ...account, phone: '9876543210', termsVersion: terms.version, captchaToken: CAPTCHA_TOKEN },
  });
  expect(response.status()).toBe(202);
  return account;
}

export async function signIn(page: Page, email: string, password = PASSWORD) {
  await page.getByLabel('Email address').fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

/** Registers, confirms the address and signs in at the API; for journeys that begin after that. */
export async function createConfirmedAccount(request: APIRequestContext) {
  const account = await createAccount(request);
  const token = new URL(await emailedLink(account.fullName, '/verify-email')).searchParams.get('token');
  expect((await request.post(`${API}/auth/email/verify`, { data: { token } })).status()).toBe(200);
  return account;
}

/** A bearer header for calls that prepare a journey. */
export async function bearer(request: APIRequestContext, email: string) {
  const headers = { Origin: SITE_ORIGIN };
  const login = await request.post(`${API}/auth/login`, { headers, data: { email, password: PASSWORD } });
  return { ...headers, Authorization: `Bearer ${(await login.json()).data.accessToken}` };
}

/** Plays the authenticator app, with the backend's own library. */
export function authenticator(otpauthUri: string): { generate(options: { timestamp: number }): string } {
  const backend = path.resolve(process.env.MEDIXA_BACKEND_DIR ?? '../medixa-backend', 'package.json');
  const { URI } = createRequire(backend)('otpauth') as {
    URI: { parse(uri: string): { generate(options: { timestamp: number }): string } };
  };
  return URI.parse(otpauthUri);
}

interface Collection {
  insertOne(document: object): Promise<unknown>;
  updateOne(filter: object, change: object): Promise<{ matchedCount: number }>;
}
interface Connection {
  asPromise(): Promise<{ collection(name: string): Collection; close(): Promise<void> }>;
}

type ObjectId = new (id: string) => object;

/** For what our team does in the admin app, which this website has no screen for. */
async function inDatabase<T>(work: (database: { collection(name: string): Collection }, Id: ObjectId) => Promise<T>) {
  const backend = createRequire(path.resolve(process.env.MEDIXA_BACKEND_DIR ?? '../medixa-backend', 'package.json'));
  const mongoose = backend('mongoose') as {
    createConnection(uri: string, options: object): Connection;
    Types: { ObjectId: ObjectId };
  };
  const database = await mongoose
    .createConnection(readFileSync(DATABASE_FILE, 'utf8'), { dbName: DATABASE_NAME })
    .asPromise();
  try {
    return await work(database, mongoose.Types.ObjectId);
  } finally {
    await database.close();
  }
}

/** The coordinator's introduction call, as the backend records it (ADR-060), without the connect it uses. */
export async function introduce(jobId: string) {
  const now = new Date();
  const hours = (count: number) => new Date(now.getTime() + count * 3_600_000);
  await inDatabase(async (database, Id) => {
    const assignment = await database.collection('jobAssignments').updateOne(
      { jobId: new Id(jobId), status: 'PENDING_INTRODUCTION' },
      {
        $set: { status: 'CONNECTED', connectedAt: now, notTakenDeadline: hours(48), coverageEndsAt: hours(30 * 24) },
        $inc: { version: 1 },
      },
    );
    expect(assignment.matchedCount).toBe(1);
    const job = await database
      .collection('serviceJobs')
      .updateOne(
        { _id: new Id(jobId), status: 'PROFESSIONAL_SELECTED' },
        { $set: { status: 'IN_PROGRESS' }, $inc: { version: 1 } },
      );
    expect(job.matchedCount).toBe(1);
    await database.collection('jobStatusHistory').insertOne({
      jobId: new Id(jobId),
      from: 'PROFESSIONAL_SELECTED',
      to: 'IN_PROGRESS',
      actor: { role: 'STAFF' },
      at: now,
    });
  });
}

/**
 * A verified service engineer in Pune. The admin app decides on documents, not this website, so the decision is written
 * to the test database, the way the backend's own tests do it.
 */
export async function createVerifiedEngineer(request: APIRequestContext, kindOfMachine = 'CT') {
  const account = await createConfirmedAccount(request);
  const headers = await bearer(request, account.email);
  const kinds = (await (await request.get(`${API}/catalog/equipment-categories`)).json()).data as {
    id: string;
    code: string;
  }[];
  const profile = await request.post(`${API}/professional/profile`, {
    headers,
    data: {
      capabilities: ['SERVICE_ENGINEER'],
      experienceYears: 12,
      serviceCities: ['PUNE'],
      supportedCategoryIds: kinds.filter(({ code }) => code === kindOfMachine).map(({ id }) => id),
    },
  });
  expect(profile.status()).toBe(201);
  const me = await (await request.get(`${API}/me`, { headers })).json();

  const verifiedUntil = new Date(Date.now() + 365 * 24 * 3_600_000);
  const result = await inDatabase((database, Id) =>
    database.collection('professionalProfiles').updateOne(
      { userId: new Id(me.data.id as string) },
      {
        $set: {
          identityVerification: { status: 'VERIFIED', verifiedUntil },
          'capabilities.0.verificationStatus': 'VERIFIED',
          'capabilities.0.verifiedUntil': verifiedUntil,
        },
      },
    ),
  );
  expect(result.matchedCount).toBe(1);
  return { ...account, headers };
}
