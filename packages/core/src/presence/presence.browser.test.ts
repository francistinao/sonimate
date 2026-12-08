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
