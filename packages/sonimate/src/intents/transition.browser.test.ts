import { afterEach, describe, expect, it } from 'vitest';
import { recordSounds } from '../../test/record-sounds.ts';
import { viewTransition } from '../view-transition.ts';
import { transition } from './transition.ts';

afterEach(() => {
  document.body.replaceChildren();
});

describe('viewTransition', () => {
  it('runs the update and plays open', async () => {
    const sounds = recordSounds();
    const page = document.createElement('main');
    page.textContent = 'Home';
    document.body.append(page);
    await viewTransition(() => {
      page.textContent = 'Settings';
    });
    expect(page.textContent).toBe('Settings');
    expect(sounds.calls.map((call) => call.cue)).toEqual(['open']);
  });

  it('can stay silent', async () => {
    const sounds = recordSounds();
    await viewTransition(() => {}, { sound: false });
    expect(sounds.calls).toEqual([]);
  });
});

describe('transition intent', () => {
  it('plays a page change through its controls', async () => {
    const sounds = recordSounds();
    const link = document.createElement('a');
    document.body.append(link);
    let updated = false;
    await transition(link).play(() => {
      updated = true;
    });
    expect(updated).toBe(true);
    expect(sounds.calls.map((call) => call.cue)).toEqual(['open']);
  });
});
