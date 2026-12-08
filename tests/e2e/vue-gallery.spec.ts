import { expect, test } from '@playwright/test';
import { effectScenarios } from './effects.ts';
import { gestureScenarios } from './gestures.ts';
import { iconScenarios } from './icons.ts';
import { listAndPageScenarios, pageStyleScenarios } from './lists-and-pages.ts';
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

test('slider knob drags and snaps to the nearest stop', async ({ page }) => {
  await page.addInitScript(watchVoices);
  await page.goto('/');
  const knob = page.getByTestId('slider-knob');
  const box = await knob.boundingBox();
  if (!box) throw new Error('no knob');
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + 20, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 120, y, { steps: 10 });
  await page.waitForTimeout(200);
  await page.mouse.up();
  await expect.poll(() => styleOf(knob, 'translate')).toBe('80px');
  await expect.poll(async () => (await voiceRecord(page)).most).toBeGreaterThan(0);
});

listAndPageScenarios();

test('list cards fade in on the enter intent', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('card-list').scrollIntoViewIfNeeded();
  const cards = page.getByTestId('card-list').locator('li');
  await expect(cards).toHaveCount(5);
  for (let index = 0; index < 5; index++) {
    await expect.poll(() => styleOf(cards.nth(index), 'opacity')).toBe('1');
  }
});
iconScenarios();

test('the effect directive pulses on click', async ({ page }) => {
  await page.addInitScript(watchVoices);
  await page.goto('/');
  const button = page.getByTestId('effect-button');
  await button.scrollIntoViewIfNeeded();
  await button.click();
  await expect.poll(() => styleOf(button, 'scale')).not.toMatch(/^(none|1)$/);
  await expect.poll(async () => (await voiceRecord(page)).most).toBeGreaterThan(0);
});

effectScenarios();
gestureScenarios();
pageStyleScenarios();
