import { expect, test } from '@playwright/test';
import { effectScenarios } from './effects.ts';
import { gestureScenarios } from './gestures.ts';
import { iconScenarios } from './icons.ts';
import { listAndPageScenarios, pageStyleScenarios } from './lists-and-pages.ts';
import { styleOf, voiceRecord, watchVoices } from './voices.ts';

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

test('press button dips on pointer down and springs back on release', async ({ page }) => {
  await page.addInitScript(() => {
    const timeline = { down: 0, dipped: 0, up: 0, restored: 0 };
    Reflect.set(window, 'pressTimeline', timeline);
    addEventListener('pointerdown', (event) => (timeline.down = event.timeStamp), true);
    addEventListener('pointerup', (event) => (timeline.up = event.timeStamp), true);
    const sample = (now: number) => {
      const button = document.querySelector('[data-testid="press-button"]');
      if (button && timeline.down) {
        const raw = getComputedStyle(button).scale;
        const scale = raw === 'none' ? 1 : Number(raw);
        if (!timeline.dipped && scale < 1) timeline.dipped = now;
        if (timeline.up && !timeline.restored && now > timeline.up && Math.abs(scale - 1) < 0.001) {
          timeline.restored = now;
        }
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.goto('/');
  await page.getByTestId('press-button').click();
  await page.waitForTimeout(600);
  await page.evaluate(() =>
    Object.assign(Reflect.get(window, 'pressTimeline'), { down: 0, dipped: 0, up: 0, restored: 0 }),
  );
  const box = await page.getByTestId('press-button').boundingBox();
  if (!box) throw new Error('press button has no box');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(150);
  await page.mouse.up();
  const timeline = () => page.evaluate(() => Reflect.get(window, 'pressTimeline'));
  await expect.poll(async () => (await timeline()).restored).toBeGreaterThan(0);
  const { down, dipped, up, restored } = await timeline();
  expect(dipped).toBeGreaterThan(down);
  expect(dipped - down).toBeLessThan(100);
  expect(restored - up).toBeLessThan(700);
});

test('toggle thumb slides when switched on', async ({ page }) => {
  await page.goto('/');
  const thumb = page.getByTestId('toggle-thumb');
  const before = await styleOf(thumb, 'translate');
  await page.getByTestId('toggle-switch').click();
  await expect.poll(() => styleOf(thumb, 'translate')).not.toBe(before);
  await expect.poll(() => styleOf(thumb, 'translate')).toBe('20px');
});

test('sheet fades in and closes after its exit animation', async ({ page }) => {
  await page.goto('/');
  const sheet = page.getByTestId('sheet');
  await page.getByTestId('sheet-trigger').click();
  await expect.poll(() => styleOf(sheet, 'opacity')).toBe('1');
  await page.getByTestId('sheet-close').click();
  await expect(sheet).toHaveAttribute('open', '');
  await expect(sheet).not.toHaveAttribute('open');
});

test('list cards fade in one after another', async ({ page }) => {
  await page.addInitScript(() => {
    const firstVisible: number[] = [];
    Reflect.set(window, 'firstVisible', firstVisible);
    const sample = () => {
      document.querySelectorAll('[data-testid="card-list"] .card').forEach((card, index) => {
        if (firstVisible[index] === undefined && Number(getComputedStyle(card).opacity) > 0) {
          firstVisible[index] = performance.now();
        }
      });
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
  await page.goto('/');
  await page.getByTestId('card-list').scrollIntoViewIfNeeded();
  const cards = page.getByTestId('card-list').locator('li');
  for (let index = 0; index < 5; index++) {
    await expect.poll(() => styleOf(cards.nth(index), 'opacity')).toBe('1');
  }
  const times: unknown = await page.evaluate(() => Reflect.get(window, 'firstVisible'));
  if (!Array.isArray(times)) throw new Error('no samples recorded');
  expect(times).toHaveLength(5);
  for (let index = 1; index < times.length; index++) {
    expect(times[index]).toBeGreaterThan(times[index - 1]);
  }
});

test('toast hides itself after three seconds', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('toast-trigger').click();
  const toast = page.getByTestId('toast');
  await expect(toast).toBeVisible();
  await page.waitForTimeout(2500);
  await expect(toast).toBeVisible();
  await expect(toast).toBeHidden({ timeout: 2500 });
});

test('press button sounds within 100 ms when sound is on', async ({ page }) => {
  await page.addInitScript(watchVoices);
  await page.goto('/');
  await page.getByTestId('press-button').click();
  await expect.poll(async () => (await voiceRecord(page)).firstVoice).toBeGreaterThan(0);
  const { down, firstVoice } = await voiceRecord(page);
  expect(firstVoice - down).toBeLessThan(100);
});

test('press button stays silent when sound is off', async ({ page }) => {
  await page.addInitScript(watchVoices);
  await page.goto('/');
  await page.getByTestId('sound-switch').click();
  await expect(page.getByTestId('sound-switch')).toHaveAttribute('aria-checked', 'false');
  await expect(page.getByTestId('gallery')).toHaveAttribute('data-active-voices', '0');
  await page.evaluate(() => Reflect.set(Reflect.get(window, 'voiceRecord'), 'most', 0));
  await page.getByTestId('press-button').click();
  await page.waitForTimeout(400);
  expect((await voiceRecord(page)).most).toBe(0);
});

test('press button stays silent on a hover without a press', async ({ page }) => {
  await page.addInitScript(watchVoices);
  await page.goto('/');
  await expect(page.getByTestId('gallery')).toHaveAttribute('data-active-voices', '0');
  await page.evaluate(() => Reflect.set(Reflect.get(window, 'voiceRecord'), 'most', 0));
  await page.getByTestId('press-button').hover();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(300);
  expect((await voiceRecord(page)).most).toBe(0);
});

test('form shakes an invalid email and confirms a valid one', async ({ page }) => {
  await page.goto('/');
  const field = page.getByTestId('email');
  await field.fill('nope');
  await page.getByTestId('email-submit').click();
  await expect(field).toHaveAttribute('aria-invalid', 'true');
  await expect.poll(() => styleOf(field, 'translate')).not.toBe('none');
  await expect.poll(() => styleOf(field, 'translate')).toBe('none');
  await field.fill('ada@example.com');
  await page.getByTestId('email-submit').click();
  await expect(page.getByTestId('email-saved')).toBeVisible();
  await expect(field).toHaveAttribute('aria-invalid', 'false');
});

test('slider knob drags and snaps to the nearest stop', async ({ page }) => {
  await page.addInitScript(watchVoices);
  await page.goto('/');
  const knob = page.getByTestId('slider-knob');
  await knob.scrollIntoViewIfNeeded();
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
pageStyleScenarios();
iconScenarios();

effectScenarios();

test('the config panel lists every easing curve', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('transition').selectOption('tween');
  const ease = page.locator('select').filter({ has: page.locator('option[value="easeOutBack"]') });
  await expect(ease.locator('option')).toHaveCount(34);
});

gestureScenarios();
