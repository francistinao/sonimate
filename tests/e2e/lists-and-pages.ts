import { expect, test } from '@playwright/test';
import { styleOf, voiceRecord, watchVoices } from './voices.ts';

export function listAndPageScenarios(): void {
  test('an added task fades in and a removed one leaves before it unmounts', async ({ page }) => {
    await page.goto('/');
    const tasks = page.getByTestId('task-list').getByTestId('task');
    await expect(tasks).toHaveCount(2);
    await page.getByTestId('task-add').click();
    await expect(tasks).toHaveCount(3);
    await expect.poll(() => styleOf(tasks.nth(2), 'opacity')).toBe('1');
    await tasks.first().getByTestId('task-remove').click();
    await expect.poll(() => styleOf(tasks.first(), 'opacity')).not.toBe('1');
    await expect(tasks).toHaveCount(2);
    await expect(tasks.first()).toContainText('Review the draft');
  });

  test('the page switch swaps content with a sound', async ({ page }) => {
    await page.addInitScript(watchVoices);
    await page.goto('/');
    await expect(page.getByTestId('route-page')).toContainText('Overview');
    await page.getByTestId('route-next').click();
    await expect(page.getByTestId('route-page')).toContainText('Activity');
    await expect.poll(async () => (await voiceRecord(page)).most).toBeGreaterThan(0);
  });
}
