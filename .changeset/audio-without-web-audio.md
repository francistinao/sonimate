---
"@sonimate/audio": patch
"@sonimate/core": patch
"sonimate": patch
"@sonimate/react": patch
"@sonimate/vue": patch
"@sonimate/svelte": patch
"@sonimate/solid": patch
"@sonimate/cli": patch
---

Sound no longer throws where Web Audio is missing, such as server rendering or tests on jsdom and happy-dom: `play`, `follow` and `followLive` stay silent and the first-gesture unlock does nothing. Every package now ships a README, a homepage and keywords on npm.
