import { useIntent } from '@sonimate/react';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { trailingOptions } from '../lib/literal.ts';
import { vueBinding } from './snippets.ts';
import { type Demo, type DemoState, flag, num } from './types.ts';

const rows = ['Inbox', 'Drafts', 'Sent', 'Archive', 'Trash'];

function optionsOf(state: DemoState) {
  return {
    stagger: num(state, 'stagger'),
    ...(flag(state, 'sound') ? {} : { sound: false as const }),
  };
}

function EnterList({ state }: { state: DemoState }) {
  const list = useIntent<HTMLUListElement>('enter', optionsOf(state));
  return (
    <ul ref={list} className="m-0 grid w-full max-w-56 list-none gap-1.5 p-0 text-[13px]">
      {rows.map((row) => (
        <li key={row} className="rounded-lg bg-raised px-3 py-2 shadow-[var(--shadow-raised)]">
          {row}
        </li>
      ))}
    </ul>
  );
}

function EnterStage({ state }: { state: DemoState }) {
  const [round, setRound] = useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <EnterList key={`${round}-${JSON.stringify(state)}`} state={state} />
      <button
        type="button"
        className="mac-button secondary"
        onClick={() => setRound((value) => value + 1)}
      >
        <RotateCcw size={14} aria-hidden />
        Replay
      </button>
    </div>
  );
}

export const enterDemo: Demo = {
  id: 'enter',
  title: 'List entrance',
  tagline: 'Rows that arrive in order.',
  initial: { stagger: 0.05, sound: true },
  controls: [
    {
      kind: 'slider',
      key: 'stagger',
      label: 'Stagger',
      min: 0.02,
      max: 0.15,
      step: 0.01,
      unit: 's',
      quick: true,
    },
    { kind: 'switch', key: 'sound', label: 'Sound', quick: true },
  ],
  Stage: EnterStage,
  code: (state) => {
    const options = optionsOf(state);
    return {
      react: `import { useIntent } from '@sonimate/react';

export function Mailboxes({ names }: { names: string[] }) {
  const ref = useIntent<HTMLUListElement>('enter'${trailingOptions(options)});
  return <ul ref={ref}>{names.map((name) => <li key={name}>{name}</li>)}</ul>;
}`,
      vue: `<script setup lang="ts">
import { vSonimate } from '@sonimate/vue';
</script>

<template>
  <ul v-sonimate="${vueBinding('enter', options)}">
    <li v-for="name in names" :key="name">{{ name }}</li>
  </ul>
</template>`,
      svelte: `<script lang="ts">
  import { intent } from '@sonimate/svelte';

  let { names }: { names: string[] } = $props();
</script>

<ul {@attach intent('enter'${trailingOptions(options)})}>
  {#each names as name (name)}
    <li>{name}</li>
  {/each}
</ul>`,
      solid: `import { For } from 'solid-js';
import { intent } from '@sonimate/solid';

export const Mailboxes = (props: { names: string[] }) => (
  <ul ref={intent('enter'${trailingOptions(options)})}>
    <For each={props.names}>{(name) => <li>{name}</li>}</For>
  </ul>
);`,
      html: null,
      js: `import { enter } from 'sonimate/intents';

const list = document.querySelector('ul');
if (list) enter(list${trailingOptions(options)});`,
    };
  },
};
