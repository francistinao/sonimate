import { expect, type Page, test } from '@playwright/test';
import { styleOf, voiceRecord, watchVoices } from './voices.ts';

const enterNames = [
  'fadeIn',
  'fadeUp',
  'fadeDown',
  'slideInLeft',
  'slideInRight',
  'scaleIn',
  'popIn',
  'dropIn',
  'flipIn',
  'blurIn',
  'riseIn',
  'reveal',
];
const exitNames = [
  'fadeOut',
  'fadeOutDown',
  'slideOutLeft',
  'slideOutRight',
  'scaleOut',
  'popOut',
  'fallAway',
  'flipOut',
  'blurOut',
  'collapse',
];
const attentionNames = [
  'nudge',
  'pulse',
  'bounce',
  'wobble',
  'jello',
  'heartbeat',
  'tada',
  'wiggle',
  'flash',
  'glow',
];

const inlineLength = (page: Page, group: string) =>
  page
    .getByTestId(`effect-stage-${group}`)
    .evaluate((element) => (element instanceof HTMLElement ? element.style.length : -1));

export function effectScenarios(): void {
  test('every enter and attention effect runs and hands its styles back', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('effect-gallery').scrollIntoViewIfNeeded();
    for (const [group, names] of [
      ['enter', enterNames],
      ['attention', attentionNames],
    ] as const) {
      for (const name of names) {
        await page.getByTestId(`effect-${name}`).click();
        await expect.poll(() => inlineLength(page, group), { message: name }).toBe(0);
      }
    }
  });

  test('every exit effect leaves and the stage comes back', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('effect-gallery').scrollIntoViewIfNeeded();
    const stage = page.getByTestId('effect-stage-exit');
    for (const name of exitNames) {
      await page.getByTestId(`effect-${name}`).click();
      await expect.poll(() => styleOf(stage, 'opacity'), { message: name }).toBe('0');
      await expect.poll(() => inlineLength(page, 'exit'), { message: name }).toBe(0);
      await expect.poll(() => styleOf(stage, 'opacity')).toBe('1');
    }
  });

  test('a sounding effect plays a voice', async ({ page }) => {
    await page.addInitScript(watchVoices);
    await page.goto('/');
    await page.getByTestId('effect-gallery').scrollIntoViewIfNeeded();
    await page.getByTestId('effect-pulse').click();
    await page.getByTestId('effect-popIn').click();
    await expect.poll(async () => (await voiceRecord(page)).most).toBeGreaterThan(0);
  });
}
