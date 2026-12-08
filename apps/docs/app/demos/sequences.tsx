import { useRef } from 'react';
import { sequence, stagger } from 'sonimate/sequence';
import { literal } from '../lib/literal.ts';
import { type Demo, type DemoState, flag, num, text } from './types.ts';

const origins = ['first', 'center', 'last'] as const;
const count = 5;

const originOf = (state: DemoState) =>
  origins.find((origin) => origin === text(state, 'from')) ?? 'first';

function segmentOptions(state: DemoState, at: string) {
  return `{ at: ${at}, transition: 'bouncy'${flag(state, 'sound') ? ", sound: { start: 'tick' }" : ''} }`;
}

function staggerCall(state: DemoState): string {
  const from = originOf(state);
  return `stagger(${num(state, 'each')}${from === 'first' ? '' : `, ${literal({ from })}`})`;
}

function runBody(state: DemoState, list: string, indent: string): string {
  return [
    `const tiles = [...${list}.children] as HTMLElement[];`,
    `const delay = ${staggerCall(state)};`,
    'sequence(',
    '  tiles.map((tile, index) => [',
    '    tile,',
    '    { scale: [0.6, 1], opacity: [0, 1] },',
    `    ${segmentOptions(state, 'delay(index, tiles.length)')},`,
    '  ]),',
    ');',
  ]
    .map((line) => indent + line)
    .join('\n');
}

const tilesMarkup = (open: string) =>
  `${open}
  ${Array.from({ length: count }, () => '<div class="tile"></div>').join('')}
</div>`;

function SequencesStage({ state }: { state: DemoState }) {
  const list = useRef<HTMLDivElement>(null);
  const play = () => {
    const tiles = Array.from(list.current?.children ?? []);
    const delay = stagger(num(state, 'each'), { from: originOf(state) });
    sequence(
      tiles.map((tile, index) => [
        tile,
        { scale: [0.6, 1], opacity: [0, 1] },
        {
          at: delay(index, tiles.length),
          transition: 'bouncy',
          ...(flag(state, 'sound') ? { sound: { start: 'tick' } } : {}),
        },
      ]),
    );
  };
  return (
    <div className="flex flex-col items-center gap-6">
      <div ref={list} className="flex gap-2.5">
        {Array.from({ length: count }, (_, index) => (
          <div
            key={index}
            className="size-10 rounded-xl bg-accent shadow-[0_4px_12px_rgb(0_0_0/0.15)]"
          />
        ))}
      </div>
      <button type="button" className="mac-button" onClick={play}>
        Play
      </button>
    </div>
  );
}

export const sequencesDemo: Demo = {
  id: 'sequences',
  title: 'Sequences & stagger',
  tagline: 'Time several animations together, each with its own sound.',
  initial: { each: 0.06, from: 'first', sound: true },
  controls: [
    {
      kind: 'slider',
      key: 'each',
      label: 'Each',
      hint: 'Gap between tiles',
      min: 0.02,
      max: 0.2,
      step: 0.01,
      unit: 's',
      quick: true,
    },
    {
      kind: 'segmented',
      key: 'from',
      label: 'From',
      hint: 'Where the wave starts',
      options: origins,
      quick: true,
    },
    { kind: 'switch', key: 'sound', label: 'Sound', hint: 'A tick per tile' },
  ],
  Stage: SequencesStage,
  code: (state) => ({
    react: `import { useRef } from 'react';
import { sequence, stagger } from 'sonimate/sequence';

export function Tiles() {
  const list = useRef<HTMLDivElement>(null);
  const play = () => {
    if (!list.current) return;
${runBody(state, 'list.current', '    ')}
  };
  return (
    <>
${tilesMarkup('<div ref={list}>')
  .split('\n')
  .map((line) => `      ${line.replace(/class=/g, 'className=')}`)
  .join('\n')}
      <button onClick={play}>Play</button>
    </>
  );
}`,
    vue: `<script setup lang="ts">
import { sequence, stagger } from 'sonimate/sequence';
import { useTemplateRef } from 'vue';

const list = useTemplateRef('list');
function play() {
  if (!list.value) return;
${runBody(state, 'list.value', '  ')}
}
</script>

<template>
${tilesMarkup('<div ref="list">')
  .split('\n')
  .map((line) => `  ${line}`)
  .join('\n')}
  <button @click="play">Play</button>
</template>`,
    svelte: `<script lang="ts">
  import { sequence, stagger } from 'sonimate/sequence';

  let list: HTMLDivElement;
  function play() {
${runBody(state, 'list', '    ')}
  }
</script>

${tilesMarkup('<div bind:this={list}>')}
<button onclick={play}>Play</button>`,
    solid: `import { sequence, stagger } from 'sonimate/sequence';

export function Tiles() {
  let list!: HTMLDivElement;
  const play = () => {
${runBody(state, 'list', '    ')}
  };
  return (
    <>
${tilesMarkup('<div ref={list}>')
  .split('\n')
  .map((line) => `      ${line}`)
  .join('\n')}
      <button onClick={play}>Play</button>
    </>
  );
}`,
    html: `${tilesMarkup('<div class="tiles">')}
<button class="play">Play</button>

<script type="module">
  import { sequence, stagger } from 'sonimate/sequence';

  const list = document.querySelector('.tiles');
  document.querySelector('.play').addEventListener('click', () => {
${runBody(state, 'list', '    ').replace(' as HTMLElement[]', '')}
  });
</script>`,
    js: `import { sequence, stagger } from 'sonimate/sequence';

const list = document.querySelector('.tiles');
if (list) {
${runBody(state, 'list', '  ')}
}`,
  }),
};
