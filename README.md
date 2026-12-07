<p align="center">
  <strong>Sonimate</strong>
</p>

<p align="center">
  <strong>macOS-style physics animation with sound that runs on the same clock and moves with the element.</strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/sonimate"><img src="https://img.shields.io/npm/v/sonimate?color=0d99ff&label=npm" alt="npm version" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e" alt="MIT license" /></a>
</p>

---

## Introduction

Sonimate is a headless TypeScript motion library. Its springs are set the way SwiftUI sets them, by duration and bounce. Every animation can be interrupted on any frame, and its velocity carries into the next one. Drags rubber-band at their edges, and flicks keep going with momentum.

What sets it apart is that sound is an animation property, not an event callback. A `sound` option sits next to `transition`. Sonimate schedules the sound against the animation's start to the exact audio sample, shapes it by the animation's speed and progress, and pans it left or right by where the element sits on screen.

The core imports no UI framework. Thin adapters cover React, Vue, Svelte and Solid. If you only use motion, your bundle contains no audio code.

## Status

Sonimate is in design and is not published on npm yet. The API below is the planned shape and may change before v0.1.

## Install

```bash
npm i sonimate
```

Or install only the parts you need:

```bash
npm i @sonimate/core                                   # motion only
npm i @sonimate/core @sonimate/audio @sonimate/sounds-glass
npm i @sonimate/react                                  # or vue, svelte, solid
```

## Quick start

```ts
import { animate } from "@sonimate/core";
import { createAudio } from "@sonimate/audio";
import { glass } from "@sonimate/sounds-glass";

const audio = createAudio({ palette: glass, spatial: "stereo", volume: 0.6 });
audio.unlockOnFirstGesture();

animate(
  sheet,
  { translate: ["0 -100%", "0 0"], opacity: [0, 1] },
  {
    transition: { type: "spring", duration: 0.45, bounce: 0.1 },
    sound: { start: "sheet.open", settle: { cue: "tap.soft", gain: -6 } },
  },
);
```

Sound stays off until the app turns it on. Browsers only allow audio after a click or key press, so `unlockOnFirstGesture()` starts it on the user's first one.

## Packages

| Package | What it is |
|---|---|
| `sonimate` | Re-exports `@sonimate/core` and `@sonimate/audio` |
| `@sonimate/core` | Generators, frame loop, motion values, `animate`, targets. Subpaths: `/gesture`, `/layout`, `/scroll`, `/sequence` |
| `@sonimate/audio` | Audio engine, synth and sample sources, spatialiser, scheduler, sound bindings |
| `@sonimate/react` | React 19 hooks and `<Presence>` |
| `@sonimate/vue` | Vue 3 `v-motion` directive and `useMotion` composable |
| `@sonimate/svelte` | Svelte 5 `{@attach motion()}` attachment and `out:` transition |
| `@sonimate/solid` | Solid 2 `ref` binding and `<Presence>` |
| `@sonimate/sounds-glass`, `@sonimate/sounds-soft` | Sound palettes: encoded audio, manifest, cue definitions |

## Core features

**Motion**

- **Springs set the Apple way.** Set `duration` and `bounce` (−1 to 1), or `mass`, `stiffness` and `damping` if you prefer. The presets `smooth`, `snappy` and `bouncy` match SwiftUI's.
- **Always interruptible.** A new target mid-flight starts from the current value and velocity. Nothing jumps.
- **Gestures with physics.** Press, hover, focus, drag, pan and wheel. Drags support axis lock, rubber-band edges, momentum and snap points.
- **Runs off the main thread when it can.** Springs on compositor-friendly properties are sampled into a CSS `linear()` easing and handed to the Web Animations API.
- **Layout, scroll and sequences.** FLIP layout animations, shared elements, View Transitions, scroll and view timelines, staggered timelines.
- **Reduced motion is a mode.** With reduced motion on, movement becomes a short crossfade or an instant change, and confirmation sounds still play.

**Sound**

- **Bound to motion.** Sounds can trigger when an animation starts or settles, at a keyframe, when a value crosses a threshold, or on each spring overshoot. Loops can follow a value continuously.
- **Exact to the sample.** Sonimate predicts settle times and overshoot peaks before the first frame, schedules them on the audio clock, and corrects for output latency.
- **Spatial but subtle.** Stereo pan follows the element's position on screen, capped so no sound plays in one ear only. Depth lowers the volume and softens the tone. HRTF mode is opt-in.
- **Never the same sound twice.** Each cue has 3 to 5 recorded variants, played in turn with small random changes to pitch and volume. Cooldowns and voice limits keep a 20-item stagger from becoming 20 clicks.
- **Pay for what you use.** Every feature is its own entry point that bundlers can drop when unused. Samples load lazily and never block interaction.

## Framework adapters

### React

```tsx
import { useMotion, Presence } from "@sonimate/react";

function Sheet() {
  const ref = useMotion({
    initial: { translate: "0 -100%" },
    animate: { translate: "0 0" },
    exit: { translate: "0 -100%" },
    transition: "snappy",
    sound: { start: "sheet.open", exit: "sheet.close" },
  });
  return <div ref={ref} className="sheet" />;
}
```

### Vue

```vue
<script setup lang="ts">
import { ref } from "vue";
import { vMotion } from "@sonimate/vue";
const open = ref(false);
</script>

<template>
  <div v-motion="{ animate: { scale: open ? 1 : 0.9 }, transition: 'snappy', sound: { settle: 'tap.soft' } }" />
</template>
```

### Svelte

```svelte
<script lang="ts">
  import { motion } from "@sonimate/svelte";
  let open = $state(false);
</script>

<div {@attach motion(() => ({ animate: { scale: open ? 1 : 0.9 }, transition: "snappy", sound: { settle: "tap.soft" } }))}></div>
```

### Solid

```tsx
import { motion } from "@sonimate/solid";

<div ref={motion(() => ({ animate: { scale: open() ? 1 : 0.9 }, transition: "snappy" }))} />;
```

## Sound

### Bindings

| Binding | When it sounds | Example |
|---|---|---|
| `start` | When the animation starts | Sheet opening whoosh |
| `settle` | When the animation comes to rest | Snap click as a card lands |
| `at` | At a keyframe or progress value | One tick per item in a stagger |
| `cross` | When a value crosses a threshold | Slider detents, snap points, edges |
| `impact` | At each spring overshoot | Softer taps as a bouncy element settles |
| `follow` | Continuously while a value moves | Drag friction, flick air |

### Gestures with sound

```ts
import { drag } from "@sonimate/core/gesture";

drag(card, {
  axis: "x",
  constraints: { left: -200, right: 200 },
  elastic: 0.55,
  snapTo: [-200, 0, 200],
  sound: {
    follow: { cue: "friction", map: { gain: "speed", pitch: "speed" } },
    cross: { values: "snapPoints", cue: "detent" },
    settle: "snap",
  },
});
```

### Your own cues

```ts
import { defineCue, sample, synth } from "@sonimate/audio";

export const drop = defineCue({
  layers: [
    sample("drop", { variants: 4 }),
    synth.thump({ pitch: { from: "impactSpeed", range: [80, 140] } }),
  ],
  jitter: { cents: 30, db: 1.5 },
  cooldownMs: 40,
  maxVoices: 3,
  category: "feedback",
});
```

### Accessibility and control

- Sound is off until the app enables it. Master volume, mute and volume per category are part of the API.
- Where the browser supports it, Sonimate sets the audio session to `ambient`, so interface sounds play alongside the user's music instead of pausing it.
- Audio suspends while the tab is hidden.
- Every sound comes with a visual change, so sound is never the only signal.

## Architecture

```
 ┌──────────────────────────────────────────────────────────────┐
 │  Adapters: react · vue · svelte · solid                      │
 ├────────────────────────────────────────────┬─────────────────┤
 │  Features: gesture · layout · scroll ·     │                 │
 │            sequence · presence             │                 │
 │  animate() + drivers (WAAPI, frame)        │  @sonimate/     │
 │  Targets: DOM style · SVG · object · value │  audio          │
 │  Motion values                             │  (listens to    │
 │  Frame loop + injectable clock             │  motion events) │
 │  Generators: spring · tween · inertia      │                 │
 │  Utilities                                 │                 │
 └────────────────────────────────────────────┴─────────────────┘
```

- **Generators** are pure functions of time: `(t) => { value, velocity, done }`. They can be stepped frame by frame or sampled ahead into a CSS `linear()` easing, so every animation is interruptible, testable without a DOM, and able to drive sound.
- **The frame loop** runs all reads before any writes each frame, so it never forces extra layouts.
- **`@sonimate/audio`** sits beside the core and listens to its motion events. It adds the `sound` option to the core's types through declaration merging, so motion-only users never see it.
- **Adapters** only translate a framework's lifecycle into the core's `mount`, `update` and `unmount`. They contain no motion logic.
- **SSR-safe.** Nothing reads `window` or `document` at import time.

## Browser support

The last two versions of Chrome, Edge, Firefox and Safari. Features that are not Baseline have a documented fallback.

## Development

Requirements: Node 22.18 or later and pnpm 12. The sound pipeline also needs ffmpeg.

```bash
git clone https://github.com/francistinao/sonimate.git
cd sonimate
pnpm install
pnpm build
```

| Command | What it does |
|---|---|
| `pnpm dev` | Runs every playground and the docs site with hot reload |
| `pnpm test` | Runs the Node unit tests for every package |
| `pnpm test:browser` | Runs the browser tests in Chromium, Firefox and WebKit |
| `pnpm typecheck` | Type-checks the whole workspace |
| `pnpm lint` | Lints and checks formatting with Biome |
| `pnpm build` | Builds every package with tsdown, then checks it with publint and attw |
| `pnpm size` | Checks the size-limit budgets |
| `pnpm sounds` | Runs the sound pipeline for every pack |
| `pnpm changeset` | Records a user-facing change for the next release |

| Path | What it is |
|---|---|
| `packages/core` | `@sonimate/core` |
| `packages/audio` | `@sonimate/audio` |
| `packages/react`, `vue`, `svelte`, `solid` | Framework adapters |
| `packages/sonimate` | The umbrella `sonimate` package |
| `sounds/` | Sound palettes; lossless masters live in `source/` under Git LFS |
| `apps/docs` | Astro Starlight docs with live demos in all four frameworks |
| `apps/sound-lab` | Internal tool to audition cues and check sync |
| `playgrounds/` | One Vite app per framework, plus vanilla |
| `tools/sound-pipeline` | Trims, finds onsets, normalises loudness, encodes and writes manifests |
| `tools/adapter-conformance` | Scenarios every adapter must pass |
| `adr/` | Architecture decision records |

### Releasing

Changesets opens a "Version packages" pull request with the pending changes. Merging it publishes from GitHub Actions with npm trusted publishing and provenance. Versions stay on 0.x until the API settles.

## Credits

- [SwiftUI springs](https://developer.apple.com/documentation/swiftui/spring) and [Animate with springs (WWDC23)](https://developer.apple.com/videos/play/wwdc2023/10158/), the duration and bounce model
- [Motion](https://motion.dev), prior art for springs on the Web Animations API
- [Foley](https://usefoley.dev/), prior art for interface sound on the web

## License

[MIT](LICENSE)
