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

export function pageStyleScenarios(): void {
  test('route switch runs the chosen page style', async ({ page }) => {
    await page.addInitScript(() => {
      const original = Element.prototype.animate;
      const seen: string[] = [];
      Reflect.set(window, '__pagePseudos', seen);
      Element.prototype.animate = function (frames, options) {
        if (typeof options === 'object' && options.pseudoElement) seen.push(options.pseudoElement);
        return original.call(this, frames, options);
      };
    });
    await page.goto('/');
    await page.getByTestId('route-style').selectOption('push');
    await page.getByTestId('route-next').click();
    await expect(page.getByTestId('route-page')).toContainText('Activity');
    await expect
      .poll(() => page.evaluate(() => Reflect.get(window, '__pagePseudos') as string[]))
      .toContain('::view-transition-new(root)');
  });

  test('card stack swipes the top card away and the next card moves up', async ({ page }) => {
    await page.goto('/');
    const cards = page.getByTestId('stack-card');
    await expect(cards).toHaveCount(4);
    const top = cards.first();
    await top.scrollIntoViewIfNeeded();
    const box = await top.boundingBox();
    if (!box) throw new Error('no top card');
    const y = box.y + 30;
    await page.mouse.move(box.x + box.width / 2, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 180, y, { steps: 12 });
    await page.waitForTimeout(150);
    await page.mouse.up();
    await expect(cards).toHaveCount(3);
    await expect(cards.first()).toHaveText('Basalt');
    await expect.poll(async () => (await cards.first().boundingBox())?.y).toBeCloseTo(box.y, 0);
  });

  test('morph toggles the board between grid and list', async ({ page }) => {
    await page.goto('/');
    const board = page.getByTestId('morph-board');
    await expect(board).toHaveAttribute('data-layout', 'grid');
    await page.getByTestId('morph-toggle').click();
    await expect(board).toHaveAttribute('data-layout', 'list');
  });
}
