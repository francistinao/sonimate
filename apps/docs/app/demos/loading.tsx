import { useIntent } from '@sonimate/react';
import { trailingOptions } from '../lib/literal.ts';
import { htmlAttributes } from './intent-options.ts';
import { autoScript, vueBinding } from './snippets.ts';
import { type Demo, type DemoState, flag, num } from './types.ts';

const restStagger = 0.15;

function motionOf(state: DemoState) {
  return flag(state, 'motion') ? {} : { motion: false as const };
}

function typingOptionsOf(state: DemoState) {
  const stagger = num(state, 'stagger');
  return { ...(stagger === restStagger ? {} : { stagger }), ...motionOf(state) };
}

function LoadingStage({ state }: { state: DemoState }) {
  const list = useIntent<HTMLDivElement>('loading', motionOf(state));
  const dots = useIntent<HTMLDivElement>('typing', typingOptionsOf(state));
  return (
    <div className="flex w-64 flex-col gap-4">
      <div ref={list} aria-busy={flag(state, 'busy')} className="flex flex-col gap-2">
        <span className="h-3 w-3/4 rounded-full bg-raised shadow-[var(--shadow-raised)]" />
        <span className="h-3 w-1/2 rounded-full bg-raised shadow-[var(--shadow-raised)]" />
      </div>
      <div
        ref={dots}
        hidden={!flag(state, 'typing')}
        role="status"
        aria-label="Typing"
        className="flex w-fit gap-1 rounded-full bg-raised px-3 py-2 shadow-[var(--shadow-raised)]"
      >
        <span className="size-1.5 rounded-full bg-ink-soft" />
        <span className="size-1.5 rounded-full bg-ink-soft" />
        <span className="size-1.5 rounded-full bg-ink-soft" />
      </div>
    </div>
  );
}

export const loadingDemo: Demo = {
  id: 'loading',
  title: 'Loading & typing',
  tagline: 'Pulses while busy, dots while someone types.',
  initial: { busy: true, typing: true, stagger: restStagger, motion: true },
  controls: [
    { kind: 'switch', key: 'busy', label: 'Busy', quick: true },
    { kind: 'switch', key: 'typing', label: 'Typing', quick: true },
    {
      kind: 'slider',
      key: 'stagger',
      label: 'Stagger',
      min: 0.05,
      max: 0.4,
      step: 0.05,
      unit: 's',
    },
    { kind: 'switch', key: 'motion', label: 'Motion' },
  ],
  Stage: LoadingStage,
  code: (state) => {
    const loading = trailingOptions(motionOf(state));
    const typing = trailingOptions(typingOptionsOf(state));
    const stagger = num(state, 'stagger');
    return {
      react: `import { useIntent } from '@sonimate/react';

export function Thread({ pending, typing }: { pending: boolean; typing: boolean }) {
  const list = useIntent<HTMLDivElement>('loading'${loading});
  const dots = useIntent<HTMLDivElement>('typing'${typing});
  return (
    <>
      <div ref={list} aria-busy={pending}>Messages</div>
      <div ref={dots} hidden={!typing}><span /><span /><span /></div>
    </>
  );
}`,
      vue: `<script setup lang="ts">
import { vSonimate } from '@sonimate/vue';
</script>

<template>
  <div v-sonimate="${vueBinding('loading', motionOf(state))}" :aria-busy="pending">Messages</div>
  <div v-sonimate="${vueBinding('typing', typingOptionsOf(state))}" :hidden="!typing"><span /><span /><span /></div>
</template>`,
      svelte: `<script lang="ts">
  import { intent } from '@sonimate/svelte';

  let { pending, typing }: { pending: boolean; typing: boolean } = $props();
</script>

<div {@attach intent('loading'${loading})} aria-busy={pending}>Messages</div>
<div {@attach intent('typing'${typing})} hidden={!typing}><span></span><span></span><span></span></div>`,
      solid: `import { intent } from '@sonimate/solid';

export const Thread = (props: { pending: boolean; typing: boolean }) => (
  <>
    <div ref={intent('loading'${loading})} aria-busy={String(props.pending)}>Messages</div>
    <div ref={intent('typing'${typing})} hidden={!props.typing}><span /><span /><span /></div>
  </>
);`,
      html: `<div data-sonimate="loading" aria-busy="true"${htmlAttributes({ motion: flag(state, 'motion') ? undefined : 'false' })}>Messages</div>
<div data-sonimate="typing"${htmlAttributes({
        stagger: stagger === restStagger ? undefined : String(stagger),
        motion: flag(state, 'motion') ? undefined : 'false',
      })}><span></span><span></span><span></span></div>

${autoScript}`,
      js: `import { loading, typing } from 'sonimate/intents';

loading(list${loading});
typing(dots${typing});`,
    };
  },
};
