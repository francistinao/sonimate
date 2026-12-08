<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-dark.svg" />
    <img src="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-light.svg" width="72" height="72" alt="Sonimate" />
  </picture>
</p>

# @sonimate/solid

Solid 2 refs and Presence for Sonimate intents and motion.

Part of [Sonimate](https://sonimate.francistinao.com): macOS-style motion with short interface sounds that are generated in code and move with the element.

## Install

```bash
npm i sonimate @sonimate/solid
```

## Usage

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

## Documentation

[Solid guide](https://sonimate.francistinao.com/docs/solid) · [All docs](https://sonimate.francistinao.com) · [GitHub](https://github.com/francistinao/sonimate)

## License

[MIT](https://github.com/francistinao/sonimate/blob/main/LICENSE)
