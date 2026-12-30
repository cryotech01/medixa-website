import { randomUUID } from 'node:crypto';

import { expect, test } from '@playwright/test';

import { dayAfter } from '../../src/lib/format/dates';

import { API, bearer, createConfirmedAccount, createVerifiedEngineer, signIn } from './journeys';

/** Slice W7 against the real backend. The hospital acts at the API: its screens have their own journey (jobs.spec.ts). */
test('an engineer finds a job, responds, answers a question, is chosen and declines', async ({ page, request }) => {
  const engineer = await createVerifiedEngineer(request);
  const account = await createConfirmedAccount(request);
  const headers = await bearer(request, account.email);
  const created = await request.post(`${API}/organizations`, {
    headers,
    data: {
      type: 'HOSPITAL',
      name: `Deccan ${randomUUID().slice(0, 8)}`,
      address: { line1: '12, Karve Road', locality: 'Erandwane', city: 'PUNE', pincode: '411004' },
    },
  });
  const jobs = `${API}/organizations/${(await created.json()).data.organization.id}/jobs`;
  const kinds = (await (await request.get(`${API}/catalog/equipment-categories`)).json()).data;
  const title = `CT table is stuck ${randomUUID().slice(0, 8)}`;
  const posted = await request.post(jobs, {
    headers,
    data: {
      jobType: 'BREAKDOWN_REPAIR',
      equipment: { categoryId: kinds.find(({ code }: { code: string }) => code === 'CT').id, model: 'Optima CT660' },
      title,
      faultDescription: 'The table does not move and the console shows error 17.',
      city: 'PUNE',
      urgency: 'HIGH',
    },
  });
  expect(posted.status(), await posted.text()).toBe(201);
  const jobId = (await posted.json()).data.id as string;

  await page.goto('/login');
  await signIn(page, engineer.email);
  await expect(page).toHaveURL(/\/app/);
  await page.goto('/app/work?as=professional');
  await page.getByLabel('Urgency').selectOption('High');
  await page.getByRole('link', { name: new RegExp(title) }).click();
  await expect(page.getByText('The table does not move')).toBeVisible();
  await page.getByRole('radio', { name: 'Fixed charge' }).check();
  await page.getByLabel('Your charge, in rupees').fill('12,500');
  await page.getByLabel('When could you come').fill(`${dayAfter(Date.now(), 1)}T18:30`);
  await page.getByLabel('Message (optional)').fill('Call me on 98765 43210.');
  await page.getByRole('button', { name: 'Send your response' }).click();
  await expect(page.getByLabel('Message (optional)')).toHaveAccessibleDescription(/Remove phone numbers/);
  await page.getByLabel('Message (optional)').fill('I know this table.');
  await page.getByRole('button', { name: 'Send your response' }).click();
  const offer = page.getByRole('region', { name: 'Your offer' });
  await expect(offer).toContainText('₹12,500, for the whole job');
  await expect(offer).toContainText('6:30 pm');
  const responseId = new URL(page.url()).searchParams.get('id') ?? '';

  await page.getByRole('button', { name: 'Change your response' }).click();
  await page.getByLabel('Your charge, in rupees').fill('11000');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(offer).toContainText('₹11,000, for the whole job');
  await expect(offer).toContainText('₹12,500, until');

  const question = await request.post(`${jobs}/${jobId}/responses/${responseId}/messages`, {
    headers,
    data: { body: 'Is a new motor included?' },
  });
  expect(question.status(), await question.text()).toBe(201);
  const messages = page.getByRole('region', { name: 'Questions and answers' });
  // It arrives by itself.
  await expect(messages.getByText('Is a new motor included?')).toBeVisible();
  await messages.getByLabel('Your message').fill('No, only the repair.');
  await messages.getByRole('button', { name: 'Send' }).click();
  await expect(messages.getByRole('listitem').last()).toContainText('No, only the repair.');

  await page.getByRole('link', { name: 'Read the whole job' }).click();
  await expect(page.getByText('You have already responded to this job.')).toBeVisible();

  const chosen = await request.post(`${jobs}/${jobId}/selection`, { headers, data: { responseId } });
  expect(chosen.ok(), await chosen.text()).toBe(true);
  await page.goto('/app/notifications');
  await page.getByRole('link', { name: 'Open the assignment' }).first().click();
  await expect(page.getByText('Our coordinator calls you')).toBeVisible();
  await expect(page.getByRole('region', { name: 'The requester' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Decline this job' }).click();
  await page.getByRole('button', { name: 'Yes, decline' }).click();
  await expect(page.getByText('You have declined.')).toBeVisible();
  await page.getByRole('link', { name: 'Read the messages' }).click();
  await expect(page.getByText('You were chosen, and you declined.')).toBeVisible();
  await expect(page.getByText('These messages are closed.')).toBeVisible();
});
