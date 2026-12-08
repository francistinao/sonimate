import { afterEach, describe, expect, it } from 'vitest';
import { recordSounds } from '../../test/record-sounds.ts';
import { init } from './init.ts';

const cues = (calls: { cue: string }[]) => calls.map((call) => call.cue);
const down = (element: Element) => element.dispatchEvent(new PointerEvent('pointerdown'));

function node(html: string): HTMLElement {
  const holder = document.createElement('div');
  holder.innerHTML = html;
  const element = holder.firstElementChild;
  if (!(element instanceof HTMLElement)) throw new Error('bad fixture');
  return element;
}

let stop = () => {};
afterEach(() => {
  stop();
  document.body.replaceChildren();
});

describe('init', () => {
  it('binds intents already on the page', async () => {
    const sounds = recordSounds();
    const button = node('<button data-sonimate="press">Save</button>');
    document.body.append(button);
    stop = init({ audio: false });
    down(button);
    await sounds.settle(20);
    expect(cues(sounds.calls)).toEqual(['press']);
  });

  it('binds nodes added later, once, even when they move', async () => {
    const sounds = recordSounds();
    stop = init({ audio: false });
    const wrapper = node('<section><button data-sonimate="press">Save</button></section>');
    document.body.append(wrapper);
    await sounds.settle(0);
    const button = wrapper.querySelector('button');
    if (!button) throw new Error('missing button');
    document.body.append(button);
    await sounds.settle(0);
    down(button);
    await sounds.settle(20);
    expect(cues(sounds.calls)).toEqual(['press']);
  });

  it('disposes removed nodes', async () => {
    const sounds = recordSounds();
    const button = node('<button data-sonimate="press">Save</button>');
    document.body.append(button);
    stop = init({ audio: false });
    button.remove();
    await sounds.settle(0);
    down(button);
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
  });

  it('rebinds when the intent name changes and ignores unknown names', async () => {
    const sounds = recordSounds();
    const button = node('<button data-sonimate="wobble">Save</button>');
    document.body.append(button);
    stop = init({ audio: false });
    button.dataset.sonimate = 'press';
    await sounds.settle(0);
    down(button);
    await sounds.settle(20);
    expect(cues(sounds.calls)).toEqual(['press']);
  });

  it('plays a one-shot intent on click', async () => {
    const sounds = recordSounds();
    const button = node('<button data-sonimate="success" data-sonimate-on="click">Done</button>');
    document.body.append(button);
    stop = init({ audio: false });
    button.click();
    await sounds.settle(20);
    expect(cues(sounds.calls)).toEqual(['success']);
  });

  it('binds several space separated intents and drops removed ones', async () => {
    const sounds = recordSounds();
    const button = node(
      '<button data-sonimate="press success" data-sonimate-on="click">Done</button>',
    );
    document.body.append(button);
    stop = init({ audio: false });
    down(button);
    button.dispatchEvent(new PointerEvent('pointerup'));
    button.click();
    await sounds.settle(20);
    expect(cues(sounds.calls)).toEqual(['press', 'release', 'success']);
    sounds.calls.length = 0;
    button.dataset.sonimate = 'press';
    await sounds.settle(0);
    button.click();
    await sounds.settle(20);
    expect(cues(sounds.calls)).toEqual([]);
  });

  it('reads options from data attributes', async () => {
    const sounds = recordSounds();
    const button = node('<button data-sonimate="press" data-sonimate-sound="false">Save</button>');
    document.body.append(button);
    stop = init({ audio: false });
    down(button);
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
  });

  it('unbinds everything when stopped', async () => {
    const sounds = recordSounds();
    const button = node('<button data-sonimate="press">Save</button>');
    document.body.append(button);
    init({ audio: false })();
    down(button);
    await sounds.settle(20);
    expect(sounds.calls).toEqual([]);
  });

  it('runs named effects from data attributes and ignores unknown names', async () => {
    const sounds = recordSounds();
    const known = node(
      '<div data-sonimate="effect" data-sonimate-effect="nudge" data-sonimate-trigger="hover"></div>',
    );
    const unknown = node('<div data-sonimate="effect" data-sonimate-effect="explode"></div>');
    document.body.append(known, unknown);
    stop = init({ audio: false });
    known.dispatchEvent(new PointerEvent('pointerenter'));
    unknown.click();
    await sounds.settle(30);
    expect(cues(sounds.calls)).toEqual(['tap']);
  });
});
