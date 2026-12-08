import { afterEach, describe, expect, it } from 'vitest';
import { recordSounds } from '../../test/record-sounds.ts';
import { enter } from './enter.ts';

function list(count: number): HTMLElement {
  const element = document.createElement('ul');
  for (let index = 0; index < count; index++) {
    const item = document.createElement('li');
    item.textContent = `Item ${index}`;
    element.append(item);
  }
  document.body.append(element);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('enter', () => {
  it('hides the items until the list comes into view, then brings them in', async () => {
    const sounds = recordSounds();
    const element = list(3);
    enter(element, { stagger: 0.01, transition: { type: 'tween', duration: 0.05 } });
    const first = element.children[0];
    if (!(first instanceof HTMLElement)) throw new Error('no item');
    expect(first.style.opacity).toBe('0');
    await sounds.settle(400);
    for (const item of element.children) expect(getComputedStyle(item).opacity).toBe('1');
    expect(first.style.opacity).toBe('');
  });

  it('thins the ticks to at most four, 60 ms apart', async () => {
    const sounds = recordSounds();
    const element = list(12);
    enter(element, { stagger: 0.03, transition: { type: 'tween', duration: 0.05 } });
    await sounds.settle(150);
    const ticks = sounds.calls.filter((call) => call.cue === 'tick');
    expect(ticks.length).toBe(4);
    const times = ticks.map((call) => call.atMs ?? 0);
    for (let index = 1; index < times.length; index++) {
      expect((times[index] ?? 0) - (times[index - 1] ?? 0)).toBeGreaterThanOrEqual(59);
    }
  });

  it('stays silent with sound off', async () => {
    const sounds = recordSounds();
    enter(list(3), { sound: false, transition: { type: 'tween', duration: 0.05 } });
    await sounds.settle(150);
    expect(sounds.calls).toEqual([]);
  });
});
