import { useRef } from 'react';
import type { CueName } from 'sonimate';
import { type AttentionEffect, runEffect } from 'sonimate/effects';
import { literal, type Printable } from '../lib/literal.ts';
import { type Demo, type DemoState, flag, num, text } from './types.ts';

const shapes = {
  lift: { translate: ['0px 0px', '0px -10px', '0px 0px'], scale: [1, 1.04, 1] },
  tilt: { rotate: ['0deg', '-6deg', '6deg', '0deg'] },
  grow: { scale: [1, 1.12, 1] },
} as const;

type Shape = keyof typeof shapes;
const shapeNames = Object.keys(shapes) as Shape[];
const cues: readonly CueName[] = ['tap', 'pop', 'tick', 'swish'];

const shapeOf = (state: DemoState): Shape => {
  const name = text(state, 'shape');
  return name === 'tilt' || name === 'grow' ? name : 'lift';
};
const cueOf = (state: DemoState): CueName =>
  cues.find((cue) => cue === text(state, 'cue')) ?? 'tap';

function effectOf(state: DemoState): AttentionEffect {
  return {
    name: shapeOf(state),
    kind: 'attention',
    values: shapes[shapeOf(state)],
    transition: { type: 'tween', duration: num(state, 'duration') },
    sound: flag(state, 'sound') ? [{ cue: cueOf(state) }] : [],
  };
}

function printedEffect(state: DemoState): string {
  const effect = effectOf(state);
  const printable: Printable = {
    name: effect.name,
    kind: effect.kind,
    values: shapes[shapeOf(state)],
    transition: { type: 'tween', duration: num(state, 'duration') },
    sound: effect.sound.map(({ cue }) => ({ cue })),
  };
  return literal(printable);
}

function EffectStage({ state }: { state: DemoState }) {
  const card = useRef<HTMLButtonElement>(null);
  return (
    <button
      ref={card}
      type="button"
      onClick={() => card.current && runEffect(card.current, effectOf(state))}
      className="grid size-24 place-items-center rounded-2xl bg-raised text-[13px] shadow-[0_6px_16px_rgb(0_0_0/0.12),0_0_0_0.5px_var(--line)]"
    >
      Tap me
    </button>
  );
}

export const customEffectDemo: Demo = {
  id: 'custom-effects',
  title: 'Your own effects',
  tagline: 'Write an effect record and run it like a built-in one.',
  initial: { shape: 'lift', duration: 0.4, cue: 'tap', sound: true },
  controls: [
    {
      kind: 'segmented',
      key: 'shape',
      label: 'Values',
      hint: 'What it animates',
      options: shapeNames,
      quick: true,
    },
    {
      kind: 'slider',
      key: 'duration',
      label: 'Duration',
      hint: 'Length of the tween',
      min: 0.2,
      max: 0.8,
      step: 0.05,
      unit: 's',
    },
    {
      kind: 'select',
      key: 'cue',
      label: 'Cue',
      hint: 'The sound it carries',
      options: cues,
      quick: true,
    },
    { kind: 'switch', key: 'sound', label: 'Sound', hint: 'Plays its cue' },
  ],
  Stage: EffectStage,
  code: (state) => {
    const name = shapeOf(state);
    const record = `const ${name}: AttentionEffect = ${printedEffect(state)};`;
    return {
      react: `import { useRef } from 'react';
import { type AttentionEffect, runEffect } from 'sonimate/effects';

${record}

export function Card() {
  const ref = useRef<HTMLDivElement>(null);
  return <div ref={ref} onClick={() => ref.current && runEffect(ref.current, ${name})}>Card</div>;
}`,
      vue: `<script setup lang="ts">
import { type AttentionEffect, runEffect } from 'sonimate/effects';
import { useTemplateRef } from 'vue';

${record}
const card = useTemplateRef('card');
</script>

<template>
  <div ref="card" @click="card && runEffect(card, ${name})">Card</div>
</template>`,
      svelte: `<script lang="ts">
  import { type AttentionEffect, runEffect } from 'sonimate/effects';

  ${record}
  let card: HTMLDivElement;
</script>

<div bind:this={card} onclick={() => runEffect(card, ${name})}>Card</div>`,
      solid: `import { type AttentionEffect, runEffect } from 'sonimate/effects';

${record}

export function Card() {
  let card!: HTMLDivElement;
  return <div ref={card} onClick={() => runEffect(card, ${name})}>Card</div>;
}`,
      html: `<div class="card">Card</div>

<script type="module">
  import { runEffect } from 'sonimate/effects';

  const ${name} = ${printedEffect(state)};
  const card = document.querySelector('.card');
  card.addEventListener('click', () => runEffect(card, ${name}));
</script>`,
      js: `import { type AttentionEffect, runEffect } from 'sonimate/effects';

${record}

const card = document.querySelector<HTMLElement>('.card');
card?.addEventListener('click', () => runEffect(card, ${name}));`,
    };
  },
};
