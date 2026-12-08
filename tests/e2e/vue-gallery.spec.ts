import { expect, test } from '@playwright/test';
import { styleOf, voiceRecord, watchVoices } from './voices.ts';

test('press button sounds within 100 ms once audio is running', async ({ page }) => {
  await page.addInitScript(watchVoices);
  await page.goto('/');
  await page.getByTestId('press-button').click();
  await expect.poll(async () => (await voiceRecord(page)).firstVoice).toBeGreaterThan(0);
  await expect(page.getByTestId('gallery')).toHaveAttribute('data-active-voices', '0');
  await page.evaluate(() =>
    Object.assign(Reflect.get(window, 'voiceRecord'), { down: 0, firstVoice: 0 }),
  );
  await page.getByTestId('press-button').click();
  await expect.poll(async () => (await voiceRecord(page)).firstVoice).toBeGreaterThan(0);
  const { down, firstVoice } = await voiceRecord(page);
  expect(firstVoice - down).toBeLessThan(100);
});

test('toggle thumb slides when switched on', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('toggle-switch').click();
  await expect(page.getByTestId('toggle-switch')).toHaveAttribute('aria-checked', 'true');
  await expect.poll(() => styleOf(page.getByTestId('toggle-thumb'), 'translate')).toBe('20px');
});

test('sheet opens and closes after its exit animation', async ({ page }) => {
  await page.goto('/');
  const sheet = page.getByTestId('sheet');
  await page.getByTestId('sheet-trigger').click();
  await expect.poll(() => styleOf(sheet, 'opacity')).toBe('1');
  await page.getByTestId('sheet-close').click();
  await expect(sheet).toHaveAttribute('open', '');
  await expect(sheet).not.toHaveAttribute('open');
});

test('toast appears and hides itself', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('toast-trigger').click();
  await expect(page.getByTestId('toast')).toBeVisible();
  await expect(page.getByTestId('toast')).toBeHidden({ timeout: 5000 });
});
