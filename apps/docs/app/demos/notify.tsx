import { useIntent } from '@sonimate/react';
import { useEffect, useRef } from 'react';
import { trailingOptions } from '../lib/literal.ts';
import { feedbackControls, feedbackInitial, feedbackOf } from './intent-options.ts';
import type { Demo, DemoState } from './types.ts';

const visibleMs = 2600;

function NotifyStage({ state }: { state: DemoState }) {
  const toast = useIntent<HTMLOutputElement>('notify', feedbackOf(state));
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = () => {
    void toast.show();
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void toast.hide(), visibleMs);
  };
  return (
    <div className="relative grid h-full w-full place-items-center">
      <button type="button" className="mac-button" onClick={show}>
        Send message
      </button>
      <output
        ref={toast}
        hidden
        className="toast-output absolute right-3 bottom-3 left-3 flex items-center gap-2 rounded-xl bg-raised px-3 py-2.5 text-[13px] shadow-[0_8px_30px_rgb(0_0_0/0.15),0_0_0_0.5px_var(--line)]"
      >
        <span className="size-2 rounded-full bg-[#34c759]" />
        Message sent to Ana
      </output>
    </div>
  );
}

export const notifyDemo: Demo = {
  id: 'notify',
  title: 'Notify',
  tagline: 'Toasts that arrive politely.',
  initial: feedbackInitial,
  controls: feedbackControls,
  Stage: NotifyStage,
  code: (state) => {
    const options = feedbackOf(state);
    return {
      react: `import { useIntent } from '@sonimate/react';

export function SentToast() {
  const toast = useIntent<HTMLOutputElement>('notify'${trailingOptions(options)});
  const send = () => {
    toast.show();
    setTimeout(() => toast.hide(), 2600);
  };
  return (
    <>
      <button onClick={send}>Send message</button>
      <output ref={toast} hidden>Message sent</output>
    </>
  );
}`,
      vue: `<script setup lang="ts">
import { useIntent } from '@sonimate/vue';
import { useTemplateRef } from 'vue';

const toast = useIntent(useTemplateRef('toast'), 'notify'${trailingOptions(options)});
const send = () => {
  toast.show();
  setTimeout(() => toast.hide(), 2600);
};
</script>

<template>
  <button @click="send">Send message</button>
  <output ref="toast" hidden>Message sent</output>
</template>`,
      svelte: `<script lang="ts">
  import { intent } from '@sonimate/svelte';

  const toast = intent('notify'${trailingOptions(options)});
  const send = () => {
    toast.show();
    setTimeout(() => toast.hide(), 2600);
  };
</script>

<button onclick={send}>Send message</button>
<output {@attach toast} hidden>Message sent</output>`,
      solid: `import { intent } from '@sonimate/solid';

export function SentToast() {
  const toast = intent('notify'${trailingOptions(options)});
  const send = () => {
    toast.show();
    setTimeout(() => toast.hide(), 2600);
  };
  return (
    <>
      <button onClick={send}>Send message</button>
      <output ref={toast} hidden>Message sent</output>
    </>
  );
}`,
      html: null,
      js: `import { notify } from 'sonimate/intents';

const output = document.querySelector('output');
const toast = output ? notify(output${trailingOptions(options)}) : null;
await toast?.show();
setTimeout(() => toast?.hide(), 2600);`,
    };
  },
};
