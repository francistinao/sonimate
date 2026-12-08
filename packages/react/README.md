<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-dark.svg" />
    <img src="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-light.svg" width="72" height="72" alt="Sonimate" />
  </picture>
</p>

# @sonimate/react

React 19 hooks for Sonimate intents and motion.

Part of [Sonimate](https://sonimate.francistinao.com): macOS-style motion with short interface sounds that are generated in code and move with the element.

## Install

```bash
npm i sonimate @sonimate/react
```

## Usage

```tsx
import { Presence, useIntent } from '@sonimate/react';

function SaveButton() {
  const press = useIntent<HTMLButtonElement>('press');
  return <button ref={press} type="button">Save</button>;
}

function Tasks({ tasks }: { tasks: string[] }) {
  return (
    <ul>
      <Presence enter={{ opacity: 0, scale: 0.96 }} exit={{ opacity: 0, scale: 0.96 }} transition="snappy">
        {tasks.map((task) => <li key={task}>{task}</li>)}
      </Presence>
    </ul>
  );
}
```

`useIntent(name, options)` returns a ref callback that also has `play()`, `show()` and `hide()`. There is no provider to wrap your app in.

## Documentation

[React guide](https://sonimate.francistinao.com/docs/react) · [All docs](https://sonimate.francistinao.com) · [GitHub](https://github.com/francistinao/sonimate)

## License

[MIT](https://github.com/francistinao/sonimate/blob/main/LICENSE)
