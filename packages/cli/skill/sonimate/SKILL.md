---
name: sonimate
description: Use when adding interface motion or UI sounds with the sonimate npm packages (sonimate, @sonimate/react, @sonimate/vue, @sonimate/svelte, @sonimate/solid), wiring press/hover/focus/toggle/dialog/toast/drag/swipe/pull-to-refresh/list/icon feedback, progress bars, counters, loading or typing indicators, scroll parallax or snap carousels, the soft or crisp sound palette, enter/exit/attention effects, swoosh or whoosh sounds, page transitions, data-sonimate attributes in Blade or plain HTML, or mixing Sonimate sounds with framer-motion animations.
---

# Sonimate

Headless motion + generated UI sounds. There is no provider, no `useSound`, no `usePress`. Everything goes through **intents** attached to your own elements.

## API map

| Need | Plain TS | React | Vue | Svelte 5 | Solid 2 | HTML / Blade |
|---|---|---|---|---|---|---|
| Attach an intent | `press(el, opts)` from `sonimate/intents`, or `attachIntent('press', el, opts)` | `const ref = useIntent<El>('press', opts)` → `<el ref={ref}>` | `v-sonimate="'press'"` or `v-sonimate="{ intent: 'drag', ...opts }"`; `useIntent(templateRef, 'open', opts)` | `<el {@attach intent('press', opts)}>` | `<el ref={intent('press', opts)}>` | `data-sonimate="press"` + `init()` from `sonimate/auto` |
| Stack intents | `attachIntent(['press', 'hover'], el)` | `useIntent(['press', 'hover'])` | `v-sonimate="'press hover'"` or `{ intent: ['press', 'hover'] }` | `intent(['press', 'hover'])` | `intent(['press', 'hover'])` | `data-sonimate="press hover"` |
| Call it | returned controls: `play()`, `show()`, `hide()`, `set(n)`, `dispose()` | the ref has `play()`, `show()`, `hide()` | handle from `useIntent` | `const sheet = intent('open')` → `{@attach sheet}`, `sheet.show()` | `const sheet = intent('open')` → `ref={sheet}`, `sheet.show()` | `data-sonimate-on="click"` runs `play()`/`show()` |
| Exit animations | `exitElement`, `enterElement` from `sonimate/presence` | `<Presence enter={…} exit={…} transition="snappy">` keyed children | `<Transition>` or `<TransitionGroup>` with `:css="false" v-bind="presenceHooks({ enter, exit, transition })"` | `in:enter={popIn} out:exit={fallAway}` from `@sonimate/svelte` | `<Presence enter={…} exit={…}>` from `@sonimate/solid` | — |
| Sound only | `play('tap', { element })` from `sonimate` | same | same | same | same | — |
| Settings | `configureAudio({ palette, volume, muted, categories: { feedback, motion, notification } })` from `sonimate` | same (no provider) | same (no plugin) | same | same | `init({ audio: { volume } })` |

Imports:

| Module | Exports |
|---|---|
| `sonimate` | `configureAudio`, `play`, `animate`, `viewTransition`, palettes `soft` and `crisp`, easing curves (`easeOutBack`, `easeInOutCubic`, …) |
| `sonimate/intents` | `attachIntent`, `press`, `hover`, `focus`, `toggle`, `open`, `notify`, `success`, `error`, `drag`, `enter`, `transition`, `swipe`, `pull`, `effectIntent`, `progress`, `count`, `loading`, `typing`, `scrollIntent`, `snap` |
| `sonimate/effects` | `runEffect`, `effects` (by name), enter: `fadeIn fadeUp fadeDown slideInLeft slideInRight scaleIn popIn dropIn flipIn blurIn riseIn reveal`; exit: `fadeOut fadeOutDown slideOutLeft slideOutRight scaleOut popOut fallAway flipOut blurOut collapse`; attention: `nudge pulse bounce wobble jello heartbeat tada wiggle flash glow` |
| `sonimate/auto` | `init` |
| `sonimate/icons` | `bell`, `heart`, `check`, `trash`, `send`, `bookmark`, `icon`, `runChoreography` |
| `sonimate/presence`, `sonimate/layout`, `sonimate/sequence`, `sonimate/in-view`, `sonimate/scroll` | `enterElement`/`exitElement`, `flip`/`morph`, `sequence`/`stagger`, `inView`, `scroll(el, keyframes, { source, axis, range })` |
| `@sonimate/react` | `useIntent`, `Presence`, `useAnimate`, `useMotionValue` |
| `@sonimate/vue` | `vSonimate`, `useIntent`, `presenceHooks`, `useAnimate` |
| `@sonimate/svelte` | `intent` (attachment), `enter`, `exit` (transitions) |
| `@sonimate/solid` | `intent` (ref), `Presence` |

`enter` and `exit` (in `<Presence>`, `presenceHooks`, `enterElement`, `exitElement`) are the values the element comes **from** and goes **to**, e.g. `enter: { opacity: 0, scale: 0.96 }`, `exit: { opacity: 0 }`. Never `{ opacity: 1 }`. Keys are CSS properties: `translate: '-48px 0px'`, `scale`, `rotate`, `opacity`, `filter`. There is no `x`/`y`. `<Presence>` and `presenceHooks` also take an effect instead: `<Presence enter={slideInLeft} exit={fadeOut}>` (sound included).

Vue directive: in `<script setup>`, `import { vSonimate } from '@sonimate/vue'` makes `v-sonimate` available; elsewhere `app.directive('sonimate', vSonimate)`.

Intent names (exact): `press`, `hover`, `focus`, `toggle`, `open`, `notify`, `success`, `error`, `drag`, `enter`, `icon`, `swipe`, `pull`, `effect`, `progress`, `count`, `loading`, `typing`, `scroll`, `snap`. Page changes: `viewTransition(update, { style })` from `sonimate`, `style` one of `crossfade` (default), `push`, `pop`, `zoom` (grows from `from: element`), `cover`, `reveal`; each plays a matching sound.

Cue names (exact, same in the `soft` and `crisp` palettes): `tap`, `press`, `release`, `toggleOn`, `toggleOff`, `open`, `close`, `notify`, `success`, `error`, `detent`, `drop`, `tick`, `hover`, `complete`, `count`, and motion cues `swoosh`, `swish`, `swipe`, `whoosh`, `pop`, `plop`, `flip`, `thud`, `shimmer`, `zip`, `pageTurn`, `stretch`. Continuous drag sound: `friction`. Names like `click`, `toggle-on`, `notification`, `whoosh-in` do not exist. `play(cue, { element, travel: 'left' | 'right' | 'up' | 'down' })` pans or brightens the sound with the motion. Switch palettes with `configureAudio({ palette: crisp })` (brighter, shorter); `soft` is the default.

## What each intent expects

| Intent | Element and state it reads | Options beyond the shared ones |
|---|---|---|
| `press` | any button; pointer + Enter/Space | `scale` (how far it dips, default `0.97`; the dip is always quick, `transition` shapes the release) |
| `hover` | anything; mouse and pen only (touch ignored) | `lift` (px, 2), `scale` (1.02), `tilt` (deg, 0 = off; needs `perspective` on a parent). Silent unless `sound: true` |
| `focus` | focusable element; `:focus-visible` only | springs CSS variable `--sonimate-focus` 0 → 1; you draw the ring with it. Silent unless `sound: true` (tick) |
| `toggle` | `role="switch"` with `aria-checked`, or a checkbox; thumb is `[data-part="thumb"]` or first child | `thumb`, `travel` |
| `open` | `<dialog>`, popover, or element with `hidden`; drive with `show()`/`hide()` (or `showModal()`/`close()`) | — |
| `notify` | toast with `hidden`; `show()`/`hide()` | — |
| `success` | anything; `play()` | — |
| `error` | field; plays when `aria-invalid="true"` is set, or `play()` | — |
| `drag` | the knob itself (not its parent); sets `translate` inline | `axis: 'x'\|'y'`, `bounds: { left, right, top, bottom }` in px, `snap: { x: [...], y: [...] }` in px, `elastic`, `momentum`, `onStart/onMove/onEnd/onSettle` |
| `enter` | the list container; animates children when scrolled into view | `selector`, `stagger` (seconds) |
| `swipe` | the card/toast/row itself; swipe to dismiss, flick, or reveal actions | `axis` (default `'x'`), `directions: ['left','right']` (others resist), `threshold` (fraction of width, 0.4), `flickVelocity` (px/s, 800), `reveal` (px: first swipe stops open, second dismisses), `onSwipe(direction)` (fires after it flew off: remove it from state there); also dispatches `sonimate:swipe`. Sounds: `swipe` panned in the swipe's direction, `release` on spring back, `detent` when a row stops open |
| `pull` | the scroll container; moves its first child | `threshold` (px, 64), `onRefresh(): Promise<void>` (held open until it settles); also dispatches `sonimate:refresh` with `detail.waitUntil(promise)` |
| `effect` | anything | `effect` (a record from `sonimate/effects`, e.g. `slideInLeft`), `trigger: 'click'\|'hover'\|'in-view'\|'mount'\|'manual'` (enter effects default to `mount`, exit to `manual`, attention to `click`), `delay` |
| `progress` | `role="progressbar"` with `aria-valuenow`/`aria-valuemax`, or `<progress>` | springs `--sonimate-progress` (0–1) and `scale` of `[data-part="fill"]`; plays `complete` on reaching max |
| `count` | any element; reads `data-value` or `set(n)` | `format` (`Intl.NumberFormatOptions`), `duration` (s, 0.8); ticks rise in pitch |
| `loading` | loops while `aria-busy="true"` | pulses opacity and `--sonimate-loading`; silent |
| `typing` | container of dots (direct children), runs while not `hidden` | `stagger` (s, 0.15); silent |
| `scroll` | anything | `preset: 'parallax' \| 'fade' \| 'progress'` (default `fade`), `speed` (parallax, 0.2); `progress` writes `--sonimate-scroll` |
| `snap` | a `scroll-snap-type` container | plays `detent` once per settle on a new item, never during the scroll |
| `icon` | button containing an SVG whose groups carry `data-part` | `choreography` (e.g. `bell`, `heart`, `check`, `trash`, `send`, `bookmark` from `sonimate/icons`), `trigger: 'click'\|'hover'\|'manual'` |

If the `sonimate` MCP server is connected, call `get_intent` for an intent's full options table and per-framework example, and `list_effects` / `list_cues` for exact names, before writing code.

Shared options: `transition` (`'smooth'`, `'snappy'`, `'bouncy'`, spring or tween object), `sound: false` (motion only), `motion: false` (sound only).

## Rules

- **framer-motion:** never put a Sonimate motion intent on an element framer-motion animates (both write transforms). For a modal framer mounts with `AnimatePresence`, call `play('open', { element: trigger })` in the handler that opens it and `play('close', { element: trigger })` in the one that closes it. `motion: false` intents (`useIntent('press', { motion: false })`) suit elements that stay mounted.
- **Drag owns the transform.** Don't bind `:style="{ transform }"` or `translate` on a dragged knob. Read position from callbacks (`onMove(state) → state.x`).
- **Unlock is automatic.** `configureAudio()` (also called by every intent and `init()`) starts audio on the first click/tap/key. Sounds before that are skipped, never queued. There is no `unlock()` to call.
- **Mute:** `configureAudio({ muted: true })`; per category `configureAudio({ categories: { motion: 0 } })`.
- **Reduced motion is built in:** movement becomes instant or a 150 ms fade; confirmation sounds still play; drag friction stops. Nothing to configure.
- **Blade / plain HTML:** `init()` binds `[data-sonimate]` elements now and as they are added or removed (Livewire/Inertia safe). Options: `data-sonimate-transition`, `data-sonimate-sound="false"`, `data-sonimate-motion="false"`, `data-sonimate-scale="0.95"` (press dip). The packages are ESM; load `sonimate/auto` through the app's bundler (Vite entry) or an import map.
- **Named effects:** `runEffect(el, fadeUp)` (returns `{ finished, stop }`), `useIntent('effect', { effect: pulse, trigger: 'hover' })`, `v-sonimate="{ intent: 'effect', effect: pulse }"`, or `data-sonimate="effect" data-sonimate-effect="nudge" data-sonimate-trigger="hover"`. Each effect already plays its sound (`slideInLeft` → `swoosh`), so don't add a `play()` on top.
- **Swipe to dismiss is `swipe`, not `drag` + snap points.** `drag` is for knobs and sliders.
- **Stacking:** several intents can share one element. `press` + `hover` is the main case: hover lifts the resting state and press dips from it and returns to it. With both on one element, the `scale` option sets both; leave it unset for their defaults.
- **Solid:** pass ARIA booleans as strings (`aria-checked={String(on())}`); a bare `true` renders an empty attribute. Create `intent()` inside the component so it disposes with it.
- **Svelte:** `intent()` returns an attachment; use `{@attach intent('press')}` (Svelte ≥ 5.29). Exit animations use `out:exit={effectOrValues}`.
- **Blade extras:** `data-sonimate-lift`, `-tilt` (hover), `-format` (`integer`, `decimal`, `percent`, `currency:PHP`), `-duration` (count), `-stagger` (typing, enter), `-preset`, `-speed` (scroll).
- **React callbacks:** `useIntent` re-attaches only when its serialisable options change, so `onSwipe`/`onRefresh`/`onSettle` keep the closure from the render that attached them. Use functional `setState` (`setToasts((all) => all.filter(...))`) inside them.
- **Lists:** entrance on scroll → `enter` intent. Exit on removal → `<Presence>` (React) / `presenceHooks` (Vue). Reordering → `flip(elements, mutate)` or `morph(elements, mutate)` (flip + `swish`) from `sonimate/layout`.

## Example (React)

```tsx
import { Presence, useIntent } from '@sonimate/react';

export function Inbox({ rows, unread, setUnread }: Props) {
  const list = useIntent<HTMLUListElement>('enter', { selector: 'li' });
  const save = useIntent<HTMLButtonElement>('press');
  const toggle = useIntent<HTMLButtonElement>('toggle');
  return (
    <>
      <button ref={save} type="button">Save</button>
      <button ref={toggle} type="button" role="switch" aria-checked={unread} onClick={() => setUnread(!unread)}>
        <span data-part="thumb" />
      </button>
      <ul ref={list}>
        <Presence exit={{ opacity: 0, scale: 0.96 }}>
          {rows.map((row) => <li key={row.id}>{row.title}</li>)}
        </Presence>
      </ul>
    </>
  );
}
```

## Common mistakes

| Wrong | Right |
|---|---|
| `<SonimateProvider>`, `useSonimate()` | nothing to wrap; `configureAudio()` |
| `usePress`, `useToggle`, `useStagger`, `useDrag` | `useIntent('press' \| 'toggle' \| 'enter' \| 'drag', opts)` / `v-sonimate` |
| `sound: 'click'` on an intent | intents choose their own cues; use `sound: false` to mute one |
| `bounds: { min, max }`, `snap: [..]` | `bounds: { left, right }`, `snap: { x: [..] }` |
| `play('notification')` | `play('notify')` |
| `enter={{ x: -48 }}` | `enter={slideInLeft}` or `enter={{ translate: '-48px 0px', opacity: 0 }}` |
| swipe-to-dismiss with `useIntent('drag', { snap, onSettle })` | `useIntent('swipe', { directions: ['right'], onSwipe })` |
| `play('open')` standing in for a swoosh, or `play()` next to an effect | `play('swoosh')`; effects already sound |
| sound in framer `onAnimationStart`, or `useIntent('open')` on a `motion.div` | `play('open')` / `play('close')` in the handlers that change the open state |
