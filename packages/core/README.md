<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-dark.svg" />
    <img src="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-light.svg" width="72" height="72" alt="Sonimate" />
  </picture>
</p>

# @sonimate/core

Headless spring physics and motion, with no sound.

Part of [Sonimate](https://sonimate.francistinao.com): macOS-style motion with short interface sounds that are generated in code and move with the element.

Most apps install [`sonimate`](https://www.npmjs.com/package/sonimate), which re-exports this package together with the sound engine. Install `@sonimate/core` on its own when you only want motion.

## Install

```bash
npm i @sonimate/core
```

## Usage

```ts
import { animate } from '@sonimate/core';

animate(card, { scale: [0.96, 1], opacity: [0, 1] }, { transition: { type: 'spring', duration: 0.4, bounce: 0.2 } });
```

Springs are set by `duration` and `bounce`, the way SwiftUI sets them, and every animation can be interrupted on any frame. Subpaths add more: `/gesture`, `/sequence`, `/presence`, `/in-view`, `/layout` and `/scroll`.

## Documentation

[Introduction](https://sonimate.francistinao.com/docs/introduction) · [All docs](https://sonimate.francistinao.com) · [GitHub](https://github.com/francistinao/sonimate)

## License

[MIT](https://github.com/francistinao/sonimate/blob/main/LICENSE)
