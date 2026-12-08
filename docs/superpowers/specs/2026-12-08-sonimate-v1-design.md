# Sonimate v1 — Design

Date: 2026-12-08 · Repo: `~/Documents/personal/sonimate` · On approval this doc is committed as `docs/superpowers/specs/2026-12-08-sonimate-v1-design.md`, then turned into an implementation plan (writing-plans).

## 1. Intent and why
Francis wants Sonimate usable in his own apps soon: **chrmd-web** (React 19, already on framer-motion 12), **gui-jam-website** (React 19) and **hems-new** (Vue 3.5, Laravel). It must give macOS-feeling motion and short, tasteful interface sounds that are part of the motion, with as little code per element as possible and no components or styles imposed (headless).

Source documents: `~/Documents/personal/legato/Animation + Spatial SFX Library — Technical Design.md` (the original blueprint, still says "Legato"; read every `@legato/*` as `@sonimate/*`). This design overrides it where they differ (§6).

## 2. Goals
- v1 covers, in this order of value: **UI feedback cues**, **drag and gestures**, **lists and page transitions**, **animated icons**.
- One-line usage for common interactions through **intents** (`press(button)`), with the full imperative core underneath.
- Works in plain TS, React 19, Vue 3.5, and server-rendered HTML (Blade) through `data-sonimate` attributes.
- Sound is **generated in code** (no audio files): deterministic, zero download bytes, MIT like the code.
- Motion-only users ship no audio code; every feature tree-shakes.

## 3. Non-goals (v1)
- Svelte and Solid adapters (folders stay; built after the API freezes).
- Astro Starlight docs site (playgrounds + README are the docs for v1).
- Recorded samples, sound packs as separate npm packages, ffmpeg pipeline.
- Scroll-linked (scrubbed) animation; v1 has in-view entrances only.
- HRTF/3D audio; v1 is stereo pan + depth.
- A `motion.div`-style component factory.
- WebGL, React Native, haptics, music.

## 4. Anti-goals (fails even if it "works")
- Sounds that read as beeps, lasers, risers or game SFX; anything harsh, loud or repetitive.
- Copying Jiggicons' sound tables or choreographies (their sounds are under separate, non-MIT terms). Technique is fair game; numbers are ours, tuned by ear.
- Conflicting with framer-motion on the same page (no global styles, no patched prototypes, no shared globals).
- Any code comment in any file; any AI attribution in commits.
- Blocking interaction while audio initialises; queued sounds that play late.

## 5. Constraints
- TypeScript 7 strict (`isolatedDeclarations`, `verbatimModuleSyntax`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`); Vue adapter type-checks with the TS 6 compat alias. ESM only. Named exports only. One concept per file.
- Tooling per the blueprint's Tech stack table (pnpm 12 + catalogs, Turborepo, tsdown, Biome 2, Vitest 5 + browser mode via Playwright, Vite 8 playgrounds, Changesets, size-limit, publint, attw, knip, Lefthook). Exact pins; verify each version on npm when installing.
- SSR-safe: nothing touches `window`/`document` at import.
- Browser policy: last two versions of Chrome, Edge, Firefox, Safari.
- Budgets (minified + brotli): `animate`+`spring` ≤ 6 KB; core with all subpaths ≤ 25 KB; audio engine + all materials ≤ 10 KB; each adapter ≤ 2 KB on top. ≤ 1 ms main-thread per frame at 100 animations.
- Work split: Claude writes tests first, then the implementation (TDD); Francis reviews and improves the code. Zero comments, no AI attribution.

## 6. Approaches considered (API shape)
- **A. Imperative core only** (`animate`, `drag`, `sequence`, thin hooks): most flexible, but several lines per element.
- **B. Core + intents** — **chosen by Francis.** Same core, plus named interaction presets that bundle motion and sound, exposed as a function, React hook, Vue directive and `data-sonimate` attribute. An intent is just `animate`/`drag` calls with defaults, so users can always drop to A.
- **C. Components (`motion.div`)**: familiar but not headless, written twice (React, Vue). Rejected.

Sound generation (decided with Francis, modelled on how Jiggicons does it): **modal synthesis in code**, rendered into an `AudioBuffer` at first use and cached. Replaces the blueprint's sample + ffmpeg pipeline.

## 7. Packages (v1)
| Package | Contents | Depends on |
|---|---|---|
| `@sonimate/core` | utils, generators, frame loop, motion values, `animate`, targets, event bus, binding contract; subpaths `/gesture`, `/sequence`, `/layout`, `/presence`, `/in-view` | — |
| `@sonimate/audio` | engine, materials, cue renderer, palette, scheduler, bindings, spatial; augments core's `AnimationOptions` with `sound` | `@sonimate/core` (peer) |
| `sonimate` | re-exports core + audio; subpaths `sonimate/intents`, `sonimate/auto`, `sonimate/icons` | core, audio |
| `@sonimate/react` | `useIntent`, `useAnimate`, `useMotionValue`, `<Presence>` | `sonimate`, react ≥19 (peers) |
| `@sonimate/vue` | `v-sonimate` directive, `useIntent`, `useAnimate`, `<Transition>` hooks helper | `sonimate`, vue ≥3.5 (peers) |

Scaffold changes: delete `sounds/` and `tools/sound-pipeline/` (no files to process); `apps/sound-lab` becomes the tuning tool; `apps/docs`, `packages/svelte`, `packages/solid` stay as `.gitkeep`.

## 8. Motion core
- **Generators** (pure `(t) => { value, velocity, done }`): `spring` (duration+bounce → stiffness/damping, SwiftUI mapping, mass 1; closed-form under/critical/over-damped; `restDelta`, `restSpeed`), `tween` (named easings, cubic-bezier, steps, multi-keyframe `times`), `inertia` (decay r = 0.998/ms, bound/snap hand-off to spring). Presets `smooth` (0), `snappy` (0.15), `bouncy` (0.3), each 0.5 s. Each spring also reports **predicted settle time and overshoot peak times/speeds** (used by sound).
- **Frame loop**: one rAF batcher, phases read → update → render → post-render; injectable clock for tests.
- **Motion value**: number/colour/string with velocity, `change`/`start`/`settle` events.
- **`animate(target, keyframes, options)`** → controls (`play`, `pause`, `stop`, `cancel`, `time`, `speed`, `finished`). Targets: element styles (individual `translate`/`scale`/`rotate`, `opacity`, `filter`, `clip-path`, CSS variables), SVG attributes, plain objects, motion values. Driver choice: **WAAPI** with the generator sampled to CSS `linear()` when all properties are compositor-friendly; **frame** driver otherwise. Interruption reads value+velocity from the generator, never computed style.
- **Event bus**: `start` (with predicted timeline), `interrupt`, `settle`, `progress` — what audio subscribes to.
- **Reduced motion**: movement becomes a 150 ms crossfade or instant; confirmation sounds stay, `follow` sounds stop.
- **Gesture** (`/gesture`): `press`, `hover`, `focus`, `drag` (axis lock, constraints, rubber band (1 − 1/(x·0.55/D + 1))·D, momentum projection, snap points, release velocity hand-off). Pointer Events + pointer capture.
- **Sequence** (`/sequence`): timeline of `[target, keyframes, { at }]`, labels, `stagger({ each, from, ease })`.
- **Layout** (`/layout`): `flip(element, mutate)` with scale correction; `viewTransition(update)` wrapper for page/route transitions with fallback to crossfade.
- **Presence** (`/presence`): exit-animation controller used by adapters.
- **In-view** (`/in-view`): IntersectionObserver-based entrance trigger.

## 9. Sound engine (`@sonimate/audio`)
- **Materials** — our own recipes, each a sum of a few exponentially decaying sine modes plus smoothed contact noise, with `attack`, `tail`, `level`, and stereo `width`: `wood`, `plastic`, `glass`, `metal`, `paper`, `cloth`, `rubber`, `water`, `air`, `tick`, `bell`. Rules: bodies ~150 Hz–1.6 kHz, nothing ringing above ~2.7 kHz, 1–3 ms onsets, tens-of-ms tails (bell/glass longer but quiet), glides < 1 semitone.
- **Cue** = list of strikes `{ material, at, pitch, gain }`. **Palette** = named cues. v1 ships one palette, `soft`, with ~12 cues: `tap`, `press`, `release`, `toggleOn`, `toggleOff`, `open`, `close`, `notify`, `success`, `error`, `detent`, `drop`, `tick`, plus `friction` (follow loop).
- **Renderer**: pure `renderCue(cue, seed, sampleRate) → Float32Array`; seed (FNV-1a of cue id + variant) gives ±3% pitch and level variation; 4 variants per cue played round-robin; normalised by peak and 25 ms RMS ceiling. Runs in Node for tests.
- **Physics → sound**: impact speed scales gain and (compressed) pitch; spring overshoot peaks emit softer `impact` strikes; `follow` maps speed to gain and band-pass frequency via `setTargetAtTime`.
- **Bindings** (the `sound` option): `start`, `settle`, `at`, `cross`, `impact`, `follow`, `exit`.
- **Scheduling**: predicted times mapped to the audio clock with `getOutputTimestamp()`, early by `outputLatency` + app `latencyOffset`; retarget cancels scheduled strikes and fades playing voices over ~20 ms.
- **Spatial**: `StereoPannerNode` pan = (centre x ÷ viewport width × 2 − 1) × 0.6, updated from motion values during `follow`; depth (scale) → small gain/low-pass change.
- **Public sound API** *(my call)*: one lazy default engine, shared through a `globalThis` symbol so two bundled copies never open two contexts. `configureAudio({ palette, volume, muted, categories, latencyOffset })`, `play(cue, { element?, gain?, pitch? })`, `unlockOnFirstGesture()`. No React provider or Vue plugin needed; `createAudio()` stays available for isolated engines (tests, sound-lab).
- **Engine**: lazy `AudioContext({ latencyHint: "interactive" })`; `unlockOnFirstGesture()`; a sound whose context isn't running within 250 ms is skipped, not queued; `navigator.audioSession.type = "ambient"` where present; suspend on hidden; master `DynamicsCompressor` limiter; master volume, mute, per-category gain; 16-voice cap with stealing; per-cue cooldown; rapid-repeat ducking; LRU buffer cache (64).

## 10. Intents (`sonimate/intents`)
Each intent: `intent(element, options?) => controls` with `dispose()`; one-shot and state intents also expose `play()` / `show()` / `hide()`. Options override motion and sound; `sound: false` mutes it; `motion: false` plays only the sound (for elements another library such as framer-motion already animates).

Triggers *(my call)*: user-driven intents (`press`, `drag`, `enter`) fire from pointer or in-view. State intents watch standard DOM state where it exists, so they work in Blade with no script: `toggle` → `aria-checked`/`checked`; `open`/`close` → `<dialog>` `open` + `close` event, popover `toggle` event, `aria-expanded` on the trigger, `hidden`; `error` → `aria-invalid="true"`. `notify`, `success` and `transition` have no standard state, so they are called (`controls.play()`, or `data-sonimate-on="click"` for auto). React `<Presence>` reads each child's exit from `useIntent("open")`'s `close` motion; Vue uses `presenceHooks()`.

Rule: never put a Sonimate motion intent on an element framer-motion animates (both write transforms). For those, use `motion: false` or call `play(cue, { element })` directly.
| Intent | Motion | Sound |
|---|---|---|
| `press` | scale to 0.97 on down, `snappy` back on up | `press` / `release` |
| `toggle` | knob/thumb translate with `snappy`; reads `aria-checked`/`checked` | `toggleOn` / `toggleOff` |
| `open` / `close` | sheet, popover, modal: scale+fade from anchor or slide, `smooth`/`snappy` | `open` on start, `tap` on settle / `close` |
| `notify` | toast enter/exit | `notify` |
| `success` / `error` | check pop / horizontal shake | `success` / `error` |
| `drag` | drag with elastic edges, momentum, snap points | `friction` follow, `detent` cross, `drop` settle |
| `enter` | in-view staggered entrance for lists | thinned `tick` cluster |
| `transition` | View Transition page change | `open` |
| `icon` | runs a choreography on `[data-part]` SVG groups | strikes per choreography |

- **`sonimate/auto`**: `init({ audio })` scans `[data-sonimate="press"]` (options via `data-sonimate-*`), binds/unbinds with a `MutationObserver`. Works in Blade, Inertia, plain HTML.
- **`sonimate/icons`**: choreography format `{ duration, parts: { [part]: keyframes + transition }, strikes: [{ material, at, pitch, gain }] }` plus ~6 example choreographies (bell, heart, check, trash, send, bookmark) applied to SVGs whose parts carry `data-part`. Example SVGs in the playground use Lucide paths (ISC).

## 11. Adapters
- **React**: `useIntent(name, options) → ref callback` (React 19 cleanup refs), `useAnimate`, `useMotionValue`, `<Presence>` for exits.
- **Vue**: `v-sonimate="'press'"` or `v-sonimate="{ intent: 'drag', ... }"`, `useIntent(templateRef, name, options)`, `presenceHooks()` for `<Transition>` JS hooks.
- Shared conformance scenarios in `tools/adapter-conformance` (mount, update, interrupt, exit) run against both.

## 12. Testing (TDD, test written and seen failing first)
| Unit | How |
|---|---|
| Generators | Vitest (Node) + fast-check: springs settle; velocity continuous on retarget; d=0.5/b=0.3 → k≈157.9, c≈17.6 |
| Frame loop, motion values | Manual clock: reads before writes; event order |
| Renderer, materials | Node: same seed → identical samples; peak ≤ ceiling; no energy above 2.7 kHz (FFT check); onset within 3 ms |
| Scheduler | `OfflineAudioContext` in browser mode: strike starts within 1 ms of predicted sample; cancelled strikes silent; voice cap holds |
| Drivers, gestures, layout | Vitest browser mode (Chromium, Firefox, WebKit): WAAPI and frame drivers agree; drag rubber-band/momentum/snap |
| Intents, auto, adapters | Browser mode + conformance suite |
| E2E | Playwright against `playgrounds/react` and `playgrounds/vue` |
| Perf | Vitest bench: ≤ 1 ms/frame at 100 animations |

## 13. Milestones (each leaves something usable)
1. **M0 Tooling**: root configs, tsconfig bases, Biome, Vitest, Turborepo, tsdown, CI, Changesets; scaffold changes from §7.
2. **M1 Motion core**: utils, generators, frame loop, motion value, `animate` + both drivers, event bus, reduced motion.
3. **M2 Sound**: materials, renderer, palette `soft`, engine, scheduler, bindings, `sound` option; `apps/sound-lab` with live sliders per material and strike, A/B against the last saved version, 4-variant playback, and "copy as code". Starting numbers are Claude's guesses. **Gate: Francis tunes in sound-lab and approves the palette**; deterministic tests then lock his numbers before M3.
4. **M3 Feedback cues**: intents `press`, `toggle`, `open`/`close`, `notify`, `success`/`error`; `sonimate/auto`; React + Vue adapters; playgrounds. Try in one real app from a `pnpm pack` tarball; publish `0.1.0-next.0` once Francis owns the npm name and scope.
5. **M4 Drag**: gesture module, `drag` intent, follow/cross sounds.
6. **M5 Lists and transitions**: sequence/stagger, presence, FLIP, View Transitions, in-view, `enter` and `transition` intents.
7. **M6 Icons**: choreography runner, `icon` intent, example choreographies.
8. **M7 Release**: README update, size budgets enforced, `0.1.0`; **Claude skill `sonimate`** written with writing-skills (baseline failure first, then the skill).

## 14. Workflow
- One branch and PR per milestone (`m0-tooling`, `m1-motion-core`, …) against `main`. Francis reviews and pushes improvements on the branch; every task starts by re-reading the current code, never assuming Claude's earlier output.
- Plain commit messages, no AI attribution; zero code comments.
- The implementation plan covers M0–M2 step by step (TDD); M3–M7 are outlined and re-planned after the M2 gate *(my call: the gate and the first real-app trial will reshape the later API)*.
- npm: Francis claims `sonimate` and `@sonimate` before M3; until then, real-app trials use `pnpm pack` tarballs.

## 15. Left to the builder
File-level layout inside each package, exact easing names, internal type names, test file split, CI job layout, exact material mode frequencies (tuned in sound-lab, then frozen by deterministic tests).

## 16. Verification (end to end)
- `pnpm lint && pnpm typecheck && pnpm test && pnpm test:browser && pnpm build && pnpm size` all pass per milestone.
- Playgrounds: `pnpm --filter playground-react dev` and `playground-vue`, click through every intent with sound on.
- Sound-lab listening pass with Francis at the M2 gate.
- After M3: install `sonimate@next` in one real app branch (Francis picks which) and confirm it coexists with framer-motion.
