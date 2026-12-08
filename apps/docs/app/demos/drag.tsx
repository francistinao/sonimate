import { useIntent } from '@sonimate/react';
import { trailingOptions } from '../lib/literal.ts';
import { vueBinding } from './snippets.ts';
import { type Demo, type DemoState, flag, text } from './types.ts';

const area = { width: 220, height: 96 };
const axes = ['x', 'y'] as const;

function optionsOf(state: DemoState) {
  const axis = axes.find((option) => option === text(state, 'axis'));
  return {
    ...(axis ? { axis } : {}),
    bounds: { left: 0, right: area.width, top: 0, bottom: area.height },
    elastic: flag(state, 'elastic'),
    momentum: flag(state, 'momentum'),
    ...(flag(state, 'snap')
      ? { snap: { x: [0, area.width / 2, area.width], y: [0, area.height] } }
      : {}),
    ...(flag(state, 'sound') ? {} : { sound: false as const }),
  };
}

function DragStage({ state }: { state: DemoState }) {
  const puck = useIntent<HTMLDivElement>('drag', optionsOf(state));
  return (
    <div
      className="relative rounded-2xl bg-[radial-gradient(circle,var(--line)_1px,transparent_1px)] bg-[length:14px_14px] p-2"
      style={{ width: area.width + 56, height: area.height + 56 }}
    >
      <div
        ref={puck}
        className="size-10 cursor-grab touch-none rounded-xl bg-[#bf5af2] shadow-[0_8px_20px_rgb(191_90_242/0.4)] active:cursor-grabbing"
      />
    </div>
  );
}

export const dragDemo: Demo = {
  id: 'drag',
  title: 'Drag',
  tagline: 'Momentum, snap points and rubber-band edges.',
  initial: { axis: 'both', elastic: true, momentum: true, snap: true, sound: true },
  controls: [
    { kind: 'segmented', key: 'axis', label: 'Axis', options: ['both', 'x', 'y'], quick: true },
    { kind: 'switch', key: 'snap', label: 'Snap points', quick: true },
    { kind: 'switch', key: 'elastic', label: 'Elastic edges' },
    { kind: 'switch', key: 'momentum', label: 'Momentum' },
    { kind: 'switch', key: 'sound', label: 'Sound' },
  ],
  Stage: DragStage,
  code: (state) => {
    const options = optionsOf(state);
    return {
      react: `import { useIntent } from '@sonimate/react';

export function Puck() {
  const ref = useIntent<HTMLDivElement>('drag'${trailingOptions(options)});
  return <div ref={ref} className="puck" />;
}`,
      vue: `<script setup lang="ts">
import { vSonimate } from '@sonimate/vue';
</script>

<template>
  <div v-sonimate="${vueBinding('drag', options)}" class="puck" />
</template>`,
      svelte: `<script lang="ts">
  import { intent } from '@sonimate/svelte';
</script>

<div class="puck" {@attach intent('drag'${trailingOptions(options)})}></div>`,
      solid: `import { intent } from '@sonimate/solid';

export const Puck = () => <div class="puck" ref={intent('drag'${trailingOptions(options)})} />;`,
      html: null,
      js: `import { drag } from 'sonimate/intents';

const puck = document.querySelector('div');
if (puck) drag(puck${trailingOptions(options)});`,
    };
  },
};
