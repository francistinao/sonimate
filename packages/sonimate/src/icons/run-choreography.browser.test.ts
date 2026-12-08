import { afterEach, describe, expect, it, vi } from 'vitest';
import { recordSounds } from '../../test/record-sounds.ts';
import type { Choreography } from './choreography.ts';
import { runChoreography } from './run-choreography.ts';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const svgNamespace = 'http://www.w3.org/2000/svg';

function icon(parts: readonly string[]): SVGSVGElement {
  const svg = document.createElementNS(svgNamespace, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  for (const part of parts) {
    const group = document.createElementNS(svgNamespace, 'g');
    group.dataset.part = part;
    group.append(document.createElementNS(svgNamespace, 'path'));
    svg.append(group);
  }
  document.body.append(svg);
  return svg;
}

const part = (svg: SVGSVGElement, name: string) => {
  const found = svg.querySelector(`[data-part="${name}"]`);
  if (!(found instanceof SVGElement)) throw new Error(`no part ${name}`);
  return found;
};

const fade: Choreography = {
  name: 'test-fade',
  duration: 0.2,
  parts: {
    body: { keyframes: { opacity: [1, 0.2, 1] }, transition: { type: 'tween', duration: 0.2 } },
    clapper: {
      keyframes: { rotate: ['0deg', '20deg', '0deg'] },
      transition: { type: 'tween', duration: 0.2 },
      delay: 0.05,
      origin: '50% 0%',
    },
  },
  strikes: [
    { material: 'bell', atSeconds: 0 },
    { material: 'bell', atSeconds: 0.12, gain: 0.5 },
  ],
};

afterEach(() => {
  document.body.replaceChildren();
});

describe('runChoreography', () => {
  it('animates every part it names and hands the styles back at rest', async () => {
    recordSounds();
    const svg = icon(['body', 'clapper']);
    const running = runChoreography(svg, fade);
    await wait(90);
    expect(Number(getComputedStyle(part(svg, 'body')).opacity)).toBeLessThan(0.9);
    expect(getComputedStyle(part(svg, 'clapper')).rotate).not.toBe('none');
    expect(part(svg, 'clapper').style.transformOrigin).toMatch(/^50% 0%/);
    await running;
    expect(part(svg, 'body').style.opacity).toBe('');
    expect(part(svg, 'clapper').style.rotate).toBe('');
  });

  it('requests its strikes as one cue placed on the icon', async () => {
    const sounds = recordSounds();
    const svg = icon(['body', 'clapper']);
    await runChoreography(svg, fade);
    expect(sounds.calls).toHaveLength(1);
    expect(sounds.calls[0]?.cue).toBe('test-fade');
    expect(sounds.calls[0]?.strikes).toEqual(fade.strikes);
    expect(sounds.calls[0]?.element).toBe(svg);
  });

  it('ignores parts the icon does not have', async () => {
    recordSounds();
    const svg = icon(['body']);
    await expect(runChoreography(svg, fade)).resolves.toBeUndefined();
  });

  it('plays only the sound when motion is off', async () => {
    const sounds = recordSounds();
    const svg = icon(['body', 'clapper']);
    const running = runChoreography(svg, fade, { motion: false });
    await wait(60);
    expect(part(svg, 'body').style.opacity).toBe('');
    await running;
    expect(sounds.heard()).toEqual(['test-fade']);
  });

  it('stays silent with sound off', async () => {
    const sounds = recordSounds();
    await runChoreography(icon(['body']), fade, { sound: false });
    expect(sounds.calls).toHaveLength(0);
  });

  it('stops its motion and sound when aborted', async () => {
    const sounds = recordSounds();
    const svg = icon(['body', 'clapper']);
    const controller = new AbortController();
    const running = runChoreography(svg, fade, { signal: controller.signal });
    await wait(40);
    controller.abort();
    await running;
    const opacity = getComputedStyle(part(svg, 'body')).opacity;
    await wait(100);
    expect(getComputedStyle(part(svg, 'body')).opacity).toBe(opacity);
    expect(sounds.calls[0]?.aborted).toBe(true);
  });
});

describe('runChoreography without CSS.escape', () => {
  it('finds its parts where the CSS global is missing', async () => {
    recordSounds();
    const svg = icon(['body']);
    vi.stubGlobal('CSS', undefined);
    try {
      const running = runChoreography(svg, fade);
      await wait(90);
      expect(Number(getComputedStyle(part(svg, 'body')).opacity)).toBeLessThan(0.9);
      await running;
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
