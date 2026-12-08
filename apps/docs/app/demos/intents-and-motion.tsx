import { useIntent } from '@sonimate/react';
import { animate, play, type Travel } from 'sonimate';
import { type Printable, trailingOptions } from '../lib/literal.ts';
import {
  printableTransition,
  transitionControls,
  transitionInitial,
  transitionOf,
} from './intent-options.ts';
import { pressReplay } from './replays.ts';
import { type Demo, type DemoState, flag, text } from './types.ts';

const travels = ['none', 'left', 'right', 'up', 'down'] as const;
const wiggle = `{ rotate: ['0deg', '-6deg', '4deg', '0deg'] }, { transition: { type: 'tween', duration: 0.35 } }`;

const travelOf = (state: DemoState): Travel | undefined => {
  const value = text(state, 'travel');
  return value === 'left' || value === 'right' || value === 'up' || value === 'down'
    ? value
    : undefined;
};

function intentOptions(state: DemoState): Record<string, Printable | undefined> {
  return {
    transition: printableTransition(state, 'snappy'),
    motion: flag(state, 'motion') ? undefined : false,
  };
}

function onSend(state: DemoState, element: string, indent: string): string {
  const travel = travelOf(state);
  const lines = [
    ...(flag(state, 'motion') ? [] : [`animate(${element}, ${wiggle});`]),
    `play('swoosh', { element: ${element}${travel ? `, travel: '${travel}'` : ''} });`,
  ];
  return lines.map((line) => indent + line).join('\n');
}

function MixedStage({ state }: { state: DemoState }) {
  const ref = useIntent<HTMLButtonElement>('press', {
    transition: transitionOf(state),
    ...(flag(state, 'motion') ? {} : { motion: false }),
  });
  const send = (element: HTMLButtonElement) => {
    if (!flag(state, 'motion')) {
      animate(
        element,
        { rotate: ['0deg', '-6deg', '4deg', '0deg'] },
        { transition: { type: 'tween', duration: 0.35 } },
      );
    }
    const travel = travelOf(state);
    void play('swoosh', { element, ...(travel ? { travel } : {}) });
  };
  return (
    <button
      ref={ref}
      type="button"
      data-replay
      className="mac-button"
      onClick={(event) => send(event.currentTarget)}
    >
      Send
    </button>
  );
}

export const intentsAndMotionDemo: Demo = {
  id: 'intents-and-motion',
  title: 'Intents + your motion',
  tagline: 'Keep an intent’s sound and bring your own movement.',
  initial: { ...transitionInitial('snappy'), motion: true, travel: 'right' },
  controls: [
    ...transitionControls,
    {
      kind: 'switch',
      key: 'motion',
      label: 'Intent motion',
      hint: 'Off: your animate() moves it',
      quick: true,
    },
    {
      kind: 'segmented',
      key: 'travel',
      label: 'Travel',
      hint: 'Where the swoosh goes',
      options: travels,
      quick: true,
    },
  ],
  Stage: MixedStage,
  tuning: {
    defaultTransition: 'snappy',
    shapes: 'Shapes the release',
    moments: () => ['start'],
    replay: (element, transition, sound) => pressReplay(element, transition, sound, 0.97),
  },
  code: (state) => {
    const options = trailingOptions(intentOptions(state));
    const needsAnimate = !flag(state, 'motion');
    const sonimateImports = needsAnimate ? 'animate, play' : 'play';
    return {
      react: `import { useIntent } from '@sonimate/react';
import { ${sonimateImports} } from 'sonimate';

export function SendButton() {
  const ref = useIntent<HTMLButtonElement>('press'${options});
  const send = (button: HTMLButtonElement) => {
${onSend(state, 'button', '    ')}
  };
  return (
    <button ref={ref} onClick={(event) => send(event.currentTarget)}>
      Send
    </button>
  );
}`,
      vue: `<script setup lang="ts">
import { useIntent } from '@sonimate/vue';
import { ${sonimateImports} } from 'sonimate';
import { useTemplateRef } from 'vue';

const button = useTemplateRef<HTMLButtonElement>('button');
useIntent(button, 'press'${options});
function send() {
  if (!button.value) return;
${onSend(state, 'button.value', '  ')}
}
</script>

<template>
  <button ref="button" @click="send">Send</button>
</template>`,
      svelte: `<script lang="ts">
  import { intent } from '@sonimate/svelte';
  import { ${sonimateImports} } from 'sonimate';

  function send(button: HTMLButtonElement) {
${onSend(state, 'button', '    ')}
  }
</script>

<button {@attach intent('press'${options})} onclick={(event) => send(event.currentTarget)}>
  Send
</button>`,
      solid: `import { intent } from '@sonimate/solid';
import { ${sonimateImports} } from 'sonimate';

export function SendButton() {
  const send = (button: HTMLButtonElement) => {
${onSend(state, 'button', '    ')}
  };
  return (
    <button ref={intent('press'${options})} onClick={(event) => send(event.currentTarget)}>
      Send
    </button>
  );
}`,
      html: `<button class="send">Send</button>

<script type="module">
  import { ${sonimateImports} } from 'sonimate';
  import { press } from 'sonimate/intents';

  const button = document.querySelector('.send');
  press(button${options});
  button.addEventListener('click', () => {
${onSend(state, 'button', '    ')}
  });
</script>`,
      js: `import { ${sonimateImports} } from 'sonimate';
import { press } from 'sonimate/intents';

const button = document.querySelector<HTMLButtonElement>('.send');
if (button) {
  press(button${options});
  button.addEventListener('click', () => {
${onSend(state, 'button', '    ')}
  });
}`,
    };
  },
};
