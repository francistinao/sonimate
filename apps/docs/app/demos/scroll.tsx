import { useIntent } from '@sonimate/react';
import { trailingOptions } from '../lib/literal.ts';
import {
  feedbackAttributes,
  feedbackControls,
  feedbackInitial,
  feedbackOf,
  htmlAttributes,
} from './intent-options.ts';
import { autoScript, vueBinding } from './snippets.ts';
import { type Demo, type DemoState, flag, num, text } from './types.ts';

const presets = ['fade', 'parallax', 'progress'] as const;
const restSpeed = 0.2;
const isParallax = (state: DemoState) => text(state, 'preset') === 'parallax';
const slides = ['Mountains', 'Coast', 'Forest', 'Desert'];

function scrollOptionsOf(state: DemoState) {
  const preset = presets.find((name) => name === text(state, 'preset')) ?? 'fade';
  const speed = num(state, 'speed');
  return {
    ...(preset === 'fade' ? {} : { preset }),
    ...(isParallax(state) && speed !== restSpeed ? { speed } : {}),
    ...(flag(state, 'motion') ? {} : { motion: false as const }),
  };
}

function ScrollStage({ state }: { state: DemoState }) {
  const hero = useIntent<HTMLDivElement>('scroll', scrollOptionsOf(state));
  const carousel = useIntent<HTMLElement>('snap', feedbackOf(state));
  const progress = text(state, 'preset') === 'progress';
  return (
    <div className="flex w-72 flex-col gap-4">
      <div
        ref={hero}
        className={
          progress
            ? 'h-2 overflow-hidden rounded-full bg-raised shadow-[var(--shadow-raised)]'
            : 'rounded-2xl bg-raised p-5 text-center font-semibold shadow-[var(--shadow-raised)]'
        }
      >
        {progress ? (
          <span data-part="fill" className="block h-full origin-left bg-[#0a84ff]" />
        ) : (
          'Scroll the page'
        )}
      </div>
      <section
        ref={carousel}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2"
        aria-label="Places"
      >
        {slides.map((slide) => (
          <div
            key={slide}
            className="w-56 shrink-0 snap-start rounded-xl bg-raised p-6 text-[13px] shadow-[var(--shadow-raised)]"
          >
            {slide}
          </div>
        ))}
      </section>
    </div>
  );
}

export const scrollDemo: Demo = {
  id: 'scroll',
  title: 'Scroll & snap',
  tagline: 'Scroll-linked motion and carousels that click into place.',
  initial: { preset: 'fade', speed: restSpeed, ...feedbackInitial },
  controls: [
    { kind: 'segmented', key: 'preset', label: 'Preset', options: presets, quick: true },
    {
      kind: 'slider',
      key: 'speed',
      label: 'Speed',
      min: 0.1,
      max: 0.6,
      step: 0.05,
      enabledWhen: isParallax,
    },
    ...feedbackControls,
  ],
  Stage: ScrollStage,
  code: (state) => {
    const options = scrollOptionsOf(state);
    const snapOptions = feedbackOf(state);
    const scroll = trailingOptions(options);
    const snapping = trailingOptions(snapOptions);
    const inner = text(state, 'preset') === 'progress' ? '<span data-part="fill" />' : 'Hero';
    const speed = num(state, 'speed');
    return {
      react: `import { useIntent } from '@sonimate/react';

export function Gallery({ slides }: { slides: string[] }) {
  const hero = useIntent<HTMLDivElement>('scroll'${scroll});
  const carousel = useIntent<HTMLDivElement>('snap'${snapping});
  return (
    <>
      <div ref={hero}>${inner}</div>
      <div ref={carousel} className="carousel">
        {slides.map((slide) => <div key={slide}>{slide}</div>)}
      </div>
    </>
  );
}`,
      vue: `<script setup lang="ts">
import { vSonimate } from '@sonimate/vue';
</script>

<template>
  <div v-sonimate="${vueBinding('scroll', options)}">${inner}</div>
  <div v-sonimate="${vueBinding('snap', snapOptions)}" class="carousel">
    <div v-for="slide in slides" :key="slide">{{ slide }}</div>
  </div>
</template>`,
      svelte: `<script lang="ts">
  import { intent } from '@sonimate/svelte';

  let { slides }: { slides: string[] } = $props();
</script>

<div {@attach intent('scroll'${scroll})}>${inner}</div>
<div {@attach intent('snap'${snapping})} class="carousel">
  {#each slides as slide (slide)}
    <div>{slide}</div>
  {/each}
</div>`,
      solid: `import { For } from 'solid-js';
import { intent } from '@sonimate/solid';

export const Gallery = (props: { slides: string[] }) => (
  <>
    <div ref={intent('scroll'${scroll})}>${inner}</div>
    <div ref={intent('snap'${snapping})} class="carousel">
      <For each={props.slides}>{(slide) => <div>{slide}</div>}</For>
    </div>
  </>
);`,
      html: `<div data-sonimate="scroll"${htmlAttributes({
        preset: text(state, 'preset') === 'fade' ? undefined : text(state, 'preset'),
        speed: isParallax(state) && speed !== restSpeed ? String(speed) : undefined,
        motion: feedbackAttributes(state).motion,
      })}>${inner}</div>
<div data-sonimate="snap" class="carousel"${htmlAttributes({ sound: feedbackAttributes(state).sound })}>
  <div>Mountains</div>
  <div>Coast</div>
</div>

${autoScript}`,
      js: `import { scrollIntent, snap } from 'sonimate/intents';

scrollIntent(hero${scroll});
snap(carousel${snapping});`,
    };
  },
};
