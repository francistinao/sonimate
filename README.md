<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-dark.svg" />
    <img src="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-light.svg" width="96" height="96" alt="Sonimate" />
  </picture>
</p>

<p align="center">
  <strong>Sonimate</strong>
</p>

<p align="center">
  <strong>macOS-style motion with short interface sounds that are generated in code and move with the element.</strong>
</p>

<p align="center">
  <a href="https://sonimate.francistinao.com"><img src="https://img.shields.io/badge/docs-sonimate.francistinao.com-111111" alt="Documentation" /></a>
  <a href="https://www.npmjs.com/package/sonimate"><img src="https://img.shields.io/npm/v/sonimate?color=0d99ff&label=npm" alt="npm version" /></a>
  <a href="https://github.com/francistinao/sonimate/blob/main/LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e" alt="MIT license" /></a>
</p>

---

## Introduction

Sonimate is a headless TypeScript motion library with sound built in. It ships no components and no styles. You give it your own elements, and it gives them motion and sound.

- **Intents** cover the common interactions in one line: `press(button)`, `toggle(switch)`, `open(dialog)`, `drag(knob)`, `enter(list)`, and more. Each one bundles the motion and the sound for that interaction.
- **The core** is underneath every intent. It has springs set by duration and bounce, the way SwiftUI sets them, and animations you can interrupt on any frame. Drags rubber-band at their edges and keep their momentum.
- **Sounds are generated in code.** They come from modal synthesis, so there are no audio files to download. Each sound is scheduled against its animation, varies slightly each time it plays, and pans left or right by where the element sits on screen.

It works in plain TypeScript, React 19, Vue 3.5, Svelte 5, Solid 2 and server-rendered HTML through `data-sonimate` attributes. If you only use motion, no audio code ends up in your bundle.

## Status

Version 0.1. The API can still change before 1.0.

## Install

```bash
npm i sonimate
npm i @sonimate/react
npm i @sonimate/vue
npm i @sonimate/svelte
npm i @sonimate/solid
```

`sonimate` re-exports `@sonimate/core` (motion) and `@sonimate/audio` (sound). The React, Vue, Svelte and Solid adapters list `sonimate` as a peer dependency.

## Quick start

```ts
import { configureAudio } from 'sonimate';
import { press, toggle } from 'sonimate/intents';

configureAudio({ volume: 0.8 });

press(document.querySelector('#save'));
toggle(document.querySelector('[role="switch"]'));
```

`configureAudio()` creates the shared audio engine and starts audio on the user's first click, tap or key press, as browsers require. Any sound requested before that is skipped, not queued. Every intent also calls `configureAudio()` for you unless you pass `sound: false`.

## Intents

| Intent | Use it on | Motion | Sound |
|---|---|---|---|
| `press` | Buttons, cards | Dips to 0.97 on pointer down and springs back on release. Enter and Space work too | `press`, `release` |
| `toggle` | `role="switch"` with `aria-checked`, or a checkbox | Slides the thumb (`[data-part="thumb"]` or the first child) | `toggleOn`, `toggleOff` |
| `open` | `<dialog>`, popovers, elements with `hidden` | Scales and fades in or out. `show()` / `hide()` | `open`, `close` |
| `notify` | Toasts | Slides and fades in or out. `show()` / `hide()` | `notify` |
| `success` | Confirmations | A small pop. `play()` | `success` |
| `error` | Fields | A short shake when `aria-invalid="true"` is set, or on `play()` | `error` |
| `drag` | Knobs, sheets, cards | Drag with axis lock, bounds, rubber-band edges, momentum and snap points | `friction` while moving, `detent` at each snap point, `stretch` when pulled past an edge, `drop` on settle |
| `swipe` | Cards, toasts, list rows | Swipe to dismiss, a fast flick, or swipe to reveal actions; springs back below the threshold | `swipe` panned in the swipe's direction, `release` on spring back, `detent` when a row stops open |
| `pull` | Scroll containers | Pull to refresh: the first child follows with a rubber band and holds open until the refresh settles | `detent` at the threshold, `drop` when it closes |
| `effect` | Anything | Runs a named effect from `sonimate/effects` on click, hover, scroll into view, mount, or `play()` | The effect's sounds |
| `enter` | Lists | Children fade and rise into view in a stagger | A thinned cluster of `tick`s |
| `icon` | SVG icons with `[data-part]` groups | Runs a choreography | The choreography's strikes |
| `hover` | Cards, buttons | Lifts and scales slightly under a mouse or pen; `tilt` leans it toward the pointer. Touch is ignored | `hover`, only with `sound: true` |
| `focus` | Fields, buttons | Springs `--sonimate-focus` from 0 to 1 on keyboard focus (`:focus-visible`), for the ring you draw | `tick`, only with `sound: true` |
| `progress` | `role="progressbar"` or `<progress>` | Follows `aria-valuenow` / `value`; springs `--sonimate-progress` and a `[data-part="fill"]` child | `complete` when it reaches the maximum |
| `count` | Numbers | Counts the text to `data-value` or `set(n)`, formatted with `Intl.NumberFormat` options | Thinned `count` ticks rising in pitch |
| `loading` | Anything with `aria-busy` | Pulses and loops `--sonimate-loading` while `aria-busy="true"` | None |
| `typing` | Typing indicators | Bounces the children in turn while the element is not `hidden` | None |
| `scroll` | Heroes, images, reading bars | `parallax`, `fade` or `progress` presets scrubbed by the scroll position | None |
| `snap` | Scroll-snap carousels | None; it listens for the scroll to settle | `detent` once per new item |

Intents stack: `attachIntent(['press', 'hover'], button)`, `useIntent(['press', 'hover'])` or `data-sonimate="press hover"`. A pressed button that is also hovered dips from its lifted state and returns to it.

Every intent returns controls with `dispose()`. The options every intent shares:

| Option | Effect |
|---|---|
| `transition` | `'smooth'`, `'snappy'`, `'bouncy'`, or a spring or tween object |
| `sound: false` | Motion only |
| `motion: false` | Sound only, for elements another library animates |

State intents follow the DOM state that already exists. `toggle` watches `aria-checked` and `checked`. `open` watches `<dialog open>`, popover toggles and `hidden`. `error` watches `aria-invalid`. Nothing sounds for the state an element starts in.

```ts
import { drag, enter, open } from 'sonimate/intents';

const sheet = open(document.querySelector('dialog'));
await sheet.show();

drag(knob, { axis: 'x', bounds: { left: 0, right: 240 }, snap: { x: [0, 80, 160, 240] } });

enter(list, { selector: 'li', stagger: 0.04 });
```

`swipe` and `pull` take their own options and announce what happened with DOM events:

```ts
import { pull, swipe } from 'sonimate/intents';

swipe(toast, {
  axis: 'x',
  directions: ['right'],
  threshold: 0.4,
  flickVelocity: 800,
  onSwipe: (direction) => toasts.remove(id),
});

swipe(row, { directions: ['left'], reveal: 72 });
row.addEventListener('sonimate:swipe', (event) => console.log(event.detail.direction));

pull(feed, { threshold: 64, onRefresh: () => reload() });
feed.addEventListener('sonimate:refresh', (event) => event.detail.waitUntil(reload()));
```

- `threshold` is a fraction of the element's width (or height on `axis: 'y'`). A flick faster than `flickVelocity` px/s dismisses even when it is short.
- Directions you leave out resist like a rubber band and never dismiss. With `reveal`, the first swipe stops open at that many pixels and a second swipe dismisses; swiping back closes it.
- `onSwipe` and `sonimate:swipe` fire after the card has flown off, so removing it from the DOM there is safe. `sonimate:swipe` and `sonimate:refresh` bubble, so one listener on a list covers every row.
- In HTML: `<li data-sonimate="swipe" data-sonimate-directions="left" data-sonimate-reveal="72">`, `<div data-sonimate="pull" data-sonimate-threshold="80">`. `data-sonimate-axis` and `data-sonimate-threshold` work for `swipe` too.
- `swipe` with `axis: 'x'` sets `touch-action: pan-y`, so the page still scrolls vertically under it.
- `pull` only starts while the container is scrolled to the top, sets `overscroll-behavior-y: contain` while it is attached, and moves the container's first element child.

## React

```tsx
import { Presence, useIntent } from '@sonimate/react';

function SaveButton() {
  const press = useIntent<HTMLButtonElement>('press');
  return <button ref={press} type="button">Save</button>;
}

function Sheet() {
  const sheet = useIntent<HTMLDialogElement>('open');
  return (
    <>
      <button type="button" onClick={() => sheet.show()}>Share</button>
      <dialog ref={sheet}>
        <button type="button" onClick={() => sheet.hide()}>Done</button>
      </dialog>
    </>
  );
}

function Tasks({ tasks }: { tasks: string[] }) {
  return (
    <ul>
      <Presence enter={{ opacity: 0, scale: 0.96 }} exit={{ opacity: 0, scale: 0.96 }} transition="snappy">
        {tasks.map((task) => <li key={task}>{task}</li>)}
      </Presence>
    </ul>
  );
}
```

- `useIntent(name, options)` returns a ref callback that also has `play()`, `show()` and `hide()`. When its options change, it detaches and attaches again.
- `<Presence>` keeps a removed keyed child on screen until its exit animation has played. A child that comes back during its exit animates back from where it is.
- `useAnimate()` returns `[ref, animate]` for one-off animations, and `useMotionValue(initial)` returns a motion value.

## Vue

```vue
<script setup lang="ts">
import { presenceHooks, useIntent, vSonimate } from '@sonimate/vue';
import { ref } from 'vue';

const dialog = ref<HTMLDialogElement | null>(null);
const sheet = useIntent(dialog, 'open');
const tasks = ref(['Write the brief']);
const hooks = presenceHooks({ enter: { opacity: 0 }, exit: { opacity: 0 }, transition: 'snappy' });
</script>

<template>
  <button v-sonimate="'press'" type="button" @click="sheet.show()">Share</button>
  <dialog ref="dialog"><button type="button" @click="sheet.hide()">Done</button></dialog>

  <div class="track">
    <div v-sonimate="{ intent: 'drag', axis: 'x', bounds: { left: 0, right: 300 }, snap: { x: [0, 150, 300] } }" />
  </div>

  <TransitionGroup tag="ul" :css="false" v-bind="hooks">
    <li v-for="task in tasks" :key="task">{{ task }}</li>
  </TransitionGroup>
</template>
```

## Svelte

Svelte 5.29 or later. `intent()` returns an attachment that also has `show()`, `hide()` and `play()`. `enter` and `exit` are transition functions for `in:` and `out:`.

```svelte
<script lang="ts">
  import { enter, exit, intent } from '@sonimate/svelte';

  const sheet = intent('open');
  let saved = $state(false);
</script>

<button {@attach intent(['press', 'hover'])} onclick={() => sheet.show()}>Share</button>
<dialog {@attach sheet}><button onclick={() => sheet.hide()}>Done</button></dialog>

{#if saved}
  <p in:enter={{ values: { opacity: 0 } }} out:exit={{ values: { opacity: 0 }, transition: 'snappy' }}>Saved</p>
{/if}
```

## Solid

Solid 2. `intent()` returns a ref that also has `show()`, `hide()` and `play()`, and cleans up with its owner. `<Presence>` keeps leaving children mounted until their exit finishes.

```tsx
import { Presence, intent } from '@sonimate/solid';
import { Show, createSignal } from 'solid-js';

export function Share() {
  const sheet = intent('open');
  const [saved, setSaved] = createSignal(false);
  return (
    <>
      <button ref={intent(['press', 'hover'])} onClick={() => sheet.show()}>Share</button>
      <dialog ref={sheet}><button onClick={() => sheet.hide()}>Done</button></dialog>
      <Presence exit={{ opacity: 0 }} transition="snappy">
        <Show when={saved()}><p>Saved</p></Show>
      </Presence>
    </>
  );
}
```

Solid 2 renders `aria-checked` and `aria-invalid` only from strings, so pass `String(value)`.

## Server-rendered HTML (Blade, Inertia, plain HTML)

```html
<button class="btn" data-sonimate="press">Save</button>
<button role="switch" aria-checked="false" data-sonimate="toggle"><span data-part="thumb"></span></button>
<dialog data-sonimate="open">…</dialog>
<ul data-sonimate="enter">…</ul>
<button data-sonimate="success" data-sonimate-on="click">Publish</button>

<script type="module">
  import { init } from 'sonimate/auto';
  init();
</script>
```

`init({ root, audio })` binds every `[data-sonimate]` element. It also binds elements added later and disposes elements that are removed, so it works with partial page reloads. It returns a function that stops it.

| Attribute | Effect |
|---|---|
| `data-sonimate` | One or more intent names, space-separated, such as `press` or `press hover` |
| `data-sonimate-transition` | `smooth`, `snappy` or `bouncy` |
| `data-sonimate-sound="false"` | Motion only |
| `data-sonimate-sound="true"` | Turns on the opt-in `hover` and `focus` sounds |
| `data-sonimate-lift`, `data-sonimate-tilt` | Hover rise in pixels and lean in degrees |
| `data-value`, `data-sonimate-format`, `data-sonimate-duration` | The number a `count` shows, `integer`, `decimal`, `percent` or `currency:PHP`, and seconds |
| `data-sonimate-stagger` | Seconds between `typing` dots |
| `data-sonimate-preset`, `data-sonimate-speed` | `scroll` preset and parallax travel |
| `data-sonimate-motion="false"` | Sound only |
| `data-sonimate-on="click"` | Runs `play()` or `show()` on click |

## Lists, layout and page transitions

```ts
import { animate, viewTransition } from 'sonimate';
import { flip, morph } from 'sonimate/layout';
import { sequence, stagger } from 'sonimate/sequence';

await viewTransition(() => router.go('/settings'));

flip(cards, () => grid.classList.toggle('compact'), { transition: 'snappy' });

morph(tiles, () => board.classList.toggle('list'));

await viewTransition(() => router.go('/inbox/42'), { style: 'push' });

const delay = stagger(0.05, { from: 'center' });
items.forEach((item, index) =>
  animate(item, { opacity: [0, 1] }, { delay: delay(index, items.length) }),
);

sequence([
  [title, { opacity: [0, 1] }, { transition: 'smooth' }],
  [subtitle, { opacity: [0, 1] }, { at: '-0.2' }],
]);
```

- `viewTransition` uses the View Transitions API when it is available. Otherwise, and under reduced motion, it crossfades.
- Pick a page style with `viewTransition(update, { style, from })`:

| `style` | Motion | Sound |
|---|---|---|
| `crossfade` (default) | The browser's crossfade | `open` |
| `push` | New page slides in from the right, old page drifts left | `swoosh` panned left |
| `pop` | The reverse of `push` | `swoosh` panned right |
| `zoom` | New page grows out of `from` (or `element`) | `whoosh` |
| `cover` | New page slides up over the old one | `swoosh` rising |
| `reveal` | Old page slides down to uncover the new one | `swish` |

- `flip` and `morph` accept an async `mutate` and then return a promise, so Vue can `await nextTick()` inside it.
- `morph(elements, mutate, options)` from `sonimate/layout` is `flip` with a `swish`. Pass `sound: false` to keep it quiet or `motion: false` to only run `mutate`.
- `sonimate/presence` exports `enterElement` and `exitElement`.
- `sonimate/in-view` exports `inView`, which runs a callback when an element scrolls into view.

## Effects

`sonimate/effects` holds 32 ready-made effects. Each one is a plain record of keyframes, a transition and the sounds that go with it, so it tree-shakes and you can spread it into your own.

| Kind | Effects |
|---|---|
| Enter | `fadeIn`, `fadeUp`, `fadeDown`, `slideInLeft`, `slideInRight`, `scaleIn`, `popIn`, `dropIn`, `flipIn`, `blurIn`, `riseIn`, `reveal` |
| Exit | `fadeOut`, `fadeOutDown`, `slideOutLeft`, `slideOutRight`, `scaleOut`, `popOut`, `fallAway`, `flipOut`, `blurOut`, `collapse` |
| Attention | `nudge`, `pulse`, `bounce`, `wobble`, `jello`, `heartbeat`, `tada`, `wiggle`, `flash`, `glow` |

```ts
import { fadeOut, popIn, runEffect, slideInLeft } from 'sonimate/effects';
import { effectIntent } from 'sonimate/intents';

const run = runEffect(card, slideInLeft);
await run.finished;
runEffect(card, fadeOut, { delay: 0.2 });

effectIntent(badge, { effect: popIn, trigger: 'in-view' });
```

- `runEffect(element, effect, options)` returns `{ finished, stop }`. Running another effect on the same element stops the first one and its pending sounds.
- The `effect` intent's `trigger` is `'click'`, `'hover'`, `'in-view'`, `'mount'` or `'manual'` (then call `play()`). Enter effects default to `mount`, exit effects to `manual`, attention effects to `click`.
- React: `useIntent('effect', { effect: pulse, trigger: 'hover' })`. `<Presence enter={popIn} exit={fallAway}>` also takes enter and exit effects in place of plain values.
- Vue: `v-sonimate="{ intent: 'effect', effect: pulse }"`; `presenceHooks({ enter: fadeUp, exit: fadeOut })`.
- HTML: `<div data-sonimate="effect" data-sonimate-effect="nudge" data-sonimate-trigger="hover">`.
- Under reduced motion, enters and exits become a short fade, attention effects hold still, and their motion sounds (`swoosh`, `whoosh` and the like) are skipped.

## Icons

```tsx
import { useIntent } from '@sonimate/react';
import { bell } from 'sonimate/icons';

function BellButton() {
  const icon = useIntent<HTMLButtonElement>('icon', { choreography: bell });
  return (
    <button ref={icon} type="button" aria-label="Notifications">
      <svg viewBox="0 0 24 24">
        <g data-part="bell"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /></g>
        <g data-part="clapper"><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></g>
      </svg>
    </button>
  );
}
```

The example choreographies are `bell`, `heart`, `check`, `trash`, `send` and `bookmark`. Each one names the parts it moves. Write your own like this:

```ts
import type { Choreography } from 'sonimate/icons';

export const wave: Choreography = {
  name: 'icon:wave',
  duration: 0.5,
  parts: {
    hand: { keyframes: { rotate: ['0deg', '18deg', '-8deg', '0deg'] }, transition: 'snappy', origin: '80% 90%' },
  },
  strikes: [{ material: 'cloth', atSeconds: 0.05, gain: 0.5 }],
};
```

## Motion with sound

```ts
import { animate } from 'sonimate';

animate(
  card,
  { translate: ['0px 40px', '0px 0px'], opacity: [0, 1] },
  { transition: { type: 'spring', duration: 0.45, bounce: 0.2 }, sound: { start: 'open', settle: 'tap' } },
);
```

| `sound` binding | When it sounds |
|---|---|
| `start` | When the animation starts |
| `settle` | When the animation comes to rest |
| `at: [{ progress, cue }]` | At a point in the animation's progress |
| `cross: { values, cue }` | When the value crosses one of the thresholds |
| `impact` | At each spring overshoot, softer each time |
| `follow: { sound: 'friction' }` | Continuously, shaped by speed |

The cues in the `soft` palette are `tap`, `press`, `release`, `toggleOn`, `toggleOff`, `open`, `close`, `notify`, `success`, `error`, `detent`, `drop` and `tick`, plus the motion cues `swoosh`, `swish`, `swipe`, `whoosh`, `pop`, `plop`, `flip`, `thud`, `shimmer`, `zip`, `pageTurn` and `stretch`. The swoosh family is filtered noise swept through a band, not a recording. Play one directly with `play(cue, { element })`.

`play(cue, { element, travel })` moves a sound with the motion: `travel: 'left'` or `'right'` pans it across, `'up'` brightens it and `'down'` darkens it.

```ts
import { play } from 'sonimate';

play('swoosh', { element: panel, travel: 'right' });
```

`@sonimate/core` exports 30 named easing curves for tweens: `easeIn`, `easeOut` and `easeInOut` for `Sine`, `Quad`, `Cubic`, `Quart`, `Quint`, `Expo`, `Circ`, `Back`, `Elastic` and `Bounce` (for example `easeOutBack`). They are also collected in `easingCurves`.

```ts
import { animate, easeOutBack } from 'sonimate';

animate(chip, { scale: [0.8, 1] }, { transition: { type: 'tween', duration: 0.4, ease: easeOutBack } });
```

## Working next to framer-motion

Don't put a Sonimate motion intent and framer-motion on the same element, because both write transforms.

- For an element that stays mounted, pass `motion: false` to get the sound only.
- For a modal that `AnimatePresence` mounts and unmounts, play the cues from the handlers that open and close it:

```tsx
import { play } from 'sonimate';

const openSheet = (event: React.MouseEvent<HTMLButtonElement>) => {
  setOpen(true);
  void play('open', { element: event.currentTarget });
};
const closeSheet = () => {
  setOpen(false);
  void play('close');
};
```

Sonimate adds no global styles, patches no prototypes, and keeps its shared state under one `Symbol.for` key.

## Scroll-linked motion

`scroll()` from `sonimate/scroll` scrubs any keyframes with the scroll position, reading layout and writing styles once per frame.

```ts
import { scroll } from 'sonimate/scroll';

scroll(hero, { opacity: [1, 0], scale: [1, 0.9] }, { range: 'enter-exit' });
scroll(bar, { scale: ['0 1', '1 1'] }, { range: 'start-end' });
```

`range: 'enter-exit'` runs from the element entering the viewport to leaving it; `'start-end'` follows the scroll container from top to bottom. Pass `source` for a scroll container other than the page, and `axis: 'x'` for horizontal scrolling. Under reduced motion the `scroll` intent's `parallax` and `fade` presets stay still; `progress` still follows the scroll.

## Sound settings and accessibility

```ts
import { configureAudio, crisp } from 'sonimate';

configureAudio({ palette: crisp });
configureAudio({ muted: true });
configureAudio({ volume: 0.5, categories: { feedback: 1, motion: 0.6, notification: 1 } });
```

- **Palettes:** `soft` (the default) is warm and woody; `crisp` is glassier and shorter, with a counterpart for every `soft` cue. Each palette can bring its own `materials`.
- **Reduced motion:** with reduced motion on, movement becomes instant or a 150 ms opacity fade. Confirmation sounds still play, and the drag friction sound stops.
- **Other audio:** where the browser supports it, the audio session is set to `ambient`, so the user's music keeps playing. Audio suspends while the tab is hidden.
- **Load and visibility:** the engine plays at most 16 voices at once, with a cooldown per cue, and quietens rapid repeats. Every sound comes with a visual change.

### Listening to sounds

`onSound` tells you about every sound the engine actually plays, for meters, visualisers or tests. Skipped sounds (muted, cooldown, audio not ready) are not reported.

```ts
import { onSound } from 'sonimate';

const stop = onSound((event) => {
  if (event.kind === 'cue') draw(event.samples, event.sampleRate, event.startTime);
  if (event.kind === 'level') meter(event.level);
});
```

- `cue`: a one-shot sound, with the samples as played (after variant, pitch and gain), `startTime` in `performance.now()` milliseconds, `duration` in seconds and the `element` it was played for.
- `follow`: a friction sound bound to an animation, with its whole level curve.
- `level`: a live friction level from `followLive`, and `0` when it stops.

## Packages and sizes

Sizes are minified and brotli-compressed. Each row is checked by `pnpm size`.

| Entry | Contents | Size |
|---|---|---|
| `@sonimate/core` | `animate`, springs, tweens, inertia, frame loop, motion values | ≤ 6 KB for `animate` + `spring` |
| `@sonimate/core` with every subpath | `/gesture`, `/sequence`, `/presence`, `/in-view`, `/layout`, `/scroll` | ≤ 25 KB |
| `@sonimate/audio` | Engine, materials, cue renderer, `soft` palette, scheduler, bindings | ≤ 10 KB |
| `sonimate` | Core, audio and `viewTransition` together | ≤ 15 KB |
| `@sonimate/audio` `crisp` | The second palette | ≤ 2 KB |
| `sonimate/intents` | Every intent (each one alone is under 1 KB) | ≤ 7.4 KB |
| `sonimate/auto` | Data attributes and the effect name table | ≤ 8.6 KB |
| `sonimate/effects` | 32 effects and `runEffect` | ≤ 4 KB |
| `sonimate/icons` | Icon choreographies | ≤ 3 KB |
| `@sonimate/react`, `@sonimate/vue`, `@sonimate/svelte`, `@sonimate/solid` | Adapters | ≤ 2 KB each |

## Browser support

The last two versions of Chrome, Edge, Firefox and Safari.

Where Web Audio is missing, as in server rendering or tests on jsdom and happy-dom, Sonimate plays no sound instead of throwing.

## Development

Requirements: Node 22.18 or later and pnpm 12.

```bash
git clone https://github.com/francistinao/sonimate.git
cd sonimate
pnpm install
pnpm build
```

| Command | What it does |
|---|---|
| `pnpm --filter playground-react dev` | React playground (also `playground-vue`, `playground-vanilla`) |
| `pnpm --filter sound-lab dev` | Sound lab: tune materials and cues, A/B them, copy as code |
| `pnpm test` | Node unit tests |
| `pnpm test:browser` | Browser tests in Chromium, Firefox and WebKit |
| `pnpm test:e2e` | Playwright tests against the playgrounds |
| `pnpm typecheck` / `pnpm lint` | Type-check / Biome |
| `pnpm build` | tsdown builds, checked with publint and attw |
| `pnpm size` | size-limit budgets |
| `pnpm pack:all` | Builds and writes installable tarballs to `.packs/` |
| `pnpm changeset` | Records a change for the next release |

## Credits

- [SwiftUI springs](https://developer.apple.com/documentation/swiftui/spring) and [Animate with springs (WWDC23)](https://developer.apple.com/videos/play/wwdc2023/10158/), the duration and bounce model
- [Motion](https://motion.dev), prior art for springs on the Web Animations API
- [Lucide](https://lucide.dev) icon paths in the playgrounds (ISC, see `playgrounds/NOTICE`)

## License

[MIT](https://github.com/francistinao/sonimate/blob/main/LICENSE)
