import { configureAudio } from 'sonimate';
import { open, press, toggle } from 'sonimate/intents';
import { afterEach, describe, expect, it } from 'vitest';
import { openReplay, pressReplay, toggleReplay } from './replays.ts';

afterEach(() => {
  document.body.replaceChildren();
});

function add<K extends keyof HTMLElementTagNameMap>(tag: K, html = ''): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  element.innerHTML = html;
  document.body.append(element);
  return element;
}

function ends(element: Element, property: string): [unknown, unknown] {
  const effect = element.getAnimations()[0]?.effect;
  const frames = effect instanceof KeyframeEffect ? effect.getKeyframes() : [];
  return [frames[0]?.[property], frames.at(-1)?.[property]];
}

function switchElement(checked: boolean): HTMLButtonElement {
  const element = add('button', '<span data-part="thumb"></span>');
  element.setAttribute('role', 'switch');
  element.setAttribute('aria-checked', String(checked));
  element.style.cssText =
    'position:relative;display:block;width:51px;height:31px;padding:0;border:0';
  const thumb = element.querySelector<HTMLElement>('[data-part="thumb"]');
  if (thumb) thumb.style.cssText = 'position:absolute;top:2px;left:2px;width:27px;height:27px';
  return element;
}

const settle = (element: Element) =>
  Promise.all(element.getAnimations().map((animation) => animation.finished));

describe('replays', () => {
  it("press replay uses the intent's keyframes", () => {
    const real = add('button', 'Save');
    press(real, { sound: false });
    real.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    const replayed = add('button', 'Save');
    void pressReplay(replayed, 'snappy', false, 0.97);
    expect(ends(replayed, 'scale')).toEqual(ends(real, 'scale'));
  });

  it("toggle replay slides the thumb between the intent's two positions", async () => {
    const real = switchElement(false);
    const realThumb = real.querySelector('[data-part="thumb"]');
    if (!realThumb) throw new Error('missing thumb');
    toggle(real, { sound: false });
    real.setAttribute('aria-checked', 'true');
    await new Promise((resolve) => setTimeout(resolve, 0));
    const intent = ends(realThumb, 'translate');
    const replayed = switchElement(true);
    const thumb = replayed.querySelector('[data-part="thumb"]');
    if (!thumb) throw new Error('missing thumb');
    void toggleReplay(replayed, 'snappy', false);
    expect(ends(thumb, 'translate')).toEqual(intent);
  });

  it("open replay uses the intent's enter keyframes", async () => {
    const dialog = add('dialog', 'Share');
    const sheet = open(dialog, { sound: false });
    void sheet.show();
    const panel = add('div');
    void openReplay(panel, 'smooth', false);
    expect(ends(panel, 'scale')).toEqual(ends(dialog, 'scale'));
    expect(ends(panel, 'opacity')).toEqual(ends(dialog, 'opacity'));
  });

  it('replays leave the element at rest', async () => {
    const button = add('button', 'Save');
    void pressReplay(button, 'snappy', false, 0.97);
    await pressReplay(button, 'snappy', false, 0.97);
    await settle(button);
    expect(button.style.scale).toMatch(/^(1)?$/);
  });

  it('replays are silent unless asked', async () => {
    const cues: string[] = [];
    const engine = configureAudio();
    const play = engine.play;
    engine.play = async (cue) => {
      cues.push(cue);
      return null;
    };
    const button = add('button', 'Save');
    await pressReplay(button, 'snappy', false, 0.97);
    expect(cues).toEqual([]);
    await pressReplay(button, 'snappy', true, 0.97);
    engine.play = play;
    expect(cues).toEqual(['press', 'release']);
  });
});
