import { useEffect, useRef } from 'react';
import { scroll } from 'sonimate/scroll';
import { type Demo, type DemoState, text } from './types.ts';

const ranges = ['enter-exit', 'start-end'] as const;
const keyframes = `{ rotate: ['-12deg', '12deg'], scale: [0.85, 1.1] }`;

const rangeOf = (state: DemoState) =>
  ranges.find((range) => range === text(state, 'range')) ?? 'enter-exit';

const optionsOf = (state: DemoState, source: string) =>
  rangeOf(state) === 'enter-exit'
    ? `{ source: ${source} }`
    : `{ source: ${source}, range: 'start-end' }`;

function ScrollStage({ state }: { state: DemoState }) {
  const box = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const range = rangeOf(state);
  useEffect(() => {
    if (!box.current || !card.current) return;
    const linked = scroll(
      card.current,
      { rotate: ['-12deg', '12deg'], scale: [0.85, 1.1] },
      { source: box.current, range },
    );
    return () => linked.dispose();
  }, [range]);
  return (
    <section
      ref={box}
      aria-label="Scroll to move the card"
      className="h-52 w-full max-w-[320px] overflow-y-auto overscroll-contain rounded-xl bg-raised shadow-[var(--shadow-raised)]"
    >
      <p className="m-0 grid h-52 place-items-center text-[12.5px] text-ink-faint">Scroll down</p>
      <div className="grid place-items-center py-6">
        <div
          ref={card}
          className="size-20 rounded-2xl bg-accent shadow-[0_6px_16px_rgb(0_0_0/0.18)]"
        />
      </div>
      <div className="h-52" />
    </section>
  );
}

export const scrollLinkedDemo: Demo = {
  id: 'scroll-linked',
  title: 'Scroll-linked',
  tagline: 'Drive your own keyframes from a scroll position.',
  initial: { range: 'enter-exit' },
  controls: [
    {
      kind: 'segmented',
      key: 'range',
      label: 'Range',
      hint: 'What maps to 0–1',
      options: ranges,
      quick: true,
    },
  ],
  Stage: ScrollStage,
  code: (state) => ({
    react: `import { useEffect, useRef } from 'react';
import { scroll } from 'sonimate/scroll';

export function Panel() {
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!box.current || !card.current) return;
    const linked = scroll(card.current, ${keyframes}, ${optionsOf(state, 'box.current')});
    return () => linked.dispose();
  }, []);
  return (
    <div ref={box} className="panel">
      <div ref={card} className="card" />
    </div>
  );
}`,
    vue: `<script setup lang="ts">
import { scroll } from 'sonimate/scroll';
import { onMounted, onUnmounted, useTemplateRef } from 'vue';

const box = useTemplateRef('box');
const card = useTemplateRef('card');
let linked: { dispose(): void } | undefined;
onMounted(() => {
  if (box.value && card.value) linked = scroll(card.value, ${keyframes}, ${optionsOf(state, 'box.value')});
});
onUnmounted(() => linked?.dispose());
</script>

<template>
  <div ref="box" class="panel">
    <div ref="card" class="card" />
  </div>
</template>`,
    svelte: `<script lang="ts">
  import { scroll } from 'sonimate/scroll';

  let box: HTMLDivElement;
  let card: HTMLDivElement;
  $effect(() => scroll(card, ${keyframes}, ${optionsOf(state, 'box')}).dispose);
</script>

<div bind:this={box} class="panel">
  <div bind:this={card} class="card"></div>
</div>`,
    solid: `import { onCleanup, onMount } from 'solid-js';
import { scroll } from 'sonimate/scroll';

export function Panel() {
  let box!: HTMLDivElement;
  let card!: HTMLDivElement;
  onMount(() => {
    const linked = scroll(card, ${keyframes}, ${optionsOf(state, 'box')});
    onCleanup(() => linked.dispose());
  });
  return (
    <div ref={box} class="panel">
      <div ref={card} class="card" />
    </div>
  );
}`,
    html: `<div class="panel">
  <div class="card"></div>
</div>

<script type="module">
  import { scroll } from 'sonimate/scroll';

  const box = document.querySelector('.panel');
  scroll(box.querySelector('.card'), ${keyframes}, ${optionsOf(state, 'box')});
</script>`,
    js: `import { scroll } from 'sonimate/scroll';

const box = document.querySelector<HTMLElement>('.panel');
const card = box?.querySelector<HTMLElement>('.card');
if (box && card) scroll(card, ${keyframes}, ${optionsOf(state, 'box')});`,
  }),
};
