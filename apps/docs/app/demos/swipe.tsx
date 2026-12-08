import { useIntent } from '@sonimate/react';
import { Trash } from 'lucide-react';
import { useState } from 'react';
import type { Travel } from 'sonimate';
import { Code, type Printable, trailingOptions } from '../lib/literal.ts';
import { htmlAttributes } from './intent-options.ts';
import { autoScript, vueBinding } from './snippets.ts';
import { type Demo, type DemoState, flag, num, text } from './types.ts';

const directionsOf = (state: DemoState): Travel[] => {
  const choice = text(state, 'directions');
  if (choice === 'both') return ['left', 'right'];
  return choice === 'right' ? ['right'] : ['left'];
};

function optionsOf(state: DemoState) {
  const reveal = num(state, 'reveal');
  return {
    directions: directionsOf(state),
    threshold: num(state, 'threshold'),
    ...(reveal > 0 ? { reveal } : {}),
    ...(flag(state, 'sound') ? {} : { sound: false as const }),
  };
}

function SwipeRow({ state, onSwipe }: { state: DemoState; onSwipe(): void }) {
  const face = useIntent<HTMLDivElement>('swipe', { ...optionsOf(state), onSwipe });
  const reveal = num(state, 'reveal');
  const sides = directionsOf(state).map((direction) => (direction === 'left' ? 'right' : 'left'));
  return (
    <div className="relative w-full max-w-72 overflow-hidden rounded-xl">
      {reveal > 0
        ? sides.map((side) => (
            <button
              key={side}
              type="button"
              onClick={onSwipe}
              className={`absolute inset-y-1 grid place-items-center rounded-lg bg-[#ff3b30] text-white ${side === 'right' ? 'right-1' : 'left-1'}`}
              style={{ width: reveal - 4 }}
              aria-label="Delete"
            >
              <Trash size={18} aria-hidden />
            </button>
          ))
        : null}
      <div
        ref={face}
        className="relative flex cursor-grab touch-pan-y select-none items-center gap-3 rounded-xl bg-raised px-4 py-3 text-[14px] shadow-[var(--shadow-raised)] active:cursor-grabbing"
      >
        <span className="size-8 rounded-lg bg-accent-soft" />
        <span>
          Weekly report.pdf
          <span className="block text-[12px] text-ink-soft">Swipe {text(state, 'directions')}</span>
        </span>
      </div>
    </div>
  );
}

function SwipeStage({ state }: { state: DemoState }) {
  const [round, setRound] = useState(0);
  const [gone, setGone] = useState(false);
  if (gone) {
    return (
      <button
        type="button"
        className="mac-button secondary"
        onClick={() => {
          setGone(false);
          setRound((value) => value + 1);
        }}
      >
        Undo
      </button>
    );
  }
  return <SwipeRow key={round} state={state} onSwipe={() => setGone(true)} />;
}

export const swipeDemo: Demo = {
  id: 'swipe',
  title: 'Swipe',
  tagline: 'Rows that reveal and fly off.',
  initial: { directions: 'left', reveal: 72, threshold: 0.4, sound: true },
  controls: [
    {
      kind: 'segmented',
      key: 'directions',
      label: 'Directions',
      options: ['left', 'right', 'both'],
      quick: true,
    },
    {
      kind: 'slider',
      key: 'reveal',
      label: 'Reveal',
      min: 0,
      max: 120,
      step: 4,
      unit: 'px',
      quick: true,
    },
    { kind: 'slider', key: 'threshold', label: 'Threshold', min: 0.2, max: 0.8, step: 0.05 },
    { kind: 'switch', key: 'sound', label: 'Sound' },
  ],
  Stage: SwipeStage,
  code: (state) => {
    const options: Record<string, Printable | undefined> = optionsOf(state);
    const withCallback = trailingOptions({ ...options, onSwipe: new Code('remove') });
    const reveal = num(state, 'reveal');
    return {
      react: `import { useIntent } from '@sonimate/react';

export function FileRow({ remove }: { remove(): void }) {
  const ref = useIntent<HTMLDivElement>('swipe'${withCallback});
  return <div ref={ref}>Weekly report.pdf</div>;
}`,
      vue: `<script setup lang="ts">
import { vSonimate } from '@sonimate/vue';
</script>

<template>
  <div v-sonimate="${vueBinding('swipe', options)}" @sonimate:swipe="remove">
    Weekly report.pdf
  </div>
</template>`,
      svelte: `<script lang="ts">
  import { intent } from '@sonimate/svelte';

  let { remove }: { remove(): void } = $props();
</script>

<div {@attach intent('swipe'${withCallback})}>Weekly report.pdf</div>`,
      solid: `import { intent } from '@sonimate/solid';

export const FileRow = (props: { remove(): void }) => (
  <div ref={intent('swipe'${trailingOptions({ ...options, onSwipe: new Code('props.remove') })})}>Weekly report.pdf</div>
);`,
      html: `<div data-sonimate="swipe"${htmlAttributes({
        directions: directionsOf(state).join(' '),
        reveal: reveal > 0 ? String(reveal) : undefined,
        threshold: String(num(state, 'threshold')),
        sound: flag(state, 'sound') ? undefined : 'false',
      })}>
  Weekly report.pdf
</div>

${autoScript}
<script>
  addEventListener('sonimate:swipe', (event) => event.target.remove());
</script>`,
      js: `import { swipe } from 'sonimate/intents';

const row = document.querySelector('div');
if (row) swipe(row${withCallback});`,
    };
  },
};
