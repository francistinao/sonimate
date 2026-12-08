import { expect, test } from '@playwright/test';
import { effectScenarios } from './effects.ts';
import { gestureScenarios } from './gestures.ts';
import { pageStyleScenarios } from './lists-and-pages.ts';
import { styleOf, voiceRecord, watchVoices } from './voices.ts';

test('a data-sonimate press button sounds', async ({ page }) => {
  await page.addInitScript(watchVoices);
  await page.goto('/');
  await page.getByTestId('press-button').click();
  await expect.poll(async () => (await voiceRecord(page)).firstVoice).toBeGreaterThan(0);
});

test('a data-sonimate toggle follows aria-checked', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('toggle-switch').click();
  await expect.poll(() => styleOf(page.getByTestId('toggle-thumb'), 'translate')).toBe('20px');
});

test('a native dialog animates in when opened', async ({ page }) => {
  await page.goto('/');
  const sheet = page.getByTestId('sheet');
  await page.getByTestId('sheet-trigger').click();
  await expect.poll(() => styleOf(sheet, 'opacity')).toBe('1');
  await page.getByTestId('sheet-close').click();
  await expect(sheet).not.toHaveAttribute('open');
});

test('a click-triggered success plays its sound', async ({ page }) => {
  await page.addInitScript(watchVoices);
  await page.goto('/');
  await page.getByTestId('success-button').click();
  await expect.poll(async () => (await voiceRecord(page)).most).toBeGreaterThan(0);
});

test('buttons added after load are bound', async ({ page }) => {
  await page.addInitScript(watchVoices);
  await page.goto('/');
  await page.getByTestId('add-button').click();
  await expect(page.getByTestId('gallery')).toHaveAttribute('data-active-voices', '0');
  await page.getByTestId('added-press').dispatchEvent('pointerdown');
  await expect.poll(async () => (await voiceRecord(page)).most).toBeGreaterThan(0);
});

test('a data-sonimate enter list fades its items in', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('card-list').scrollIntoViewIfNeeded();
  const cards = page.getByTestId('card-list').locator('li');
  await expect.poll(() => styleOf(cards.first(), 'opacity')).toBe('1');
  await expect.poll(() => styleOf(cards.last(), 'opacity')).toBe('1');
});

test('a data-sonimate effect nudges on hover', async ({ page }) => {
  await page.goto('/');
  const target = page.getByTestId('effect-target');
  await target.scrollIntoViewIfNeeded();
  await target.hover();
  await expect.poll(() => styleOf(target, 'translate')).not.toMatch(/^(none|0px)$/);
});

effectScenarios();
gestureScenarios();
pageStyleScenarios();
