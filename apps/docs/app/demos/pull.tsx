import { useIntent } from '@sonimate/react';
import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { Code, trailingOptions } from '../lib/literal.ts';
import { htmlAttributes } from './intent-options.ts';
import { autoScript } from './snippets.ts';
import { type Demo, type DemoState, flag, num } from './types.ts';

const waitMs = 900;
const messages = [
  'Ana: lunch at 1?',
  'Build passed on main',
  'Ben shared “Q3 plan”',
  'New sign-in from Safari',
];

function optionsOf(state: DemoState) {
  return {
    threshold: num(state, 'threshold'),
    ...(flag(state, 'sound') ? {} : { sound: false as const }),
  };
}

function PullStage({ state }: { state: DemoState }) {
  const [count, setCount] = useState(1);
  const panel = useIntent<HTMLDivElement>('pull', {
    ...optionsOf(state),
    onRefresh: () =>
      new Promise<void>((resolve) =>
        setTimeout(() => {
          setCount((value) => Math.min(value + 1, messages.length));
          resolve();
        }, waitMs),
      ),
  });
  return (
    <div
      ref={panel}
      className="h-40 w-full max-w-72 overflow-auto rounded-2xl bg-raised shadow-[var(--shadow-raised)]"
    >
      <div className="relative">
        <div className="-top-9 absolute inset-x-0 flex justify-center text-ink-faint">
          <RefreshCw size={16} aria-hidden />
        </div>
        <ul className="m-0 list-none p-2 text-[13px]">
          {messages.slice(0, count).map((message) => (
            <li key={message} className="rounded-lg px-3 py-2.5 odd:bg-surface">
              {message}
            </li>
          ))}
          <li className="px-3 py-2 text-[12px] text-ink-faint">Pull down to refresh</li>
        </ul>
      </div>
    </div>
  );
}

export const pullDemo: Demo = {
  id: 'pull',
  title: 'Pull to refresh',
  tagline: 'Stretch, click, hold, release.',
  initial: { threshold: 64, sound: true },
  controls: [
    {
      kind: 'slider',
      key: 'threshold',
      label: 'Threshold',
      min: 40,
      max: 120,
      step: 4,
      unit: 'px',
      quick: true,
    },
    { kind: 'switch', key: 'sound', label: 'Sound', quick: true },
  ],
  Stage: PullStage,
  code: (state) => {
    const options = { ...optionsOf(state), onRefresh: new Code('reload') };
    return {
      react: `import { useIntent } from '@sonimate/react';

export function Inbox({ reload }: { reload(): Promise<void> }) {
  const ref = useIntent<HTMLDivElement>('pull'${trailingOptions(options)});
  return (
    <div ref={ref} style={{ overflow: 'auto' }}>
      <ul>{/* messages */}</ul>
    </div>
  );
}`,
      vue: `<script setup lang="ts">
import { useIntent } from '@sonimate/vue';
import { useTemplateRef } from 'vue';

useIntent(useTemplateRef('inbox'), 'pull'${trailingOptions(options)});
</script>

<template>
  <div ref="inbox" style="overflow: auto">
    <ul><!-- messages --></ul>
  </div>
</template>`,
      svelte: `<script lang="ts">
  import { intent } from '@sonimate/svelte';

  let { reload }: { reload(): Promise<void> } = $props();
</script>

<div {@attach intent('pull'${trailingOptions(options)})} style="overflow: auto">
  <ul><!-- messages --></ul>
</div>`,
      solid: `import { intent } from '@sonimate/solid';

export const Inbox = (props: { reload(): Promise<void> }) => (
  <div ref={intent('pull'${trailingOptions({ ...options, onRefresh: new Code('props.reload') })})} style={{ overflow: 'auto' }}>
    <ul>{/* messages */}</ul>
  </div>
);`,
      html: `<div data-sonimate="pull"${htmlAttributes({
        threshold: String(num(state, 'threshold')),
        sound: flag(state, 'sound') ? undefined : 'false',
      })} style="overflow: auto">
  <ul><!-- messages --></ul>
</div>

${autoScript}
<script>
  addEventListener('sonimate:refresh', (event) => event.detail.waitUntil(reload()));
</script>`,
      js: `import { pull } from 'sonimate/intents';

const inbox = document.querySelector('div');
if (inbox) pull(inbox${trailingOptions(options)});`,
    };
  },
};
