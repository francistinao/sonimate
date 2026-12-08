import { afterEach, describe, expect, it } from 'vitest';
import { flip } from './flip.ts';

afterEach(() => {
  document.body.replaceChildren();
});

describe('flip', () => {
  it('starts where the element was and glides to where it is now', async () => {
    const element = document.createElement('div');
    element.style.cssText = 'width:50px;height:50px;margin-left:0px';
    document.body.append(element);
    const [controls] = flip(
      element,
      () => {
        element.style.marginLeft = '100px';
      },
      { transition: { type: 'tween', duration: 0.2 } },
    );
    const box = element.getBoundingClientRect();
    expect(box.left).toBeLessThan(60);
    await controls?.finished;
    expect(element.getBoundingClientRect().left).toBeCloseTo(
      document.body.getBoundingClientRect().left + 100,
      0,
    );
    expect(element.style.translate).toBe('');
    expect(element.style.scale).toBe('');
  });

  it('scales from the old size', () => {
    const element = document.createElement('div');
    element.style.cssText = 'width:50px;height:50px';
    document.body.append(element);
    flip(
      element,
      () => {
        element.style.width = '100px';
      },
      { transition: { type: 'tween', duration: 0.2 } },
    );
    expect(element.getBoundingClientRect().width).toBeLessThan(60);
  });

  it('does nothing for elements that did not move', () => {
    const element = document.createElement('div');
    document.body.append(element);
    expect(flip(element, () => {})).toEqual([]);
  });
});
