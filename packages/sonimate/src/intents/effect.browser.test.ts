import { afterEach, describe, expect, it } from 'vitest';
import { recordSounds } from '../../test/record-sounds.ts';
import { nudge, pulse } from '../effects/attention-effects.ts';
import { popIn } from '../effects/enter-effects.ts';
import { attachIntent } from './attach-intent.ts';
import { effectIntent } from './effect.ts';

function tile(): HTMLDivElement {
  const element = document.createElement('div');
  element.style.height = '40px';
  document.body.append(element);
  return element;
}

const heard = (sounds: ReturnType<typeof recordSounds>) => sounds.heard();

afterEach(() => {
  document.body.replaceChildren();
});

describe('effect intent', () => {
  it('runs an enter effect once on attach by default', async () => {
    const sounds = recordSounds();
    effectIntent(tile(), { effect: popIn });
    await sounds.settle(20);
    expect(heard(sounds)).toEqual(['pop']);
  });

  it('runs an attention effect on click by default', async () => {
    const sounds = recordSounds();
    const element = tile();
    effectIntent(element, { effect: nudge });
    await sounds.settle(20);
    expect(heard(sounds)).toEqual([]);
    element.click();
    await sounds.settle(20);
    expect(heard(sounds)).toEqual(['tap']);
  });

  it('runs on hover', async () => {
    const sounds = recordSounds();
    const element = tile();
    effectIntent(element, { effect: nudge, trigger: 'hover' });
    element.dispatchEvent(new PointerEvent('pointerenter'));
    await sounds.settle(20);
    expect(heard(sounds)).toEqual(['tap']);
  });

  it('runs when it scrolls into view', async () => {
    const sounds = recordSounds();
    const spacer = document.createElement('div');
    spacer.style.height = '3000px';
    document.body.append(spacer);
    const element = tile();
    effectIntent(element, { effect: nudge, trigger: 'in-view' });
    await sounds.settle(60);
    expect(heard(sounds)).toEqual([]);
    element.scrollIntoView();
    await sounds.settle(200);
    expect(heard(sounds)).toEqual(['tap']);
  });

  it('waits for play when manual', async () => {
    const sounds = recordSounds();
    const element = tile();
    const controls = effectIntent(element, { effect: pulse, trigger: 'manual' });
    element.click();
    await sounds.settle(20);
    expect(element.style.scale).toBe('');
    await controls.play();
    expect(sounds.calls.map((call) => call.cue)).toEqual(['tick']);
  });

  it('removes listeners and stops a running effect on dispose', async () => {
    recordSounds();
    const element = tile();
    const controls = effectIntent(element, { effect: pulse });
    element.click();
    await new Promise((resolve) => setTimeout(resolve, 60));
    controls.dispose();
    expect(element.style.scale).toBe('');
    element.click();
    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(element.style.scale).toBe('');
  });

  it('is inert without an effect and registered as an intent', async () => {
    const sounds = recordSounds();
    const element = tile();
    const controls = attachIntent('effect', element, {});
    element.click();
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
    controls.dispose();
  });
});
