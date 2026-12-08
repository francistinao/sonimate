import { expect, test } from '@playwright/test';
import { styleOf, voiceRecord, watchVoices } from './voices.ts';

export function iconScenarios(): void {
  test('the bell icon swings with a sound and comes to rest', async ({ page }) => {
    await page.addInitScript(watchVoices);
    await page.goto('/');
    const bell = page.getByTestId('icon-bell').locator('[data-part="bell"]');
    await page.getByTestId('icon-bell').click();
    await expect.poll(() => styleOf(bell, 'rotate')).not.toBe('none');
    await expect.poll(async () => (await voiceRecord(page)).most).toBeGreaterThan(0);
    await expect.poll(() => styleOf(bell, 'rotate')).toMatch(/^(none|0deg)$/);
  });

  test('every example icon moves its parts and hands them back at rest', async ({ page }) => {
    await page.goto('/');
    for (const label of ['heart', 'check', 'trash', 'send', 'bookmark']) {
      const part = page.getByTestId(`icon-${label}`).locator('[data-part]').first();
      const inline = () =>
        part.evaluate((element) => (element instanceof SVGElement ? element.style.length : -1));
      await page.getByTestId(`icon-${label}`).click();
      await expect.poll(inline).toBeGreaterThan(0);
      await expect.poll(inline).toBe(0);
    }
  });
}
