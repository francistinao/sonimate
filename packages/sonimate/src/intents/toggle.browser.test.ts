import { afterEach, describe, expect, it } from 'vitest';
import { quick, recordSounds } from '../../test/record-sounds.ts';
import { toggle } from './toggle.ts';

function switchElement(checked = false): { track: HTMLElement; thumb: HTMLElement } {
  const track = document.createElement('button');
  track.setAttribute('role', 'switch');
  track.setAttribute('aria-checked', String(checked));
  track.style.cssText =
    'position:relative;display:inline-block;width:44px;height:24px;padding:0;border:0';
  const thumb = document.createElement('span');
  thumb.dataset.part = 'thumb';
  thumb.style.cssText = 'position:absolute;left:2px;top:2px;width:20px;height:20px';
  track.append(thumb);
  document.body.append(track);
  return { track, thumb };
}

const cues = (calls: { cue: string }[]) => calls.map((call) => call.cue);

afterEach(() => {
  document.body.replaceChildren();
});

describe('toggle', () => {
  it('slides the thumb across and plays toggleOn when checked', async () => {
    const sounds = recordSounds();
    const { track, thumb } = switchElement();
    toggle(track, { transition: quick });
    track.setAttribute('aria-checked', 'true');
    await sounds.settle(80);
    expect(getComputedStyle(thumb).translate).toBe('20px');
    expect(cues(sounds.calls)).toEqual(['toggleOn']);
  });

  it('slides back and plays toggleOff when unchecked', async () => {
    const sounds = recordSounds();
    const { track, thumb } = switchElement(true);
    toggle(track, { transition: quick });
    track.setAttribute('aria-checked', 'false');
    await sounds.settle(80);
    expect(getComputedStyle(thumb).translate).toMatch(/^(0px|none)$/);
    expect(cues(sounds.calls)).toEqual(['toggleOff']);
  });

  it('places the thumb for the initial state without sound', async () => {
    const sounds = recordSounds();
    const { track, thumb } = switchElement(true);
    toggle(track, { transition: quick });
    await sounds.settle(40);
    expect(getComputedStyle(thumb).translate).toBe('20px');
    expect(sounds.calls).toEqual([]);
  });

  it('ignores an attribute write that keeps the same state', async () => {
    const sounds = recordSounds();
    const { track } = switchElement(true);
    toggle(track, { transition: quick });
    track.setAttribute('aria-checked', 'true');
    await sounds.settle(40);
    expect(sounds.calls).toEqual([]);
  });

  it('follows a checkbox through its change event', async () => {
    const sounds = recordSounds();
    const input = document.createElement('input');
    input.type = 'checkbox';
    document.body.append(input);
    toggle(input, { transition: quick });
    input.click();
    await sounds.settle(40);
    expect(cues(sounds.calls)).toEqual(['toggleOn']);
  });

  it('measures travel for a track that is not positioned', async () => {
    const sounds = recordSounds();
    const spacer = document.createElement('div');
    spacer.style.cssText = 'position:relative;padding-left:30px';
    const { track, thumb } = switchElement();
    track.style.cssText =
      'display:block;width:52px;height:32px;padding:2px;border:0;box-sizing:border-box';
    thumb.style.cssText = 'display:block;width:28px;height:28px';
    spacer.append(track);
    document.body.append(spacer);
    toggle(track, { transition: quick });
    track.setAttribute('aria-checked', 'true');
    await sounds.settle(80);
    expect(getComputedStyle(thumb).translate).toBe('20px');
  });

  it('places the thumb once a hidden switch is shown', async () => {
    const sounds = recordSounds();
    const holder = document.createElement('div');
    holder.style.display = 'none';
    const { track, thumb } = switchElement(true);
    holder.append(track);
    document.body.append(holder);
    toggle(track, { transition: quick });
    holder.style.display = 'block';
    await sounds.settle(100);
    expect(getComputedStyle(thumb).translate).toBe('20px');
  });

  it('stops watching on dispose', async () => {
    const sounds = recordSounds();
    const { track } = switchElement();
    toggle(track, { transition: quick }).dispose();
    track.setAttribute('aria-checked', 'true');
    await sounds.settle(40);
    expect(sounds.calls).toEqual([]);
  });
});
