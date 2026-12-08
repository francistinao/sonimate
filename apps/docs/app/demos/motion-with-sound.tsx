import { useAnimate } from '@sonimate/react';
import { useState } from 'react';
import { animate, type SoundOption } from 'sonimate';
import type { CurveTransition, SoundMoment } from '../lib/curve.ts';
import { type Printable, trailingOptions } from '../lib/literal.ts';
import {
  printableTransition,
  transitionControls,
  transitionInitial,
  transitionOf,
} from './intent-options.ts';
import { type Demo, type DemoState, flag } from './types.ts';

const travel = '160px';

const bindings = [
  { key: 'start', label: 'Start', hint: 'tap as it sets off', moment: 'start' },
  { key: 'impact', label: 'Impact', hint: 'tick at each overshoot', moment: 'impact' },
  { key: 'at', label: 'At 50 %', hint: 'tick halfway through', moment: { at: 0.5 } },
  { key: 'cross', label: 'Cross 80 px', hint: 'detent as it passes 80 px', moment: { at: 0.5 } },
  { key: 'settle', label: 'Settle', hint: 'release when it comes to rest', moment: 'settle' },
] as const satisfies readonly { key: string; label: string; hint: string; moment: SoundMoment }[];

function soundOf(state: DemoState): SoundOption {
  return {
    ...(flag(state, 'start') ? { start: 'tap' } : {}),
    ...(flag(state, 'impact') ? { impact: 'tick' } : {}),
    ...(flag(state, 'at') ? { at: [{ progress: 0.5, cue: 'tick' }] } : {}),
    ...(flag(state, 'cross') ? { cross: { values: [80], cue: 'detent' } } : {}),
    ...(flag(state, 'settle') ? { settle: 'release' } : {}),
  };
}

function printedOptions(state: DemoState): Record<string, Printable | undefined> {
  const sound = soundOf(state);
  return {
    transition: printableTransition(state, 'smooth'),
    sound: Object.keys(sound).length > 0 ? (sound as Printable) : undefined,
  };
}

function MotionStage({ state }: { state: DemoState }) {
  const [ref, run] = useAnimate<HTMLDivElement>();
  const [atEnd, setAtEnd] = useState(false);
  const play = () => {
    run(
      { translate: atEnd ? '0px' : travel },
      { transition: transitionOf(state), sound: soundOf(state) },
    );
    setAtEnd(!atEnd);
  };
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="w-[216px]">
        <div
          ref={ref}
          data-replay
          data-end={atEnd}
          className="size-14 rounded-2xl bg-accent shadow-[0_6px_16px_rgb(0_0_0/0.18)]"
        />
      </div>
      <button type="button" className="mac-button" onClick={play}>
        Play
      </button>
    </div>
  );
}

function motionReplay(
  element: HTMLElement,
  transition: CurveTransition,
  sound: boolean,
  state: DemoState,
): Promise<void> {
  const here = element.dataset.end === 'true' ? travel : '0px';
  const there = here === travel ? '0px' : travel;
  return animate(
    element,
    { translate: [there, here] },
    {
      transition,
      ...(sound ? { sound: soundOf(state) } : {}),
    },
  ).finished;
}

const keyframes = `{ translate: ['0px', '${travel}'] }`;

export const motionWithSoundDemo: Demo = {
  id: 'motion-with-sound',
  title: 'Motion with sound',
  tagline: 'Bind sounds to moments in your own animation.',
  initial: {
    ...transitionInitial('bouncy'),
    start: true,
    impact: true,
    at: false,
    cross: false,
    settle: false,
  },
  controls: [
    ...transitionControls,
    ...bindings.map(({ key, label, hint }) => ({
      kind: 'switch' as const,
      key,
      label,
      hint,
      quick: key === 'start' || key === 'impact',
    })),
  ],
  Stage: MotionStage,
  tuning: {
    defaultTransition: 'bouncy',
    moments: (state) => bindings.filter(({ key }) => flag(state, key)).map(({ moment }) => moment),
    replay: motionReplay,
  },
  code: (state) => {
    const options = trailingOptions(printedOptions(state));
    return {
      react: `import { useAnimate } from '@sonimate/react';

export function Card() {
  const [ref, animate] = useAnimate<HTMLDivElement>();
  return (
    <>
      <div ref={ref} className="card" />
      <button onClick={() => animate(${keyframes}${options})}>Play</button>
    </>
  );
}`,
      vue: `<script setup lang="ts">
import { useAnimate } from '@sonimate/vue';
import { useTemplateRef } from 'vue';

const animate = useAnimate(useTemplateRef('card'));
</script>

<template>
  <div ref="card" class="card" />
  <button @click="animate(${keyframes}${options})">Play</button>
</template>`,
      svelte: `<script lang="ts">
  import { animate } from 'sonimate';

  let card: HTMLDivElement;
</script>

<div bind:this={card} class="card"></div>
<button onclick={() => animate(card, ${keyframes}${options})}>Play</button>`,
      solid: `import { animate } from 'sonimate';

export function Card() {
  let card!: HTMLDivElement;
  return (
    <>
      <div ref={card} class="card" />
      <button onClick={() => animate(card, ${keyframes}${options})}>Play</button>
    </>
  );
}`,
      html: `<div class="card"></div>
<button class="play">Play</button>

<script type="module">
  import { animate } from 'sonimate';

  const card = document.querySelector('.card');
  document.querySelector('.play').addEventListener('click', () =>
    animate(card, ${keyframes}${options}),
  );
</script>`,
      js: `import { animate } from 'sonimate';

const card = document.querySelector<HTMLElement>('.card');
if (card) animate(card, ${keyframes}${options});`,
    };
  },
};
