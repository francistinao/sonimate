import { useIntent } from '@sonimate/react';
import { trailingOptions } from '../lib/literal.ts';
import {
  feedbackAttributes,
  feedbackControls,
  feedbackInitial,
  feedbackOf,
  htmlAttributes,
  presetAttribute,
  printableTransition,
  transitionControls,
  transitionInitial,
  transitionOf,
} from './intent-options.ts';
import { autoScript } from './snippets.ts';
import type { Demo, DemoState } from './types.ts';

function OpenStage({ state }: { state: DemoState }) {
  const transition = transitionOf(state);
  const sheet = useIntent<HTMLDialogElement>('open', {
    ...(transition ? { transition } : {}),
    ...feedbackOf(state),
  });
  return (
    <>
      <button type="button" className="mac-button" onClick={() => void sheet.show()}>
        Share
      </button>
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
  initial: { ...transitionInitial, ...feedbackInitial },
  controls: [...transitionControls, ...feedbackControls],
  Stage: OpenStage,
  code: (state) => {
    const options = { transition: printableTransition(state), ...feedbackOf(state) };
    const plain = !(transitionOf(state) && !presetAttribute(state));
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
<dialog id="share" data-sonimate="open"${htmlAttributes({ transition: presetAttribute(state), ...feedbackAttributes(state) })}>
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
