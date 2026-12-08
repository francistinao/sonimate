import { expect, test } from '@playwright/test';

test('plays a chosen variant of a cue', async ({ page }) => {
  await page.goto('/');
  const root = page.getByTestId('sound-lab');
  await expect(root).toHaveAttribute('data-active-voices', '0');
  await page.getByTestId('cue-tap-play-2').click();
  await page.waitForFunction(
    () =>
      Number(
        document.querySelector('[data-testid="sound-lab"]')?.getAttribute('data-active-voices'),
      ) > 0,
  );
});

test('A/B switches a slider between working and saved values', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.removeItem('sonimate.sound-lab.saved'));
  await page.reload();
  const slider = page.getByTestId('material-wood-level');
  const saved = await slider.inputValue();
  await slider.fill('0.3');
  await expect(slider).toHaveValue('0.3');
  await page.getByTestId('ab-toggle').click();
  await expect(slider).toHaveValue(saved);
  await page.getByTestId('ab-toggle').click();
  await expect(slider).toHaveValue('0.3');
});

test('locks the controls while showing the saved state', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('ab-toggle').click();
  await expect(page.getByTestId('material-wood-level')).toBeDisabled();
  await page.getByTestId('ab-toggle').click();
  await expect(page.getByTestId('material-wood-level')).toBeEnabled();
});

test('shows sweep rows for swoosh and plays it with travel', async ({ page }) => {
  await page.goto('/');
  for (const field of ['from', 'to', 'q', 'duration', 'peak']) {
    await expect(page.getByTestId(`cue-swoosh-0-${field}`)).toBeVisible();
  }
  await page.getByTestId('travel').selectOption('right');
  await page.getByTestId('cue-swoosh-play-1').click();
  await page.waitForFunction(
    () =>
      Number(
        document.querySelector('[data-testid="sound-lab"]')?.getAttribute('data-active-voices'),
      ) > 0,
  );
});

test('loads a palette saved before the new cues existed', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    const raw = { materials: {}, palette: { name: 'soft', cues: {}, follow: {} } };
    localStorage.setItem('sonimate.sound-lab.saved', JSON.stringify(raw));
  });
  await page.reload();
  await expect(page.getByTestId('cue-swoosh-play-1')).toBeVisible();
  await expect(page.getByTestId('material-wood-level')).toBeVisible();
  await page.evaluate(() => localStorage.removeItem('sonimate.sound-lab.saved'));
});

test('switches palettes and compares a cue in the other one', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('cue-tap-compare')).toHaveText('Play in crisp');
  await page.getByTestId('palette').selectOption('crisp');
  await expect(page.getByTestId('cue-tap-compare')).toHaveText('Play in soft');
  await page.getByRole('button', { name: 'Copy as code' }).click();
  await expect(page.locator('textarea.source')).toContainText('export const crisp: Palette');
});
