import { randomUUID } from 'node:crypto';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import { API, bearer, createConfirmedAccount, createVerifiedEngineer, signIn } from './journeys';

const earliestAt = () => new Date(Date.now() + 24 * 3_600_000).toISOString();
const quote = { type: 'FIXED', amountPaise: 1_250_000, includes: 'Visit and repair' };

/** Slice W6 against the real backend. The engineer answers at the API: their screens come with W7. */
test('a hospital posts a job, asks a question, chooses an engineer and takes the choice back', async ({
  page,
  request,
}) => {
  const engineer = await createVerifiedEngineer(request);
  const account = await createConfirmedAccount(request);
  const headers = await bearer(request, account.email);
  const created = await request.post(`${API}/organizations`, {
    headers,
    data: {
      type: 'HOSPITAL',
      name: `Sahyadri ${randomUUID().slice(0, 8)}`,
      address: { line1: '12, Karve Road', locality: 'Erandwane', city: 'PUNE', pincode: '411004' },
    },
  });
  const orgId = (await created.json()).data.organization.id as string;
  const kinds = (await (await request.get(`${API}/catalog/equipment-categories`)).json()).data;
  const machine = await request.post(`${API}/organizations/${orgId}/equipment`, {
    headers,
    data: {
      categoryId: kinds.find(({ code }: { code: string }) => code === 'CT').id,
      model: 'Optima CT660',
      brandOther: 'GE HealthCare',
    },
  });
  expect(machine.status()).toBe(201);

  await page.goto('/login');
  await signIn(page, account.email);
  await expect(page).toHaveURL('/app');
  await page.goto(`/app/equipment/machine?org=${orgId}&id=${(await machine.json()).data.id}`);
  await page.getByRole('link', { name: 'Post a job for this machine' }).click();
  await expect(page.getByLabel('Machine', { exact: true }).locator('option:checked')).toContainText('Optima CT660');
  await expect(page.getByRole('radio', { name: 'Pune' })).toBeChecked();
  await page.getByRole('radio', { name: 'Breakdown repair' }).check();
  const title = `CT does not start ${randomUUID().slice(0, 8)}`;
  await page.getByLabel('Title').fill(title);
  await page.getByLabel('What is wrong').fill('Call 98765 43210, the scanner shows error 42.');
  await page.getByRole('radio', { name: 'Critical' }).check();
  await page.getByRole('button', { name: 'Post the job' }).click();
  await expect(page.getByLabel('What is wrong')).toHaveAccessibleDescription(/Remove phone numbers/);
  await page.getByLabel('What is wrong').fill('The scanner shows error 42 and does not start.');
  await page.getByRole('button', { name: 'Post the job' }).click();
  await expect(page.getByRole('region', { name: title })).toBeVisible();
  await expect(page.getByText('No responses yet')).toBeVisible();
  const jobId = new URL(page.url()).searchParams.get('id') ?? '';

  const photos = page.getByRole('region', { name: 'Photos' });
  await photos.getByLabel('Add a photo').setInputFiles(path.resolve('public/apple-touch-icon.png'));
  await expect(photos.getByRole('button', { name: 'Remove photo 1' })).toBeVisible();
  await page.getByRole('button', { name: 'Edit the details' }).click();
  await page.getByLabel('Times that suit you').fill('Any day after 6 pm');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Your changes are saved.')).toBeVisible();
  await expect(page.getByText('Any day after 6 pm')).toBeVisible();

  const response = await request.post(`${API}/professional/jobs/${jobId}/responses`, {
    headers: engineer.headers,
    data: { respondedAs: 'SERVICE_ENGINEER', availability: { earliestAt: earliestAt() }, quote },
  });
  expect(response.status(), await response.text()).toBe(201);
  await page.goto('/app/notifications');
  await page.getByRole('link', { name: 'Open the job' }).first().click();
  await page.getByRole('link', { name: /₹12,500/ }).click();
  const questions = page.getByRole('region', { name: 'Questions and answers' });
  await questions.getByLabel('Your message').fill('Is the spare part included?');
  await questions.getByRole('button', { name: 'Send' }).click();
  await expect(questions.getByRole('listitem')).toContainText('Is the spare part included?');
  const reply = await request.post(`${API}/professional/responses/${(await response.json()).data.id}/messages`, {
    headers: engineer.headers,
    data: { body: 'Yes, a power supply is included.' },
  });
  expect(reply.status()).toBe(201);
  // It arrives by itself.
  await expect(questions.getByText('Yes, a power supply is included.')).toBeVisible();

  await page.getByRole('button', { name: 'Choose this engineer' }).click();
  await page.getByRole('button', { name: 'Yes, choose' }).click();
  const chosen = page.getByRole('region', { name: 'Who you chose' });
  await expect(chosen).toContainText('₹12,500');
  await expect(chosen).not.toContainText(engineer.fullName);
  await chosen.getByRole('link', { name: 'Read the messages' }).click();
  await expect(page.getByText('These messages are closed.')).toBeVisible();
  await page.getByRole('link', { name: /Back to/ }).click();
  await page.getByRole('button', { name: 'Take your choice back' }).click();
  await page.getByRole('button', { name: 'Yes, take it back' }).click();
  await expect(page.getByText('You can choose someone else.')).toBeVisible();
  await expect(page.getByRole('link', { name: /₹12,500/ })).toBeVisible();
  await page.getByRole('button', { name: 'Cancel the job' }).click();
  await page.getByLabel('Reason (optional)').fill('Fixed by our own team');
  await page.getByRole('button', { name: 'Yes, cancel it' }).click();
  await expect(page.getByText('This job was cancelled.')).toBeVisible();

  // The machine's history now has the job, with a link to it.
  await page.getByRole('link', { name: 'GE HealthCare Optima CT660' }).click();
  await page.getByRole('region', { name: 'Service history' }).getByRole('link', { name: title }).click();
  await expect(page.getByRole('region', { name: 'History' })).toContainText('Reason: Fixed by our own team');
});

test('a verified engineer posts a request for a helper and chooses one', async ({ page, request }) => {
  const [engineer, helper] = [
    await createVerifiedEngineer(request, 'MRI'),
    await createVerifiedEngineer(request, 'MRI'),
  ];
  await page.goto('/login');
  await signIn(page, engineer.email);
  await expect(page).toHaveURL(/\/app/);
  await page.goto('/app/jobs?as=professional');
  await expect(page.getByText('Nothing posted yet')).toBeVisible();
  await page.getByRole('link', { name: 'Post a request' }).click();
  await page.getByRole('radio', { name: 'Helper' }).check();
  await page.getByLabel('Kind of machine').selectOption('MRI');
  await page.getByLabel('Model').fill('Signa Explorer');
  await page.getByLabel('Title').fill('Helper for a coil change');
  await page.getByLabel('What you need help with').fill('A second pair of hands on Saturday morning.');
  await page.getByRole('radio', { name: 'Scheduled' }).check();
  await page.getByRole('radio', { name: 'Pune' }).check();
  await page.getByRole('button', { name: 'Post the request' }).click();
  await expect(page.getByRole('region', { name: 'Helper for a coil change' })).toBeVisible();

  const jobId = new URL(page.url()).searchParams.get('id') ?? '';
  const response = await request.post(`${API}/professional/jobs/${jobId}/responses`, {
    headers: helper.headers,
    data: { respondedAs: 'SERVICE_ENGINEER', availability: { earliestAt: earliestAt() }, quote },
  });
  expect(response.status(), await response.text()).toBe(201);
  await page.reload();
  await page.getByRole('link', { name: /₹12,500/ }).click();
  await page.getByRole('button', { name: 'Choose this engineer' }).click();
  await page.getByRole('button', { name: 'Yes, choose' }).click();
  await expect(page.getByText('Our coordinator introduces both of you by phone.')).toBeVisible();
});
