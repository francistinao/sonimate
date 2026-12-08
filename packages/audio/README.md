<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-dark.svg" />
    <img src="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-light.svg" width="72" height="72" alt="Sonimate" />
  </picture>
</p>

# @sonimate/audio

Interface sounds generated in code with modal synthesis. No audio files to download.

Part of [Sonimate](https://sonimate.francistinao.com): macOS-style motion with short interface sounds that are generated in code and move with the element.

Most apps install [`sonimate`](https://www.npmjs.com/package/sonimate), which re-exports this package together with the motion core.

## Install

```bash
npm i @sonimate/audio @sonimate/core
```

## Usage

```ts
import { configureAudio, crisp, play } from '@sonimate/audio';

configureAudio({ palette: crisp, volume: 0.8 });
play('success', { element: button });
```

- Two palettes, `soft` (the default) and `crisp`, with the same cue names: `tap`, `press`, `release`, `toggleOn`, `toggleOff`, `open`, `close`, `notify`, `success`, `error` and more.
- Each sound varies slightly every time it plays and pans by where its element sits on screen.
- Audio starts on the user's first click, tap or key press. Where Web Audio is missing, as in server rendering or tests on jsdom and happy-dom, nothing plays and nothing throws.

## Documentation

[Sounds](https://sonimate.francistinao.com/docs/sounds) · [All docs](https://sonimate.francistinao.com) · [GitHub](https://github.com/francistinao/sonimate)

## License

[MIT](https://github.com/francistinao/sonimate/blob/main/LICENSE)
