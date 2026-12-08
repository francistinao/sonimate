# sonimate

## 0.1.1

### Patch Changes

- dba202a: Sound no longer throws where Web Audio is missing, such as server rendering or tests on jsdom and happy-dom: `play`, `follow` and `followLive` stay silent and the first-gesture unlock does nothing. Every package now ships a README, a homepage and keywords on npm.
- Updated dependencies [dba202a]
  - @sonimate/audio@0.1.1
  - @sonimate/core@0.1.1

## 0.1.0

### Minor Changes

- 6a56b2c: Add `onSound(listener)` to hear every sound the engine plays: cue samples and timing, and follow levels.
- 3e70199: Effects release: 32 enter, exit and attention effects in `sonimate/effects` with `runEffect` and an `effect` intent; `swipe` and `pull` intents; `push`, `pop`, `zoom`, `cover` and `reveal` page styles for `viewTransition`; `morph` in `sonimate/layout`; 30 named easing curves in core; noise sweep cue events, `travel` panning and 12 new cues (`swoosh`, `swish`, `swipe`, `whoosh`, `pop`, `plop`, `flip`, `thud`, `shimmer`, `zip`, `pageTurn`, `stretch`) in the `soft` palette. `<Presence>` and `presenceHooks` accept effects.
  
  Custom palettes passed to `configureAudio({ palette })` must now define the 12 new cues as well.
- f20c096: New intents: `hover` (lift, tilt), `focus`, `progress`, `count`, `loading`, `typing`, `scroll` (`parallax`, `fade`, `progress` presets) and `snap`. Intents stack: pass an array of names, or space-separate them in `data-sonimate`. `scroll()` in `@sonimate/core/scroll` and `sonimate/scroll` scrubs any keyframes with the scroll position. A second palette, `crisp`, and palettes can bring their own `materials`. New cues `complete`, `count` and `hover` in both palettes. `data-sonimate-sound="true"` turns on the opt-in hover and focus sounds.
  
  Custom palettes passed to `configureAudio({ palette })` must now define `complete`, `count` and `hover` as well.
- f523df7: First release: physics motion core with gestures, sequences, presence, in-view and FLIP; generated sound engine with the soft palette; intents for press, toggle, open, notify, success, error, drag, enter and icon; sonimate/auto for data attributes; React and Vue adapters.

### Patch Changes

- Updated dependencies [6a56b2c]
- Updated dependencies [3e70199]
- Updated dependencies [f20c096]
- Updated dependencies [f523df7]
  - @sonimate/audio@0.1.0
  - @sonimate/core@0.1.0
