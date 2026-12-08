import { useEffect, useRef } from 'react';
import { followLive, type LiveFollow, play } from 'sonimate';
import { drag } from 'sonimate/gesture';
import { type Demo, type DemoState, flag } from './types.ts';

const track = 200;
const fullSpeed = 1500;

function dragOptions(state: DemoState): string {
  return `{
  axis: 'x',
  bounds: { left: 0, right: ${track} },${flag(state, 'elastic') ? '' : '\n  elastic: false,'}${flag(state, 'momentum') ? '' : '\n  momentum: false,'}
  onStart: () => {
    friction = followLive('friction', { element: knob });
  },
  onMove: ({ velocityX }) => friction?.set(Math.min(1, Math.abs(velocityX) / ${fullSpeed})),
  onEnd: () => friction?.stop(),
  onSettle: () => play('drop', { element: knob }),
}`;
}

const indent = (text: string, by: string) =>
  text
    .split('\n')
    .map((line, index) => (index === 0 ? line : by + line))
    .join('\n');

function GesturesStage({ state }: { state: DemoState }) {
  const knob = useRef<HTMLDivElement>(null);
  const elastic = flag(state, 'elastic');
  const momentum = flag(state, 'momentum');
  useEffect(() => {
    const element = knob.current;
    if (!element) return;
    let friction: LiveFollow | null = null;
    const controls = drag(element, {
      axis: 'x',
      bounds: { left: 0, right: track },
      elastic,
      momentum,
      onStart: () => {
        friction = followLive('friction', { element });
      },
      onMove: ({ velocityX }) => friction?.set(Math.min(1, Math.abs(velocityX) / fullSpeed)),
      onEnd: () => friction?.stop(),
      onSettle: () => void play('drop', { element }),
    });
    return () => {
      friction?.stop();
      controls.dispose();
    };
  }, [elastic, momentum]);
  return (
    <div className="rounded-full bg-fill p-1.5" style={{ width: track + 52 }}>
      <div
        ref={knob}
        className="size-10 cursor-grab touch-none rounded-full bg-raised shadow-[0_3px_10px_rgb(0_0_0/0.2),0_0_0_0.5px_rgb(0_0_0/0.08)] active:cursor-grabbing"
      />
    </div>
  );
}

const imports = `import { followLive, type LiveFollow, play } from 'sonimate';
import { drag } from 'sonimate/gesture';`;

export const gesturesDemo: Demo = {
  id: 'gestures',
  title: 'Gestures',
  tagline: 'Drag with your own reactions and sounds.',
  initial: { elastic: true, momentum: true },
  controls: [
    {
      kind: 'switch',
      key: 'elastic',
      label: 'Elastic',
      hint: 'Rubber-bands past the ends',
      quick: true,
    },
    {
      kind: 'switch',
      key: 'momentum',
      label: 'Momentum',
      hint: 'Keeps going after release',
      quick: true,
    },
  ],
  Stage: GesturesStage,
  code: (state) => {
    const options = dragOptions(state);
    return {
      react: `import { useEffect, useRef } from 'react';
${imports}

export function Slider() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const knob = ref.current;
    if (!knob) return;
    let friction: LiveFollow | null = null;
    const controls = drag(knob, ${indent(options, '    ')});
    return () => controls.dispose();
  }, []);
  return <div ref={ref} className="knob" />;
}`,
      vue: `<script setup lang="ts">
import { onMounted, onUnmounted, useTemplateRef } from 'vue';
${imports}

const ref = useTemplateRef('knob');
let controls: { dispose(): void } | undefined;
onMounted(() => {
  const knob = ref.value;
  if (!knob) return;
  let friction: LiveFollow | null = null;
  controls = drag(knob, ${indent(options, '  ')});
});
onUnmounted(() => controls?.dispose());
</script>

<template>
  <div ref="knob" class="knob" />
</template>`,
      svelte: `<script lang="ts">
  ${indent(imports, '  ')}

  let knob: HTMLDivElement;
  $effect(() => {
    let friction: LiveFollow | null = null;
    const controls = drag(knob, ${indent(options, '    ')});
    return () => controls.dispose();
  });
</script>

<div bind:this={knob} class="knob"></div>`,
      solid: `import { onCleanup, onMount } from 'solid-js';
${imports}

export function Slider() {
  let knob!: HTMLDivElement;
  onMount(() => {
    let friction: LiveFollow | null = null;
    const controls = drag(knob, ${indent(options, '    ')});
    onCleanup(() => controls.dispose());
  });
  return <div ref={knob} class="knob" />;
}`,
      html: `<div class="knob"></div>

<script type="module">
  import { followLive, play } from 'sonimate';
  import { drag } from 'sonimate/gesture';

  const knob = document.querySelector('.knob');
  let friction = null;
  drag(knob, ${indent(options, '  ')});
</script>`,
      js: `${imports}

const knob = document.querySelector<HTMLElement>('.knob');
let friction: LiveFollow | null = null;
if (knob) {
  drag(knob, ${indent(options, '  ')});
}`,
    };
  },
};
