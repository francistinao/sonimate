import { expect, test } from '@playwright/test';

test('renders every component in the gallery', async ({ page }) => {
  await page.goto('/');
  for (const id of [
    'press-button',
    'toggle-switch',
    'sheet-trigger',
    'card-list',
    'toast-trigger',
  ]) {
    await expect(page.getByTestId(id)).toBeVisible();
  }
  await expect(page.getByTestId('card-list').locator('li')).toHaveCount(5);
});

test('toggle switch flips aria-checked', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByTestId('toggle-switch');
  await expect(toggle).toHaveAttribute('aria-checked', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-checked', 'true');
});

test('sheet trigger opens the dialog', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('sheet-trigger').click();
  await expect(page.getByTestId('sheet')).toHaveAttribute('open', '');
});

test('toast trigger shows the toast', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('toast-trigger').click();
  await expect(page.getByTestId('toast')).toBeVisible();
});
