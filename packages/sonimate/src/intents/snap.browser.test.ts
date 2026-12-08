import { afterEach, describe, expect, it, vi } from 'vitest';
import { recordSounds } from '../../test/record-sounds.ts';
import { snap } from './snap.ts';

const cues = (calls: { cue: string }[]) => calls.map((call) => call.cue);

function carousel(): HTMLDivElement {
  const element = document.createElement('div');
  Object.assign(element.style, {
    display: 'flex',
    width: '200px',
    overflowX: 'auto',
    scrollSnapType: 'x mandatory',
  });
  for (let index = 0; index < 3; index += 1) {
    const slide = document.createElement('div');
    Object.assign(slide.style, { flex: '0 0 200px', height: '100px', scrollSnapAlign: 'start' });
    element.append(slide);
  }
  document.body.append(element);
  return element;
}

const settled = (element: HTMLElement) =>
  new Promise<void>((resolve) => {
    let timer = setTimeout(resolve, 400);
    element.addEventListener('scroll', () => {
      clearTimeout(timer);
      timer = setTimeout(resolve, 400);
    });
  });

async function scrollTo(element: HTMLElement, left: number) {
  const done = settled(element);
  element.scrollTo({ left });
  await done;
}

function reduceMotion() {
  vi.spyOn(globalThis, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: query.includes('reduce'),
        media: query,
        addEventListener() {},
        removeEventListener() {},
      }) as unknown as MediaQueryList,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('snap', () => {
  it('plays one detent when it settles on a new child', async () => {
    const sounds = recordSounds();
    const element = carousel();
    snap(element);
    await scrollTo(element, 400);
    expect(cues(sounds.calls)).toEqual(['detent']);
    await scrollTo(element, 400);
    expect(cues(sounds.calls)).toEqual(['detent']);
  });

  it('still plays under reduced motion', async () => {
    reduceMotion();
    const sounds = recordSounds();
    const element = carousel();
    snap(element);
    await scrollTo(element, 200);
    expect(cues(sounds.calls)).toEqual(['detent']);
  });

  it('stops listening once disposed', async () => {
    const sounds = recordSounds();
    const element = carousel();
    snap(element).dispose();
    await scrollTo(element, 400);
    expect(sounds.calls).toEqual([]);
  });
});
