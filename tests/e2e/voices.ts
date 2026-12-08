import type { Locator, Page } from '@playwright/test';

export const styleOf = (locator: Locator, property: string) =>
  locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);

export const watchVoices = () => {
  const record = { down: 0, firstVoice: 0, most: 0 };
  Reflect.set(window, 'voiceRecord', record);
  addEventListener('pointerdown', (event) => (record.down = event.timeStamp), true);
  const sample = (now: number) => {
    const voices = Number(
      document.querySelector('[data-testid="gallery"]')?.getAttribute('data-active-voices') ?? 0,
    );
    record.most = Math.max(record.most, voices);
    if (record.down && !record.firstVoice && voices > 0) record.firstVoice = now;
    requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
};

export const voiceRecord = async (page: Page) => {
  const record: unknown = await page.evaluate(() => Reflect.get(window, 'voiceRecord'));
  if (typeof record !== 'object' || record === null) throw new Error('no voice record');
  return {
    down: Number(Reflect.get(record, 'down')),
    firstVoice: Number(Reflect.get(record, 'firstVoice')),
    most: Number(Reflect.get(record, 'most')),
  };
};
