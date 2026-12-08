import { afterEach, describe, expect, it } from 'vitest';
import { enterElement, exitElement } from './presence.ts';

const quick = { transition: { type: 'tween', duration: 0.05 } } as const;

function card(): HTMLElement {
  const element = document.createElement('div');
  element.className = 'card';
  document.body.append(element);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
  document.head.querySelector('style[data-test]')?.remove();
});

describe('presence', () => {
  it('resolves an exit once its animation has finished', async () => {
    const element = card();
    await exitElement(element, { opacity: 0 }, quick);
    expect(getComputedStyle(element).opacity).toBe('0');
  });

  it('enters from the given values to the stylesheet values and hands them back', async () => {
    const style = document.createElement('style');
    style.dataset.test = '';
    style.textContent = '.card { opacity: 0.5; }';
    document.head.append(style);
    const element = card();
    element.style.opacity = '0';
    const entering = enterElement(element, { opacity: 0.1 }, quick);
    expect(Number(getComputedStyle(element).opacity)).toBeLessThan(0.3);
    await entering;
    expect(element.style.opacity).toBe('');
    expect(getComputedStyle(element).opacity).toBe('0.5');
  });
});

describe('enterElement hand-back', () => {
  const tween = { transition: { type: 'tween', duration: 0.3 } } as const;
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  it('hands scale and opacity back to the stylesheet', async () => {
    const element = card();
    await enterElement(element, { opacity: 0, scale: 0.96 }, quick);
    expect([element.style.opacity, element.style.scale]).toEqual(['', '']);
  });

  it('enters from a two-value translate', async () => {
    const element = card();
    await enterElement(element, { translate: '0px 8px' }, quick);
    expect(element.style.translate).toBe('');
  });

  it('rises from where a running exit left it', async () => {
    const element = card();
    element.textContent = 'x';
    void exitElement(element, { opacity: 0 }, tween);
    await wait(150);
    const from = Number(getComputedStyle(element).opacity);
    const entering = enterElement(element, { opacity: from }, tween);
    await wait(150);
    expect(Number(getComputedStyle(element).opacity)).toBeGreaterThan(from + 0.1);
    await entering;
    expect(getComputedStyle(element).opacity).toBe('1');
  });
});
