---
"@sonimate/core": minor
"@sonimate/audio": minor
"sonimate": minor
"@sonimate/react": minor
"@sonimate/vue": minor
---

New intents: `hover` (lift, tilt), `focus`, `progress`, `count`, `loading`, `typing`, `scroll` (`parallax`, `fade`, `progress` presets) and `snap`. Intents stack: pass an array of names, or space-separate them in `data-sonimate`. `scroll()` in `@sonimate/core/scroll` and `sonimate/scroll` scrubs any keyframes with the scroll position. A second palette, `crisp`, and palettes can bring their own `materials`. New cues `complete`, `count` and `hover` in both palettes. `data-sonimate-sound="true"` turns on the opt-in hover and focus sounds.

Custom palettes passed to `configureAudio({ palette })` must now define `complete`, `count` and `hover` as well.
