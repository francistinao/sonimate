import { useIntent } from '@sonimate/react';
import { trailingOptions } from '../lib/literal.ts';
import {
  feedbackAttributes,
  feedbackControls,
  feedbackInitial,
  feedbackOf,
  htmlAttributes,
  isCustomSpring,
  presetAttribute,
  printableTransition,
  transitionControls,
  transitionInitial,
  transitionOf,
} from './intent-options.ts';
import { openReplay } from './replays.ts';
import { autoScript } from './snippets.ts';
import { type Demo, type DemoState, text } from './types.ts';

function OpenStage({ state }: { state: DemoState }) {
  const sheet = useIntent<HTMLDialogElement>('open', {
    ...(text(state, 'transition') === 'smooth' ? {} : { transition: transitionOf(state) }),
    ...feedbackOf(state),
  });
  return (
    <>
      <div className="grid place-items-center [&>*]:[grid-area:1/1]">
        <button type="button" className="mac-button" onClick={() => void sheet.show()}>
          Share
        </button>
        <div data-replay aria-hidden="true" className="demo-dialog pointer-events-none opacity-0">
          <p className="m-0 font-semibold text-[15px]">Share “Roadmap”</p>
          <p className="mt-1 mb-4 text-ink-soft text-[13px]">
            Anyone with the link can view this file.
          </p>
          <span className="mac-button w-full justify-center">Done</span>
        </div>
      </div>
      <dialog ref={sheet} className="demo-dialog" aria-label="Share">
        <p className="m-0 font-semibold text-[15px]">Share “Roadmap”</p>
        <p className="mt-1 mb-4 text-ink-soft text-[13px]">
          Anyone with the link can view this file.
        </p>
        <button
          type="button"
          className="mac-button w-full justify-center"
          onClick={() => void sheet.hide()}
        >
          Done
        </button>
      </dialog>
    </>
  );
}

export const openDemo: Demo = {
  id: 'open',
  title: 'Open & close',
  tagline: 'Sheets, dialogs and popovers.',
  initial: { ...transitionInitial('smooth'), ...feedbackInitial },
  controls: [...transitionControls, ...feedbackControls],
  Stage: OpenStage,
  tuning: {
    defaultTransition: 'smooth',
    moments: () => ['start'],
    replay: (element, transition, sound) => openReplay(element, transition, sound),
  },
  code: (state) => {
    const options = { transition: printableTransition(state, 'smooth'), ...feedbackOf(state) };
    const plain = !isCustomSpring(state);
    return {
      react: `import { useIntent } from '@sonimate/react';

export function ShareSheet() {
  const sheet = useIntent<HTMLDialogElement>('open'${trailingOptions(options)});
  return (
    <>
      <button onClick={() => sheet.show()}>Share</button>
      <dialog ref={sheet}>
        <button onClick={() => sheet.hide()}>Done</button>
      </dialog>
    </>
  );
}`,
      vue: `<script setup lang="ts">
import { useIntent } from '@sonimate/vue';
import { useTemplateRef } from 'vue';

const sheet = useIntent(useTemplateRef('sheet'), 'open'${trailingOptions(options)});
</script>

<template>
  <button @click="sheet.show()">Share</button>
  <dialog ref="sheet">
    <button @click="sheet.hide()">Done</button>
  </dialog>
</template>`,
      svelte: `<script lang="ts">
  import { intent } from '@sonimate/svelte';

  const sheet = intent('open'${trailingOptions(options)});
</script>

<button onclick={() => sheet.show()}>Share</button>
<dialog {@attach sheet}>
  <button onclick={() => sheet.hide()}>Done</button>
</dialog>`,
      solid: `import { intent } from '@sonimate/solid';

export function ShareSheet() {
  const sheet = intent('open'${trailingOptions(options)});
  return (
    <>
      <button onClick={() => sheet.show()}>Share</button>
      <dialog ref={sheet}>
        <button onClick={() => sheet.hide()}>Done</button>
      </dialog>
    </>
  );
}`,
      html: plain
        ? `<button onclick="share.showModal()">Share</button>
<dialog id="share" data-sonimate="open"${htmlAttributes({ transition: presetAttribute(state, 'smooth'), ...feedbackAttributes(state) })}>
  <button onclick="share.close()">Done</button>
</dialog>

${autoScript}`
        : null,
      js: `import { open } from 'sonimate/intents';

const dialog = document.querySelector('dialog');
const sheet = dialog ? open(dialog${trailingOptions(options)}) : null;
await sheet?.show();`,
    };
  },
};
