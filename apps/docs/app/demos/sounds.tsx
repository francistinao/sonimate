import { cueNames, play, type Travel } from 'sonimate';
import { trailingOptions } from '../lib/literal.ts';
import { type Demo, type DemoState, num, text } from './types.ts';

const travels: readonly string[] = ['none', 'left', 'right', 'up', 'down'];
const isTravel = (value: string): value is Travel => value !== 'none' && travels.includes(value);

function optionsOf(state: DemoState) {
  const travel = text(state, 'travel');
  const gainDb = num(state, 'gainDb');
  const pitch = num(state, 'pitch');
  return {
    ...(isTravel(travel) ? { travel } : {}),
    ...(gainDb === 0 ? {} : { gainDb }),
    ...(pitch === 1 ? {} : { pitch }),
  };
}

function SoundsStage({ state }: { state: DemoState }) {
  const selected = text(state, 'cue');
  return (
    <div className="flex max-w-80 flex-wrap justify-center gap-1.5">
      {cueNames.map((cue) => (
        <button
          key={cue}
          type="button"
          onClick={(event) => void play(cue, { element: event.currentTarget, ...optionsOf(state) })}
          className={`rounded-lg px-2.5 py-1.5 text-[12px] shadow-[var(--shadow-raised)] ${cue === selected ? 'bg-accent text-white' : 'bg-raised'}`}
        >
          {cue}
        </button>
      ))}
    </div>
  );
}

export const soundsDemo: Demo = {
  id: 'sounds',
  title: 'Sounds',
  tagline: '25 cues, generated in code. No audio files.',
  initial: { cue: 'swoosh', travel: 'left', gainDb: 0, pitch: 1 },
  controls: [
    { kind: 'select', key: 'cue', label: 'Cue in code', options: cueNames, quick: true },
    { kind: 'segmented', key: 'travel', label: 'Travel', options: travels, quick: true },
    { kind: 'slider', key: 'gainDb', label: 'Gain', min: -18, max: 6, step: 1, unit: 'dB' },
    { kind: 'slider', key: 'pitch', label: 'Pitch', min: 0.5, max: 2, step: 0.05, unit: '×' },
  ],
  Stage: SoundsStage,
  code: (state) => {
    const call = `play('${text(state, 'cue')}'${trailingOptions(optionsOf(state))})`;
    return {
      react: `import { play } from 'sonimate';

export function Next() {
  return <button onClick={() => ${call}}>Next</button>;
}`,
      vue: `<script setup lang="ts">
import { play } from 'sonimate';
</script>

<template>
  <button @click="${call}">Next</button>
</template>`,
      html: null,
      js: `import { play } from 'sonimate';

button.addEventListener('click', () => ${call});`,
    };
  },
};
