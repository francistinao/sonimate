import { predictDuration } from 'sonimate';
import { fallAway } from 'sonimate/effects';
import { flushSync, mount, unmount } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import { recordSounds } from '../../sonimate/test/record-sounds.ts';
import ExitOnlyFixture from '../test/exit-only-fixture.svelte';
import PresenceFixture from '../test/presence-fixture.svelte';
import { exit } from './transitions.ts';

const sounds = recordSounds();
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const apps: ReturnType<typeof mount>[] = [];

afterEach(async () => {
  for (const app of apps.splice(0)) await unmount(app);
  sounds.calls.length = 0;
  document.body.replaceChildren();
});

function render(props: Record<string, unknown>, fixture = PresenceFixture) {
  const target = document.createElement('div');
  document.body.append(target);
  const app = mount(fixture as typeof PresenceFixture, { target, props: props as never });
  apps.push(app);
  flushSync();
  const show = (value: boolean) => {
    app.setShown(value);
    flushSync();
  };
  return { show, card: () => target.querySelector<HTMLElement>('.card') };
}

const opacityOf = (element: Element) => Number(getComputedStyle(element).opacity);

describe('svelte transitions', () => {
  it('keeps the node until the exit settles', async () => {
    const view = render({ exitParams: { values: { opacity: 0 }, transition: 'snappy' } });
    view.show(false);
    await wait(50);
    expect(view.card()).not.toBeNull();
    await wait(100);
    const leaving = view.card();
    expect(leaving && opacityOf(leaving)).toBeLessThan(1);
    await wait(predictDuration('snappy') * 1000 + 150);
    expect(view.card()).toBeNull();
  });

  it('returns the predicted duration', () => {
    const div = document.createElement('div');
    document.body.append(div);
    const config = exit(div, { values: { opacity: 0 }, transition: 'smooth' })();
    expect(config.duration).toBeCloseTo(predictDuration('smooth') * 1000, 0);
  });

  it('runs an effect record with its sound', async () => {
    const view = render({ exitParams: fallAway });
    view.show(false);
    await sounds.settle(40);
    expect(sounds.heard()).toEqual(fallAway.sound.map((sound) => sound.cue));
  });

  it('enters from the given values', async () => {
    const view = render({
      initiallyShown: false,
      enterParams: { values: { opacity: 0 } },
      exitParams: { values: { opacity: 0 } },
    });
    view.show(true);
    await wait(40);
    const entering = view.card();
    if (!entering) throw new Error('not entered');
    expect(opacityOf(entering)).toBeLessThan(1);
    await wait(900);
    expect(opacityOf(entering)).toBe(1);
  });

  it('ends visible when re-shown mid-exit', async () => {
    const view = render({ exitParams: { values: { opacity: 0 } } });
    view.show(false);
    await wait(60);
    view.show(true);
    await wait(900);
    const card = view.card();
    if (!card) throw new Error('card missing');
    expect(opacityOf(card)).toBe(1);
    expect(card.style.opacity).toBe('');
  });

  it('exits again after being re-shown', async () => {
    const view = render({ exitParams: { values: { opacity: 0 }, transition: 'snappy' } });
    view.show(false);
    await wait(60);
    view.show(true);
    await wait(900);
    view.show(false);
    await wait(150);
    const leaving = view.card();
    expect(leaving && opacityOf(leaving)).toBeLessThan(1);
  });

  it('shows an exit-only node again when re-shown mid-exit', async () => {
    const view = render({ exitParams: { values: { opacity: 0 } } }, ExitOnlyFixture);
    view.show(false);
    await wait(60);
    view.show(true);
    await wait(150);
    const card = view.card();
    if (!card) throw new Error('card missing');
    expect(opacityOf(card)).toBe(1);
    expect(card.style.opacity).toBe('');
  });
});
