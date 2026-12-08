import { expect, type Locator, type Page, test } from '@playwright/test';

async function dragBy(page: Page, target: Locator, dx: number, dy: number) {
  await target.evaluate((element) => element.scrollIntoView({ block: 'center' }));
  const box = await target.boundingBox();
  if (!box) throw new Error('target has no box');
  const x = box.x + box.width / 2;
  const y = box.y + Math.min(box.height / 2, 20);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 12 });
  await page.waitForTimeout(150);
  await page.mouse.up();
}

export function gestureScenarios(): void {
  test('a card swiped right disappears and undo brings it back', async ({ page }) => {
    await page.goto('/');
    const cards = page.getByTestId('swipe-list').locator('li');
    await expect(cards).toHaveCount(3);
    await dragBy(page, cards.first(), 160, 0);
    await expect(cards).toHaveCount(2);
    await page.getByTestId('swipe-undo').click();
    await expect(cards).toHaveCount(3);
  });

  test('a row swiped left reveals delete', async ({ page }) => {
    await page.goto('/');
    await dragBy(page, page.getByTestId('delete-row-face'), -60, 0);
    await page.getByTestId('delete-action').click();
    await expect(page.getByTestId('delete-row')).toHaveCount(0);
    await page.getByTestId('delete-restore').click();
    await expect(page.getByTestId('delete-row')).toHaveCount(1);
  });

  test('pull to refresh shows the refreshed time', async ({ page }) => {
    await page.goto('/');
    const stamp = page.getByTestId('refreshed-at');
    await expect(stamp).toHaveText('Not refreshed yet');
    await dragBy(page, page.getByTestId('pull-panel'), 0, 260);
    await expect(stamp).toContainText('Refreshed at', { timeout: 4000 });
  });
}
