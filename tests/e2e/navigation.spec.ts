import { expect, test } from './fixtures';

test.describe('navigation', () => {
  test('the phone menu opens, moves between pages and closes', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the menu button is shown on phones and tablets');
    await page.goto('/');
    const open = page.getByRole('button', { name: 'Open menu' });
    await open.click();
    const menu = page.getByRole('dialog', { name: 'Menu' });
    await expect(menu).toBeVisible();

    await menu.getByRole('link', { name: 'For engineers' }).click();
    await expect(page).toHaveURL(/\/for-engineers$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Imaging service work');
    await expect(menu).toBeHidden();

    // Opened from the keyboard, so focus has somewhere to return to (Safari does not focus a tapped button).
    await open.focus();
    await page.keyboard.press('Enter');
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(open).toBeFocused();
  });

  test('the desktop navigation marks the current page', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the full navigation is shown on desktop');
    await page.goto('/how-it-works');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: 'How it works' })).toHaveAttribute('aria-current', 'page');
    await nav.getByRole('link', { name: 'FAQ' }).click();
    await expect(page).toHaveURL(/\/faq$/);
    await expect(nav.getByRole('link', { name: 'FAQ' })).toHaveAttribute('aria-current', 'page');
  });

  test('the top bar links to the cities and, on wider screens, the company pages', async ({ page, isMobile }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Pune · Mumbai · more cities soon/ }).click();
    await expect(page).toHaveURL(/\/cities$/);
    const company = page.getByRole('navigation', { name: 'Company' });
    if (isMobile) {
      // Phones show the cities line only; the menu holds the other links.
      await expect(company.getByRole('link', { name: 'Verification' })).toBeHidden();
      return;
    }
    await company.getByRole('link', { name: 'Verification' }).click();
    await expect(page).toHaveURL(/\/verification$/);
    await expect(company.getByRole('link', { name: 'support@dotmedixa.com' })).toHaveAttribute(
      'href',
      'mailto:support@dotmedixa.com',
    );
  });

  test('FAQ answers open and close without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/faq');
    const question = page.getByText('What does it cost?');
    const answer = page.getByText(/Hospitals and diagnostic centres never pay/);
    await expect(answer).toBeHidden();
    await question.click();
    await expect(answer).toBeVisible();
    await context.close();
  });
});
