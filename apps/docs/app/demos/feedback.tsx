import { useIntent } from '@sonimate/react';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { trailingOptions } from '../lib/literal.ts';
import { feedbackControls, feedbackInitial, feedbackOf } from './intent-options.ts';
import type { Demo, DemoState } from './types.ts';

function FeedbackStage({ state }: { state: DemoState }) {
  const options = feedbackOf(state);
  const badge = useIntent<HTMLSpanElement>('success', options);
  const field = useIntent<HTMLInputElement>('error', options);
  const [email, setEmail] = useState('');
  const [invalid, setInvalid] = useState(false);
  const submit = () => {
    const bad = !email.includes('@');
    setInvalid(bad);
    if (bad && invalid) void field.play();
    if (!bad) void badge.play();
  };
  return (
    <div className="flex w-full max-w-64 flex-col items-center gap-3">
      <span
        ref={badge}
        className="grid size-11 place-items-center rounded-full bg-[#34c759] text-white shadow-[0_6px_16px_rgb(52_199_89/0.35)]"
      >
        <Check size={22} strokeWidth={2.5} aria-hidden />
      </span>
      <input
        ref={field}
        value={email}
        aria-invalid={invalid}
        aria-label="Email"
        placeholder="you@example.com"
        onChange={(event) => setEmail(event.target.value)}
        className="w-full rounded-lg bg-raised px-3 py-2 text-[13px] shadow-[var(--shadow-raised)] outline-none aria-invalid:shadow-[0_0_0_2px_#ff3b30]"
      />
      <button type="button" className="mac-button" onClick={submit}>
        Subscribe
      </button>
    </div>
  );
}

export const feedbackDemo: Demo = {
  id: 'success-error',
  title: 'Success & error',
  tagline: 'A pop for yes, a shake for no.',
  initial: feedbackInitial,
  controls: feedbackControls,
  Stage: FeedbackStage,
  code: (state) => {
    const options = feedbackOf(state);
    return {
      react: `import { useIntent } from '@sonimate/react';
import { useState } from 'react';

export function Subscribe() {
  const field = useIntent<HTMLInputElement>('error'${trailingOptions(options)});
  const badge = useIntent<HTMLSpanElement>('success'${trailingOptions(options)});
  const [email, setEmail] = useState('');
  const [invalid, setInvalid] = useState(false);
  const submit = () => {
    const ok = email.includes('@');
    setInvalid(!ok);
    if (ok) badge.play();
  };
  return (
    <>
      <input ref={field} value={email} aria-invalid={invalid}
        onChange={(event) => setEmail(event.target.value)} />
      <button onClick={submit}>Subscribe</button>
      <span ref={badge}>Subscribed</span>
    </>
  );
}`,
      vue: `<script setup lang="ts">
import { vSonimate } from '@sonimate/vue';
import { ref } from 'vue';

const invalid = ref(false);
</script>

<template>
  <input v-sonimate="'error'" :aria-invalid="invalid" />
</template>`,
      svelte: `<script lang="ts">
  import { intent } from '@sonimate/svelte';

  const badge = intent('success'${trailingOptions(options)});
  let email = $state('');
  let invalid = $state(false);
  const submit = () => {
    invalid = !email.includes('@');
    if (!invalid) badge.play();
  };
</script>

<input {@attach intent('error'${trailingOptions(options)})} bind:value={email} aria-invalid={invalid} />
<button onclick={submit}>Subscribe</button>
<span {@attach badge}>Subscribed</span>`,
      solid: `import { createSignal } from 'solid-js';
import { intent } from '@sonimate/solid';

export function Subscribe() {
  const badge = intent('success'${trailingOptions(options)});
  const [email, setEmail] = createSignal('');
  const [invalid, setInvalid] = createSignal(false);
  const submit = () => {
    const ok = email().includes('@');
    setInvalid(!ok);
    if (ok) badge.play();
  };
  return (
    <>
      <input ref={intent('error'${trailingOptions(options)})} value={email()} aria-invalid={String(invalid())}
        onInput={(event) => setEmail(event.currentTarget.value)} />
      <button onClick={submit}>Subscribe</button>
      <span ref={badge}>Subscribed</span>
    </>
  );
}`,
      html: `<input name="email" data-sonimate="error" aria-invalid="false" />

<script type="module">
  import { init } from 'sonimate/auto';
  init();
  const input = document.querySelector('input');
  input.addEventListener('change', () => {
    input.setAttribute('aria-invalid', String(!input.value.includes('@')));
  });
</script>`,
      js: `import { error, success } from 'sonimate/intents';

const shake = error(input${trailingOptions(options)});
const pop = success(badge${trailingOptions(options)});

if (input.value.includes('@')) await pop.play();
else await shake.play();`,
    };
  },
};
