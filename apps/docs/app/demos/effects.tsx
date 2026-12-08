import { useRef } from 'react';
import { type EffectName, effects, fadeIn, runEffect } from 'sonimate/effects';
import { Code, trailingOptions } from '../lib/literal.ts';
import { autoScript, vueBinding } from './snippets.ts';
import { type Demo, type DemoState, flag, num, text } from './types.ts';

const isEffectName = (name: string): name is EffectName => name in effects;
const effectNames = Object.keys(effects).filter(isEffectName);
const comeBackMs = 600;

function effectOf(state: DemoState) {
  const name = text(state, 'effect');
  return isEffectName(name) ? effects[name] : fadeIn;
}

function optionsOf(state: DemoState) {
  const delay = num(state, 'delay');
  return {
    ...(delay > 0 ? { delay } : {}),
    ...(flag(state, 'sound') ? {} : { sound: false as const }),
  };
}

function EffectsStage({ state }: { state: DemoState }) {
  const card = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const run = () => {
    const element = card.current;
    if (!element) return;
    clearTimeout(timer.current);
    const effect = effectOf(state);
    const done = runEffect(element, effect, optionsOf(state)).finished;
    if (effect.kind !== 'exit') return;
    void done.then(() => {
      timer.current = window.setTimeout(() => {
        for (const key of Object.keys(effect.values)) element.style.removeProperty(key);
        runEffect(element, fadeIn, { sound: false });
      }, comeBackMs);
    });
  };
  return (
    <div className="flex flex-col items-center gap-4">
      <div
        ref={card}
        className="grid h-20 w-32 place-items-center rounded-2xl bg-gradient-to-br from-[#5ac8fa] to-[#0a84ff] font-semibold text-[14px] text-white shadow-[0_10px_30px_rgb(10_132_255/0.35)]"
      >
        {text(state, 'effect')}
      </div>
      <button type="button" className="mac-button secondary" onClick={run}>
        Play
      </button>
    </div>
  );
}

export const effectsDemo: Demo = {
  id: 'effects',
  title: 'Effects',
  tagline: '32 entrances, exits and attention effects, each with its own sound.',
  initial: { effect: 'popIn', delay: 0, sound: true },
  controls: [
    { kind: 'select', key: 'effect', label: 'Effect', options: effectNames, quick: true },
    { kind: 'slider', key: 'delay', label: 'Delay', min: 0, max: 0.6, step: 0.05, unit: 's' },
    { kind: 'switch', key: 'sound', label: 'Sound', quick: true },
  ],
  Stage: EffectsStage,
  code: (state) => {
    const name = text(state, 'effect');
    const options = optionsOf(state);
    const intentOptions = { effect: new Code(name), trigger: 'click', ...options };
    return {
      react: `import { useIntent } from '@sonimate/react';
import { ${name} } from 'sonimate/effects';

export function Card() {
  const ref = useIntent<HTMLDivElement>('effect'${trailingOptions(intentOptions)});
  return <div ref={ref}>Card</div>;
}`,
      vue: `<script setup lang="ts">
import { vSonimate } from '@sonimate/vue';
import { ${name} } from 'sonimate/effects';
</script>

<template>
  <div v-sonimate="${vueBinding('effect', intentOptions)}">Card</div>
</template>`,
      svelte: `<script lang="ts">
  import { intent } from '@sonimate/svelte';
  import { ${name} } from 'sonimate/effects';
</script>

<div {@attach intent('effect'${trailingOptions(intentOptions)})}>Card</div>`,
      solid: `import { intent } from '@sonimate/solid';
import { ${name} } from 'sonimate/effects';

export const Card = () => <div ref={intent('effect'${trailingOptions(intentOptions)})}>Card</div>;`,
      html: `<div data-sonimate="effect" data-sonimate-effect="${name}" data-sonimate-trigger="click"${flag(state, 'sound') ? '' : ' data-sonimate-sound="false"'}>
  Card
</div>

${autoScript}`,
      js: `import { ${name}, runEffect } from 'sonimate/effects';

const card = document.querySelector('div');
if (card) runEffect(card, ${name}${trailingOptions(options)});`,
    };
  },
};
