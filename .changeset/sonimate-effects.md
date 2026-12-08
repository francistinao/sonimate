---
"@sonimate/core": minor
"@sonimate/audio": minor
"sonimate": minor
"@sonimate/react": minor
"@sonimate/vue": minor
---

Effects release: 32 enter, exit and attention effects in `sonimate/effects` with `runEffect` and an `effect` intent; `swipe` and `pull` intents; `push`, `pop`, `zoom`, `cover` and `reveal` page styles for `viewTransition`; `morph` in `sonimate/layout`; 30 named easing curves in core; noise sweep cue events, `travel` panning and 12 new cues (`swoosh`, `swish`, `swipe`, `whoosh`, `pop`, `plop`, `flip`, `thud`, `shimmer`, `zip`, `pageTurn`, `stretch`) in the `soft` palette. `<Presence>` and `presenceHooks` accept effects.

Custom palettes passed to `configureAudio({ palette })` must now define the 12 new cues as well.
