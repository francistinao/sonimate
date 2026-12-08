export interface OptionRow {
  name: string;
  type: string;
  defaultValue: string;
  description: string;
}

export type Framework = 'react' | 'vue' | 'svelte' | 'solid' | 'html' | 'js';

export interface Topic {
  id: string;
  title: string;
  summary: string;
  options: readonly OptionRow[];
  examples: Readonly<Partial<Record<Framework, string>>>;
  notes: readonly string[];
}

const sound = (cues: string): OptionRow => ({
  name: 'sound',
  type: 'boolean',
  defaultValue: 'true',
  description: `Plays ${cues}. Pass false to keep the motion silent.`,
});

const motion: OptionRow = {
  name: 'motion',
  type: 'boolean',
  defaultValue: 'true',
  description: 'Pass false to play only the sound, for elements another library already animates.',
};

const transition = (fallback: string): OptionRow => ({
  name: 'transition',
  type: "'smooth' | 'snappy' | 'bouncy' | SpringOptions | TweenOptions",
  defaultValue: fallback,
  description: 'Spring preset, custom spring ({ type: "spring", duration, bounce }) or tween.',
});

const autoScript = `<script type="module">
  import { init } from 'sonimate/auto';
  init();
</script>`;

export const topics: readonly Topic[] = [
  {
    id: 'press',
    title: 'Press',
    summary:
      'Makes any button feel pressed: it dips quickly on pointer down, springs back with your transition on release and clicks softly. Keyboard Enter and Space get the same feedback.',
    options: [
      {
        name: 'scale',
        type: 'number',
        defaultValue: '0.97',
        description: 'How far the element dips while held.',
      },
      transition("'snappy'"),
      sound('press on down and release on up'),
      motion,
    ],
    examples: {
      react: `import { useIntent } from '@sonimate/react';

export function SaveButton() {
  const ref = useIntent<HTMLButtonElement>('press');
  return <button ref={ref}>Save</button>;
}`,
      vue: `<script setup lang="ts">
import { vSonimate } from '@sonimate/vue';
</script>

<template>
  <button v-sonimate="'press'">Save</button>
</template>`,
      svelte: `<script lang="ts">
  import { intent } from '@sonimate/svelte';
</script>

<button {@attach intent('press')}>Save</button>`,
      solid: `import { intent } from '@sonimate/solid';

export const SaveButton = () => <button ref={intent('press')}>Save</button>;`,
      html: `<button data-sonimate="press" data-sonimate-scale="0.95">Save</button>

${autoScript}`,
      js: `import { press } from 'sonimate/intents';

const controls = press(button, { transition: 'bouncy' });
controls.dispose();`,
    },
    notes: [
      'The press-in is always quick; transition shapes the release.',
      "Stack it with hover (data-sonimate=\"press hover\" or ['press', 'hover']): it dips from the lifted state and returns to it.",
    ],
  },
  {
    id: 'toggle',
    title: 'Toggle',
    summary:
      'Slides a switch thumb with a spring and plays toggleOn or toggleOff. It follows aria-checked or checked, so any state library works.',
    options: [
      transition("'snappy'"),
      sound('toggleOn or toggleOff'),
      motion,
      {
        name: 'thumb',
        type: 'HTMLElement | string',
        defaultValue: '\'[data-part="thumb"]\'',
        description: 'The part that slides.',
      },
      {
        name: 'travel',
        type: 'string',
        defaultValue: 'measured',
        description: 'How far the thumb moves, as a CSS length.',
      },
    ],
    examples: {
      react: `const ref = useIntent<HTMLButtonElement>('toggle');
return (
  <button ref={ref} role="switch" aria-checked={on} onClick={() => setOn(!on)}>
    <span data-part="thumb" />
  </button>
);`,
      vue: `<button v-sonimate="'toggle'" role="switch" :aria-checked="on" @click="on = !on">
  <span data-part="thumb" />
</button>`,
      svelte: `<button {@attach intent('toggle')} role="switch" aria-checked={on} onclick={() => (on = !on)}>
  <span data-part="thumb"></span>
</button>`,
      solid: `<button ref={intent('toggle')} role="switch" aria-checked={String(on())} onClick={() => setOn(!on())}>
  <span data-part="thumb" />
</button>`,
      html: `<button data-sonimate="toggle" role="switch" aria-checked="false">
  <span data-part="thumb"></span>
</button>

${autoScript}`,
      js: `import { toggle } from 'sonimate/intents';

toggle(switchButton);
switchButton.setAttribute('aria-checked', 'true');`,
    },
    notes: [
      'Change aria-checked yourself; the intent reacts to it.',
      'In Solid, pass aria-checked as a string (String(on())); a boolean true renders an empty attribute.',
    ],
  },
  {
    id: 'open',
    title: 'Open & close',
    summary:
      'Scales and fades dialogs, sheets and popovers in and out with open and close sounds. It follows the dialog open attribute, the popover toggle event and hidden.',
    options: [
      transition("'smooth' in, 'snappy' out"),
      sound('open on show and close on hide'),
      motion,
    ],
    examples: {
      react: `const sheet = useIntent<HTMLDialogElement>('open');
return (
  <>
    <button onClick={() => sheet.show()}>Share</button>
    <dialog ref={sheet}>
      <button onClick={() => sheet.hide()}>Done</button>
    </dialog>
  </>
);`,
      vue: `<script setup lang="ts">
import { useIntent } from '@sonimate/vue';
import { useTemplateRef } from 'vue';

const sheet = useIntent(useTemplateRef('sheet'), 'open');
</script>

<template>
  <button @click="sheet.show()">Share</button>
  <dialog ref="sheet"><button @click="sheet.hide()">Done</button></dialog>
</template>`,
      svelte: `<script lang="ts">
  import { intent } from '@sonimate/svelte';
  const sheet = intent('open');
</script>

<button onclick={() => sheet.show()}>Share</button>
<dialog {@attach sheet}>
  <button onclick={() => sheet.hide()}>Done</button>
</dialog>`,
      solid: `const sheet = intent('open');
return (
  <>
    <button onClick={() => sheet.show()}>Share</button>
    <dialog ref={sheet}>
      <button onClick={() => sheet.hide()}>Done</button>
    </dialog>
  </>
);`,
      html: `<button onclick="share.showModal()">Share</button>
<dialog id="share" data-sonimate="open">
  <button onclick="share.close()">Done</button>
</dialog>

${autoScript}`,
      js: `import { open } from 'sonimate/intents';

const sheet = open(dialog);
await sheet.show();
await sheet.hide();`,
    },
    notes: ['Call show() and hide() instead of showModal() and close() to get the exit animation.'],
  },
  {
    id: 'notify',
    title: 'Notify',
    summary: 'Brings a toast in with a soft chime and takes it away quietly.',
    options: [transition("'snappy'"), sound('notify when it appears'), motion],
    examples: {
      react: `const toast = useIntent<HTMLOutputElement>('notify');
const send = () => {
  toast.show();
  setTimeout(() => toast.hide(), 2600);
};
return <output ref={toast} hidden>Message sent</output>;`,
      vue: `const toast = useIntent(useTemplateRef('toast'), 'notify');`,
      svelte: `<script lang="ts">
  const toast = intent('notify');
</script>

<output {@attach toast} hidden>Message sent</output>`,
      solid: `const toast = intent('notify');
return <output ref={toast} hidden>Message sent</output>;`,
      js: `import { notify } from 'sonimate/intents';

const toast = notify(output);
await toast.show();`,
    },
    notes: ['Start the toast with the hidden attribute.'],
  },
  {
    id: 'success-error',
    title: 'Success & error',
    summary:
      'success pops with a bouncy spring and a bright chime; error shakes with a low knock. error also plays by itself when aria-invalid becomes "true".',
    options: [
      transition("'bouncy' for success, a 0.36 s tween for error"),
      sound('success or error'),
      motion,
    ],
    examples: {
      react: `const field = useIntent<HTMLInputElement>('error');
const badge = useIntent<HTMLSpanElement>('success');
return (
  <>
    <input ref={field} aria-invalid={invalid} />
    <span ref={badge}>Saved</span>
  </>
);`,
      vue: `<input v-sonimate="'error'" :aria-invalid="invalid" />`,
      svelte: `<input {@attach intent('error')} aria-invalid={invalid} />`,
      solid: `<input ref={intent('error')} aria-invalid={String(invalid())} />`,
      html: `<input data-sonimate="error" aria-invalid="false" />

${autoScript}`,
      js: `import { error, success } from 'sonimate/intents';

await success(badge).play();
await error(input).play();`,
    },
    notes: ['Use play() for success; for error, setting aria-invalid="true" is enough.'],
  },
  {
    id: 'swipe',
    title: 'Swipe',
    summary:
      'Swipe a row to reveal an action, or past the threshold to send it flying. Fires a bubbling sonimate:swipe event with the direction.',
    options: [
      {
        name: 'axis',
        type: "'x' | 'y'",
        defaultValue: "'x'",
        description: 'The axis the row moves on.',
      },
      {
        name: 'directions',
        type: "Array<'left' | 'right' | 'up' | 'down'>",
        defaultValue: 'both sides of the axis',
        description: 'Which ways count as a swipe.',
      },
      {
        name: 'threshold',
        type: 'number',
        defaultValue: '0.4',
        description: 'Share of the width to drag before it commits.',
      },
      {
        name: 'flickVelocity',
        type: 'number',
        defaultValue: '800',
        description: 'Pixels per second that commit a quick flick.',
      },
      {
        name: 'reveal',
        type: 'number',
        defaultValue: 'none',
        description: 'Rest open at this many pixels instead of flying off.',
      },
      {
        name: 'onSwipe',
        type: '(direction) => void',
        defaultValue: 'none',
        description: 'Called after the fly-off. A bubbling sonimate:swipe event fires too.',
      },
      sound('swipe, plus detent when a row opens'),
      motion,
    ],
    examples: {
      react: `const ref = useIntent<HTMLDivElement>('swipe', { directions: ['left'], reveal: 72, onSwipe: remove });
return <div ref={ref}>Weekly report</div>;`,
      vue: `<div v-sonimate="{ intent: 'swipe', directions: ['left'], reveal: 72 }" @sonimate:swipe="remove">
  Weekly report
</div>`,
      svelte: `<div {@attach intent('swipe', { directions: ['left'], reveal: 72, onSwipe: remove })}>Weekly report</div>`,
      solid: `<div ref={intent('swipe', { directions: ['left'], reveal: 72, onSwipe: remove })}>Weekly report</div>`,
      html: `<li data-sonimate="swipe" data-sonimate-directions="left" data-sonimate-reveal="72">Weekly report</li>

${autoScript}
<script>
  addEventListener('sonimate:swipe', (event) => event.target.remove());
</script>`,
      js: `import { swipe } from 'sonimate/intents';

swipe(row, { directions: ['left'], onSwipe: () => row.remove() });`,
    },
    notes: [
      'Put the action button behind the swiped element, inside a container with overflow: hidden.',
      'Give the element touch-action: pan-y so vertical scrolling still works.',
    ],
  },
  {
    id: 'drag',
    title: 'Drag',
    summary:
      'Drag with momentum, snap points and rubber-band edges, with friction you can hear, a detent at each snap point and a drop on settle.',
    options: [
      {
        name: 'axis',
        type: "'x' | 'y'",
        defaultValue: 'both',
        description: 'Lock movement to one axis.',
      },
      {
        name: 'bounds',
        type: '{ left?, right?, top?, bottom? }',
        defaultValue: 'none',
        description: 'Limits in pixels from the start position.',
      },
      {
        name: 'elastic',
        type: 'boolean',
        defaultValue: 'true',
        description: 'Rubber-band past the bounds, with a stretch sound.',
      },
      {
        name: 'momentum',
        type: 'boolean',
        defaultValue: 'true',
        description: 'Keep gliding after release.',
      },
      {
        name: 'snap',
        type: '{ x?: number[]; y?: number[] }',
        defaultValue: 'none',
        description: 'Points to settle on. Each crossing plays a detent.',
      },
      {
        name: 'reducedMotion',
        type: "'user' | 'always' | 'never'",
        defaultValue: "'user'",
        description: 'Follow the system setting, or force it.',
      },
      {
        name: 'onStart / onMove / onEnd / onSettle',
        type: '(state) => void',
        defaultValue: 'none',
        description: 'Gesture callbacks with position and velocity.',
      },
      sound('friction while moving and drop on settle'),
    ],
    examples: {
      react: `const ref = useIntent<HTMLDivElement>('drag', {
  axis: 'x',
  bounds: { left: 0, right: 300 },
  snap: { x: [0, 150, 300] },
});
return <div ref={ref} className="knob" />;`,
      vue: `<div v-sonimate="{ intent: 'drag', axis: 'x', bounds: { left: 0, right: 300 }, snap: { x: [0, 150, 300] } }" />`,
      svelte: `<div class="knob" {@attach intent('drag', { axis: 'x', bounds: { left: 0, right: 300 } })}></div>`,
      solid: `<div class="knob" ref={intent('drag', { axis: 'x', bounds: { left: 0, right: 300 } })} />`,
      js: `import { drag } from 'sonimate/intents';

drag(knob, { axis: 'x', bounds: { left: 0, right: 300 } });`,
    },
    notes: [
      'Give the element touch-action: none.',
      'drag has no motion option; it always moves the element.',
    ],
  },
  {
    id: 'pull',
    title: 'Pull to refresh',
    summary:
      'Pull a scroll container down past the threshold, hear the detent, and it holds open until the refresh finishes. Fires a bubbling sonimate:refresh event with waitUntil(promise).',
    options: [
      {
        name: 'threshold',
        type: 'number',
        defaultValue: '64',
        description: 'Pixels to pull before it refreshes.',
      },
      {
        name: 'onRefresh',
        type: '() => Promise<void>',
        defaultValue: 'none',
        description: 'Held open until the promise settles.',
      },
      sound('detent at the threshold and drop on release'),
      motion,
    ],
    examples: {
      react: `const ref = useIntent<HTMLDivElement>('pull', { onRefresh: reload });
return (
  <div ref={ref} style={{ overflow: 'auto' }}>
    <ul>{items}</ul>
  </div>
);`,
      svelte: `<div {@attach intent('pull', { onRefresh: reload })} style="overflow: auto">
  <ul>...</ul>
</div>`,
      solid: `<div ref={intent('pull', { onRefresh: reload })} style={{ overflow: 'auto' }}>
  <ul>{items()}</ul>
</div>`,
      html: `<div data-sonimate="pull" style="overflow: auto">
  <ul>...</ul>
</div>

${autoScript}
<script>
  addEventListener('sonimate:refresh', (event) => event.detail.waitUntil(reload()));
</script>`,
      js: `import { pull } from 'sonimate/intents';

pull(inbox, { onRefresh: () => fetchMessages() });`,
    },
    notes: ['The first element child is what moves down; wrap the content in one element.'],
  },
  {
    id: 'enter',
    title: 'List entrance',
    summary:
      'Reveals list items in order when the list scrolls into view, with a thinned cluster of ticks.',
    options: [
      {
        name: 'selector',
        type: 'string',
        defaultValue: 'direct children',
        description: 'Which children to reveal.',
      },
      {
        name: 'stagger',
        type: 'number',
        defaultValue: '0.04',
        description: 'Seconds between items.',
      },
      transition("'smooth'"),
      sound('a thinned cluster of ticks'),
      motion,
    ],
    examples: {
      react: `const ref = useIntent<HTMLUListElement>('enter', { stagger: 0.05 });
return <ul ref={ref}>{rows}</ul>;`,
      vue: `<ul v-sonimate="{ intent: 'enter', stagger: 0.05 }"><li v-for="row in rows" :key="row.id">{{ row.name }}</li></ul>`,
      svelte: `<ul {@attach intent('enter', { stagger: 0.05 })}>
  {#each rows as row (row.id)}<li>{row.name}</li>{/each}
</ul>`,
      solid: `<ul ref={intent('enter', { stagger: 0.05 })}>
  <For each={rows()}>{(row) => <li>{row.name}</li>}</For>
</ul>`,
      js: `import { enter } from 'sonimate/intents';

enter(list, { stagger: 0.05 });`,
    },
    notes: [],
  },
  {
    id: 'hover',
    title: 'Hover',
    summary:
      'Lifts and slightly scales an element under a mouse or pen, and with tilt leans it toward the pointer. Touch is ignored. Stacks with press, so a released button returns to its lifted state.',
    options: [
      {
        name: 'lift',
        type: 'number',
        defaultValue: '2',
        description: 'Pixels the element rises.',
      },
      {
        name: 'scale',
        type: 'number',
        defaultValue: '1.02',
        description:
          'Scale while hovered. With press on the same element it also sets the press dip.',
      },
      {
        name: 'tilt',
        type: 'number',
        defaultValue: '0',
        description: 'Largest lean toward the pointer in degrees; 0 turns it off.',
      },
      transition("'snappy'"),
      {
        name: 'sound',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Pass true to play the quiet hover cue on enter.',
      },
      motion,
    ],
    examples: {
      react: `const ref = useIntent<HTMLButtonElement>(['press', 'hover']);
return <button ref={ref}>Save</button>;`,
      vue: `<button v-sonimate="'press hover'">Save</button>
<a v-sonimate="{ intent: 'hover', tilt: 6 }" class="card">Pricing</a>`,
      svelte: `<button {@attach intent(['press', 'hover'])}>Save</button>`,
      solid: `<a class="card" ref={intent('hover', { tilt: 6 })}>Pricing</a>`,
      html: `<a class="card" data-sonimate="press hover" data-sonimate-lift="4" data-sonimate-tilt="6">Pricing</a>

${autoScript}`,
      js: `import { attachIntent } from 'sonimate/intents';

attachIntent(['press', 'hover'], card, { tilt: 6 });`,
    },
    notes: [
      'Tilt needs perspective on a parent, such as perspective: 800px.',
      'Under reduced motion hover does nothing.',
    ],
  },
  {
    id: 'focus',
    title: 'Focus',
    summary:
      'Springs the CSS variable --sonimate-focus from 0 to 1, with a little overshoot, when an element gets keyboard focus (:focus-visible), and back on blur. You draw the ring with it.',
    options: [
      transition("'bouncy'"),
      {
        name: 'sound',
        type: 'boolean',
        defaultValue: 'false',
        description: 'Pass true to play tick on keyboard focus.',
      },
      motion,
    ],
    examples: {
      react: `const ref = useIntent<HTMLInputElement>('focus');
return <input ref={ref} className="field" />;`,
      vue: `<input v-sonimate="'focus'" class="field" />`,
      svelte: `<input {@attach intent('focus')} class="field" />`,
      solid: `<input ref={intent('focus')} class="field" />`,
      html: `<input data-sonimate="focus" class="field" />
<style>
  .field { outline: calc(var(--sonimate-focus, 0) * 3px) solid royalblue; }
</style>

${autoScript}`,
      js: `import { focus } from 'sonimate/intents';

focus(input);`,
    },
    notes: ['Pointer focus is ignored.', 'Under reduced motion the variable jumps to its value.'],
  },
  {
    id: 'progress',
    title: 'Progress',
    summary:
      'Follows aria-valuenow and aria-valuemax on role="progressbar", or a <progress> element. Springs --sonimate-progress (0 to 1) and the scale of a [data-part="fill"] child, and chimes complete when it reaches the end.',
    options: [transition("'smooth'"), sound('complete when it reaches the maximum'), motion],
    examples: {
      react: `const ref = useIntent<HTMLDivElement>('progress');
return (
  <div ref={ref} role="progressbar" aria-valuenow={done} aria-valuemax={total}>
    <div data-part="fill" />
  </div>
);`,
      vue: `<div v-sonimate="'progress'" role="progressbar" :aria-valuenow="done" aria-valuemax="100">
  <div data-part="fill" />
</div>`,
      svelte: `<div {@attach intent('progress')} role="progressbar" aria-valuenow={done} aria-valuemax="100">
  <div data-part="fill"></div>
</div>`,
      solid: `<div ref={intent('progress')} role="progressbar" aria-valuenow={done()} aria-valuemax="100">
  <div data-part="fill" />
</div>`,
      html: `<progress data-sonimate="progress" value="0" max="100"></progress>

${autoScript}`,
      js: `import { progress } from 'sonimate/intents';

progress(bar);
bar.setAttribute('aria-valuenow', '60');`,
    },
    notes: [
      'A missing or zero aria-valuemax counts as 100; values clamp to 0 to 1.',
      'Give the fill transform-origin: left.',
      'complete plays once per arrival at the maximum.',
    ],
  },
  {
    id: 'count',
    title: 'Count',
    summary:
      'Counts the text of an element from its old number to a new one, with soft ticks that rise in pitch. Change data-value or call set(n).',
    options: [
      {
        name: 'format',
        type: 'Intl.NumberFormatOptions',
        defaultValue: 'locale default',
        description: 'How the number is written, such as { style: "currency", currency: "PHP" }.',
      },
      {
        name: 'duration',
        type: 'number',
        defaultValue: '0.8',
        description: 'Seconds to count.',
      },
      sound('thinned count ticks that rise in pitch'),
    ],
    examples: {
      react: `const ref = useIntent<HTMLSpanElement>('count', { format: { maximumFractionDigits: 0 } });
return <span ref={ref} data-value={total}>0</span>;`,
      vue: `<span v-sonimate="{ intent: 'count', format: { style: 'percent' } }" :data-value="share">0</span>`,
      svelte: `<span {@attach intent('count')} data-value={total}>0</span>`,
      solid: `<span ref={intent('count')} data-value={total()}>0</span>`,
      html: `<span data-sonimate="count" data-sonimate-format="currency:PHP" data-value="1200">0</span>

${autoScript}`,
      js: `import { count } from 'sonimate/intents';

const total = count(label, { format: { maximumFractionDigits: 0 } });
await total.set(1200);`,
    },
    notes: [
      'Non-numeric values are ignored.',
      'Under reduced motion it sets the final text at once.',
    ],
  },
  {
    id: 'loading',
    title: 'Loading',
    summary:
      'While aria-busy="true", gently pulses the element and loops --sonimate-loading from 0 to 1 and back for shimmer styles. Settles back when it is no longer busy. Silent.',
    options: [motion],
    examples: {
      react: `const ref = useIntent<HTMLDivElement>('loading');
return <div ref={ref} aria-busy={pending}>{content}</div>;`,
      vue: `<div v-sonimate="'loading'" :aria-busy="pending">...</div>`,
      svelte: `<div {@attach intent('loading')} aria-busy={pending}>...</div>`,
      solid: `<div ref={intent('loading')} aria-busy={String(pending())}>...</div>`,
      html: `<div data-sonimate="loading" aria-busy="true">Loading report</div>

${autoScript}`,
      js: `import { loading } from 'sonimate/intents';

loading(panel);
panel.setAttribute('aria-busy', 'true');`,
    },
    notes: ['Under reduced motion it stays still.'],
  },
  {
    id: 'typing',
    title: 'Typing',
    summary:
      'Bounces the direct children of an element (the dots of a typing indicator) in turn while the element is not hidden. Silent.',
    options: [
      {
        name: 'stagger',
        type: 'number',
        defaultValue: '0.15',
        description: 'Seconds between dots.',
      },
      motion,
    ],
    examples: {
      react: `const ref = useIntent<HTMLDivElement>('typing');
return (
  <div ref={ref} hidden={!typing}>
    <span /><span /><span />
  </div>
);`,
      vue: `<div v-sonimate="'typing'" :hidden="!typing"><span /><span /><span /></div>`,
      svelte: `<div {@attach intent('typing')} hidden={!typing}><span></span><span></span><span></span></div>`,
      solid: `<div ref={intent('typing')} hidden={!typing()}><span /><span /><span /></div>`,
      html: `<div data-sonimate="typing" data-sonimate-stagger="0.2"><span></span><span></span><span></span></div>

${autoScript}`,
      js: `import { typing } from 'sonimate/intents';

typing(dots, { stagger: 0.2 });`,
    },
    notes: ['Give the dots display: inline-block.', 'Under reduced motion it stays still.'],
  },
  {
    id: 'scroll',
    title: 'Scroll',
    summary:
      'Scrubs motion with the scroll position. Presets: parallax, fade (the default) and progress. For your own keyframes, call scroll() from sonimate/scroll.',
    options: [
      {
        name: 'preset',
        type: "'parallax' | 'fade' | 'progress'",
        defaultValue: "'fade'",
        description:
          'parallax drifts the element as it crosses the viewport; fade fades and scales it in and out; progress tracks the whole page in --sonimate-scroll and a [data-part="fill"] child.',
      },
      {
        name: 'speed',
        type: 'number',
        defaultValue: '0.2',
        description: 'Parallax travel: speed × 100 pixels each way.',
      },
      motion,
    ],
    examples: {
      react: `const ref = useIntent<HTMLImageElement>('scroll', { preset: 'parallax', speed: 0.3 });
return <img ref={ref} src={hero} alt="" />;`,
      vue: `<img v-sonimate="{ intent: 'scroll', preset: 'parallax' }" :src="hero" alt="" />`,
      svelte: `<section {@attach intent('scroll')}>...</section>`,
      solid: `<div ref={intent('scroll', { preset: 'progress' })}><div data-part="fill" /></div>`,
      html: `<img data-sonimate="scroll" data-sonimate-preset="parallax" data-sonimate-speed="0.3" src="hero.jpg" alt="" />

${autoScript}`,
      js: `import { scroll } from 'sonimate/scroll';

scroll(hero, { opacity: [1, 0], scale: [1, 0.9] }, { range: 'enter-exit' });`,
    },
    notes: [
      'scroll() options: source (a scroll container, default the page), axis (x or y) and range (enter-exit or start-end).',
      'Under reduced motion parallax and fade are off; progress keeps working.',
    ],
  },
  {
    id: 'snap',
    title: 'Snap',
    summary:
      'Plays a detent once each time a scroll-snap container settles on a different item. Never sounds during the scroll itself.',
    options: [sound('detent when it settles on a new item')],
    examples: {
      react: `const ref = useIntent<HTMLDivElement>('snap');
return <div ref={ref} className="carousel">{slides}</div>;`,
      vue: `<div v-sonimate="'snap'" class="carousel">...</div>`,
      svelte: `<div {@attach intent('snap')} class="carousel">...</div>`,
      solid: `<div ref={intent('snap')} class="carousel">...</div>`,
      html: `<div data-sonimate="snap" style="overflow-x: auto; scroll-snap-type: x mandatory">...</div>

${autoScript}`,
      js: `import { snap } from 'sonimate/intents';

snap(carousel);`,
    },
    notes: ['It still plays under reduced motion.'],
  },
  {
    id: 'effects',
    title: 'Effects',
    summary:
      'Ready-made enter, exit and attention effects from sonimate/effects, each with a matching sound. Run one with runEffect or attach it with the effect intent.',
    options: [
      {
        name: 'delay',
        type: 'number',
        defaultValue: '0',
        description: 'Seconds before the effect starts.',
      },
      {
        name: 'trigger',
        type: "'click' | 'hover' | 'in-view' | 'mount' | 'manual'",
        defaultValue: 'by kind',
        description: 'For the effect intent: when it runs.',
      },
      sound('the effect’s own cue'),
      motion,
    ],
    examples: {
      react: `import { useIntent } from '@sonimate/react';
import { popIn } from 'sonimate/effects';

const ref = useIntent<HTMLDivElement>('effect', { effect: popIn, trigger: 'in-view' });`,
      vue: `<div v-sonimate="{ intent: 'effect', effect: pulse }" />`,
      svelte: `<script lang="ts">
  import { enter, exit } from '@sonimate/svelte';
  import { fallAway, popIn } from 'sonimate/effects';
</script>

{#if shown}
  <div in:enter={popIn} out:exit={fallAway}>Saved</div>
{/if}`,
      solid: `import { Presence } from '@sonimate/solid';
import { fallAway, popIn } from 'sonimate/effects';

<Presence enter={popIn} exit={fallAway}>
  <Show when={shown()}><div>Saved</div></Show>
</Presence>`,
      html: `<div data-sonimate="effect" data-sonimate-effect="nudge" data-sonimate-trigger="hover"></div>

${autoScript}`,
      js: `import { fallAway, runEffect } from 'sonimate/effects';

await runEffect(card, fallAway).finished;`,
    },
    notes: ['Call list_effects for every effect name.'],
  },
  {
    id: 'sounds',
    title: 'Sounds & cues',
    summary:
      'Every sound is generated in code. play(cue, options) plays any cue on its own, panned to an element or swept across the stereo field.',
    options: [
      {
        name: 'element',
        type: 'Element',
        defaultValue: 'none',
        description: 'Pans the sound to where the element sits on screen.',
      },
      {
        name: 'travel',
        type: "'left' | 'right' | 'up' | 'down'",
        defaultValue: 'none',
        description: 'Sweeps the sound across the stereo field.',
      },
      {
        name: 'gainDb',
        type: 'number',
        defaultValue: '0',
        description: 'Louder or softer, in decibels.',
      },
      { name: 'pitch', type: 'number', defaultValue: '1', description: 'Pitch multiplier.' },
    ],
    examples: {
      js: `import { configureAudio, play } from 'sonimate';

configureAudio({ volume: 0.8, categories: { motion: 0.6 } });
play('swoosh', { element: card, travel: 'left' });`,
    },
    notes: [
      'Call configureAudio() once at startup; it unlocks audio on the first gesture.',
      'Call list_cues for every cue name and its category.',
    ],
  },
  {
    id: 'palettes',
    title: 'Palettes',
    summary:
      'Two generated sound palettes with the same cue names and categories: soft (the default, warm wood and plastic) and crisp (brighter glass, metal and ticks with shorter tails). Switch at runtime.',
    options: [],
    examples: {
      js: `import { configureAudio, crisp } from 'sonimate';

configureAudio({ palette: crisp });`,
    },
    notes: [
      'Switching palettes clears the rendered sound cache; each cue renders again on its next play.',
      'A palette can override the engine materials with its materials field.',
    ],
  },
  {
    id: 'easings',
    title: 'Easings & springs',
    summary:
      'Thirty named easing curves for tweens, plus spring presets smooth, snappy and bouncy and custom springs.',
    options: [],
    examples: {
      js: `import { animate, easeOutBack } from 'sonimate';

animate(dot, { translate: '200px 0px' }, { transition: { type: 'tween', duration: 0.6, ease: easeOutBack } });
animate(card, { scale: 1.05 }, { transition: { type: 'spring', duration: 0.4, bounce: 0.3 } });`,
    },
    notes: [
      'Call list_easings for every curve name.',
      'Animate translate, scale and rotate as separate CSS properties, not x or y.',
    ],
  },
  {
    id: 'page-transitions',
    title: 'Page transitions',
    summary:
      'viewTransition(update, options) animates route changes with the View Transitions API and plays a sound for each style. Without the API it falls back to a short fade.',
    options: [
      {
        name: 'style',
        type: "'crossfade' | 'push' | 'pop' | 'zoom' | 'cover' | 'reveal'",
        defaultValue: "'crossfade'",
        description: 'How the old page leaves and the new one arrives.',
      },
      {
        name: 'sound',
        type: 'CueName | false',
        defaultValue: 'by style',
        description: 'Swoosh, whoosh or swish to match the style.',
      },
      {
        name: 'from',
        type: 'Element',
        defaultValue: 'none',
        description: 'Where zoom grows from and where the sound pans.',
      },
      motion,
    ],
    examples: {
      react: `import { flushSync } from 'react-dom';
import { viewTransition } from 'sonimate';

viewTransition(() => flushSync(() => navigate('/settings')), { style: 'push' });`,
      vue: `viewTransition(async () => {
  await router.push('/settings');
  await nextTick();
}, { style: 'push' });`,
      svelte: `import { tick } from 'svelte';

viewTransition(async () => {
  page = 'settings';
  await tick();
}, { style: 'push' });`,
      solid: `import { flush } from 'solid-js';

viewTransition(() => {
  setPage('settings');
  flush();
}, { style: 'push' });`,
      js: `import { viewTransition } from 'sonimate';

await viewTransition(() => renderPage('settings'), { style: 'zoom', from: tile });`,
    },
    notes: [
      'The update must change the DOM synchronously (flushSync in React) or return a promise that resolves after it has.',
    ],
  },
];

export const setupGuides: Readonly<Record<Framework, { install: string; code: string }>> = {
  react: {
    install: 'pnpm add sonimate @sonimate/react',
    code: `import { configureAudio } from 'sonimate';

configureAudio();`,
  },
  vue: {
    install: 'pnpm add sonimate @sonimate/vue',
    code: `import { configureAudio } from 'sonimate';
import { vSonimate } from '@sonimate/vue';

configureAudio();
app.directive('sonimate', vSonimate);`,
  },
  svelte: {
    install: 'pnpm add sonimate @sonimate/svelte',
    code: `<script lang="ts">
  import { configureAudio } from 'sonimate';
  import { intent } from '@sonimate/svelte';

  configureAudio();
</script>

<button {@attach intent('press')}>Save</button>`,
  },
  solid: {
    install: 'pnpm add sonimate @sonimate/solid',
    code: `import { configureAudio } from 'sonimate';
import { intent } from '@sonimate/solid';

configureAudio();

export const SaveButton = () => <button ref={intent('press')}>Save</button>;`,
  },
  html: {
    install: 'pnpm add sonimate',
    code: autoScript,
  },
  js: {
    install: 'pnpm add sonimate',
    code: `import { configureAudio } from 'sonimate';

configureAudio();`,
  },
};

export const attributes: readonly (readonly [string, string])[] = [
  [
    'data-sonimate',
    'The intent: press, toggle, open, notify, success, error, drag, swipe, pull, enter, icon, effect, hover, focus, progress, count, loading, typing, scroll, snap. Space-separate names to stack them, such as "press hover".',
  ],
  ['data-sonimate-transition', 'smooth, snappy or bouncy.'],
  [
    'data-sonimate-sound',
    'false to silence the element; true to turn on the opt-in hover and focus sounds.',
  ],
  ['data-sonimate-motion', 'false to keep only the sound.'],
  ['data-sonimate-scale', 'How far a pressed element dips, such as 0.95.'],
  ['data-sonimate-effect', 'An effect name such as popIn, for the effect intent.'],
  ['data-sonimate-on', 'click, to run notify, success or effect when the element is clicked.'],
  ['data-sonimate-trigger', 'click, hover, in-view, mount or manual, for the effect intent.'],
  ['data-sonimate-axis', 'x or y, for drag and swipe.'],
  ['data-sonimate-directions', 'Space-separated: left right up down, for swipe.'],
  ['data-sonimate-reveal', 'Pixels a swiped row rests open at.'],
  ['data-sonimate-threshold', 'Swipe share (0 to 1) or pull distance in pixels.'],
  ['data-sonimate-lift', 'Pixels a hovered element rises.'],
  ['data-sonimate-tilt', 'Largest hover lean toward the pointer, in degrees.'],
  [
    'data-sonimate-format',
    'integer, decimal, percent or currency:<ISO code> (such as currency:PHP), for count.',
  ],
  ['data-sonimate-duration', 'Seconds a count takes.'],
  ['data-sonimate-stagger', 'Seconds between typing dots or list items.'],
  ['data-sonimate-preset', 'parallax, fade or progress, for the scroll intent.'],
  ['data-sonimate-speed', 'Parallax travel for the scroll intent, such as 0.3.'],
  ['data-value', 'The number a count element shows; change it to count to the new value.'],
];

export function topicById(id: string): Topic | undefined {
  return topics.find((topic) => topic.id === id);
}
