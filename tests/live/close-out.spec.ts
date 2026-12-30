import { randomUUID } from 'node:crypto';

import { expect, test, type APIRequestContext } from '@playwright/test';

import { API, bearer, createConfirmedAccount, createVerifiedEngineer, introduce, signIn } from './journeys';

/** A hospital's job with a chosen engineer, both introduced. Made at the API: the screens have their own journeys. */
async function introducedJob(request: APIRequestContext) {
  const engineer = await createVerifiedEngineer(request);
  const hospital = await createConfirmedAccount(request);
  const headers = await bearer(request, hospital.email);
  const created = await request.post(`${API}/organizations`, {
    headers,
    data: {
      type: 'HOSPITAL',
      name: `Mula ${randomUUID().slice(0, 8)}`,
      address: { line1: '12, Karve Road', locality: 'Erandwane', city: 'PUNE', pincode: '411004' },
    },
  });
  const orgId = (await created.json()).data.organization.id as string;
  const jobs = `${API}/organizations/${orgId}/jobs`;
  const kinds = (await (await request.get(`${API}/catalog/equipment-categories`)).json()).data;
  const posted = await request.post(jobs, {
    headers,
    data: {
      jobType: 'BREAKDOWN_REPAIR',
      equipment: { categoryId: kinds.find(({ code }: { code: string }) => code === 'CT').id, model: 'Optima CT660' },
      title: `CT is too warm ${randomUUID().slice(0, 8)}`,
      faultDescription: 'The scanner stops after ten minutes with a warning about its temperature.',
      city: 'PUNE',
      urgency: 'HIGH',
    },
  });
  expect(posted.status(), await posted.text()).toBe(201);
  const jobId = (await posted.json()).data.id as string;
  const response = await request.post(`${API}/professional/jobs/${jobId}/responses`, {
    headers: engineer.headers,
    data: {
      respondedAs: 'SERVICE_ENGINEER',
      availability: { earliestAt: new Date(Date.now() + 24 * 3_600_000).toISOString() },
      quote: { type: 'FIXED', amountPaise: 1_250_000 },
    },
  });
  expect(response.status(), await response.text()).toBe(201);
  const chosen = await request.post(`${jobs}/${jobId}/selection`, {
    headers,
    data: { responseId: (await response.json()).data.id },
  });
  expect(chosen.ok(), await chosen.text()).toBe(true);
  await introduce(jobId);
  const assignments = await (await request.get(`${jobs}/${jobId}/assignments`, { headers })).json();
  return {
    engineer,
    hospital,
    jobPage: `/app/jobs/view?org=${orgId}&id=${jobId}`,
    assignmentPage: `/app/work/assignment?as=professional&id=${assignments.data[0].id}`,
  };
}

/** Slice W8 against the real backend. Our coordinator's call is written to the test database (journeys.ts). */
test('the engineer reports, the hospital closes, and both give feedback', async ({ page, browser, request }) => {
  const { engineer, hospital, jobPage, assignmentPage } = await introducedJob(request);
  await page.goto('/login');
  await signIn(page, engineer.email);
  await expect(page).toHaveURL(/\/app/);
  await page.goto(assignmentPage);
  const report = page.getByRole('region', { name: 'Your report' });
  await report.getByRole('group', { name: 'Is the work done?' }).getByRole('radio', { name: 'Yes' }).check();
  await report.getByRole('group', { name: 'Is a spare part needed?' }).getByRole('radio', { name: 'Yes' }).check();
  await report.getByLabel('What is needed').fill('Fan, call 98765 43210');
  await report.getByRole('button', { name: 'Send your report' }).click();
  await expect(report.getByLabel('What is needed')).toHaveAccessibleDescription(/Remove phone numbers/);
  await report.getByLabel('What is needed').fill('Cooling fan');
  await report.getByLabel('How many').fill('2');
  await report.getByRole('button', { name: 'Send your report' }).click();
  await expect(page.getByText('Your report is sent. Thank you.')).toBeVisible();
  await expect(report).toContainText('2 × Cooling fan');

  const context = await browser.newContext();
  const other = await context.newPage();
  await other.goto('/login');
  await signIn(other, hospital.email);
  await expect(other).toHaveURL(/\/app/);
  await other.goto(jobPage);
  await expect(other.getByRole('region', { name: 'Who you chose' })).toContainText(engineer.fullName);
  await expect(other.getByRole('region', { name: 'The engineer’s report' })).toContainText('2 × Cooling fan');
  await other.getByRole('radio', { name: 'Partly' }).check();
  await other.getByLabel('Notes (optional)').fill('Two fans are ordered.');
  await other.getByRole('button', { name: 'Close the job' }).click();
  await expect(other.getByText('Partly resolved.')).toBeVisible();
  const feedback = other.getByRole('region', { name: 'Your feedback' });
  await feedback.getByRole('radio', { name: '4, good' }).check();
  await feedback.getByRole('button', { name: 'Send your feedback' }).click();
  await expect(feedback.getByText('Thank you.')).toBeVisible();
  // The API does not say that it was given, so the form is there again, and a second one is refused.
  await other.reload();
  await feedback.getByRole('radio', { name: '1, poor' }).check();
  await feedback.getByRole('button', { name: 'Send your feedback' }).click();
  await expect(feedback.getByText('already given')).toBeVisible();
  await context.close();

  await page.reload();
  await expect(page.getByText('The requester’s answer: partly resolved.')).toBeVisible();
  await expect(page.getByText('Two fans are ordered.')).toHaveCount(0);
  const own = page.getByRole('region', { name: 'Your feedback' });
  await own.getByRole('radio', { name: '5, excellent' }).check();
  await own.getByLabel('Comment (optional)').fill('Clear about the fault.');
  await own.getByRole('button', { name: 'Send your feedback' }).click();
  await expect(own.getByText('Thank you.')).toBeVisible();
});

test('the hospital says that the work does not go ahead, and the job opens again', async ({ page, request }) => {
  const { hospital, jobPage } = await introducedJob(request);
  await page.goto('/login');
  await signIn(page, hospital.email);
  await expect(page).toHaveURL(/\/app/);
  await page.goto(jobPage);
  await page.getByRole('button', { name: 'The work does not go ahead' }).click();
  await page.getByLabel('Reason (optional)').fill('We did not agree on a date');
  await page.getByRole('button', { name: 'Yes, open the job again' }).click();
  await expect(page.getByText('The job is open again.')).toBeVisible();
  await expect(page.getByRole('region', { name: 'History' })).toContainText('Open again: the work was not taken');
  await expect(page.getByRole('region', { name: 'Responses' })).toContainText('No responses yet');
});

test('the engineer says that the work does not go ahead', async ({ page, request }) => {
  const { engineer, assignmentPage } = await introducedJob(request);
  await page.goto('/login');
  await signIn(page, engineer.email);
  await expect(page).toHaveURL(/\/app/);
  await page.goto(assignmentPage);
  await page.getByRole('button', { name: 'The work does not go ahead' }).click();
  await page.getByRole('button', { name: 'Yes, it does not go ahead' }).click();
  await expect(page.getByText('You were introduced, but the work did not go ahead.')).toBeVisible();
  // The name and address are hidden again (OD-15).
  await expect(page.getByRole('region', { name: 'The requester' })).toHaveCount(0);
});
