import { useState } from 'react';
import { flushSync } from 'react-dom';
import { type PageStyle, viewTransition } from 'sonimate';
import { trailingOptions } from '../lib/literal.ts';
import { type Demo, type DemoState, flag, text } from './types.ts';

const pages = [
  { title: 'Overview', tone: 'from-[#5ac8fa] to-[#0a84ff]' },
  { title: 'Activity', tone: 'from-[#ff9f0a] to-[#ff375f]' },
  { title: 'Settings', tone: 'from-[#30d158] to-[#00c7be]' },
] as const;
const styles: readonly PageStyle[] = ['crossfade', 'push', 'pop', 'zoom', 'cover', 'reveal'];
const isPageStyle = (value: string): value is PageStyle =>
  (styles as readonly string[]).includes(value);

function optionsOf(state: DemoState) {
  const style = text(state, 'style');
  return {
    style: isPageStyle(style) ? style : 'crossfade',
    ...(flag(state, 'sound') ? {} : { sound: false as const }),
  };
}

function TransitionStage({ state }: { state: DemoState }) {
  const [index, setIndex] = useState(0);
  const page = pages[index % pages.length] ?? pages[0];
  const next = (from: HTMLElement) =>
    void viewTransition(() => flushSync(() => setIndex((value) => value + 1)), {
      ...optionsOf(state),
      from,
    });
  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className={`grid h-24 w-44 place-items-center rounded-2xl bg-gradient-to-br ${page.tone} font-semibold text-[15px] text-white`}
      >
        {page.title}
      </div>
      <button
        type="button"
        className="mac-button secondary"
        onClick={(event) => next(event.currentTarget)}
      >
        Next page
      </button>
    </div>
  );
}

export const transitionDemo: Demo = {
  id: 'page-transitions',
  title: 'Page transitions',
  tagline: 'Push, pop, zoom, cover and reveal, with the View Transitions API.',
  initial: { style: 'push', sound: true },
  controls: [
    { kind: 'select', key: 'style', label: 'Style', options: styles, quick: true },
    { kind: 'switch', key: 'sound', label: 'Sound', quick: true },
  ],
  Stage: TransitionStage,
  code: (state) => {
    const options = optionsOf(state);
    return {
      react: `import { flushSync } from 'react-dom';
import { viewTransition } from 'sonimate';

const go = (path: string) =>
  viewTransition(() => flushSync(() => navigate(path))${trailingOptions(options)});`,
      vue: `<script setup lang="ts">
import { nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { viewTransition } from 'sonimate';

const router = useRouter();
const go = (path: string) =>
  viewTransition(async () => {
    await router.push(path);
    await nextTick();
  }${trailingOptions(options)});
</script>`,
      svelte: `<script lang="ts">
  import { goto } from '$app/navigation';
  import { tick } from 'svelte';
  import { viewTransition } from 'sonimate';

  const go = (path: string) =>
    viewTransition(async () => {
      await goto(path);
      await tick();
    }${trailingOptions(options)});
</script>`,
      solid: `import { useNavigate } from '@solidjs/router';
import { flush } from 'solid-js';
import { viewTransition } from 'sonimate';

const navigate = useNavigate();
const go = (path: string) =>
  viewTransition(() => {
    navigate(path);
    flush();
  }${trailingOptions(options)});`,
      html: null,
      js: `import { viewTransition } from 'sonimate';

await viewTransition(() => renderPage('settings')${trailingOptions(options)});`,
    };
  },
};
