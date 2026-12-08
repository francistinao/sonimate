<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-dark.svg" />
    <img src="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-light.svg" width="72" height="72" alt="Sonimate" />
  </picture>
</p>

# @sonimate/svelte

Svelte 5 attachments and transitions for Sonimate intents and motion.

Part of [Sonimate](https://sonimate.francistinao.com): macOS-style motion with short interface sounds that are generated in code and move with the element.

## Install

```bash
npm i sonimate @sonimate/svelte
```

Needs Svelte 5.29 or later.

## Usage

```svelte
<script lang="ts">
  import { enter, exit, intent } from '@sonimate/svelte';

  const sheet = intent('open');
  let saved = $state(false);
</script>

<button {@attach intent(['press', 'hover'])} onclick={() => sheet.show()}>Share</button>
<dialog {@attach sheet}><button onclick={() => sheet.hide()}>Done</button></dialog>

{#if saved}
  <p in:enter={{ values: { opacity: 0 } }} out:exit={{ values: { opacity: 0 } }}>Saved</p>
{/if}
```

## Documentation

[Svelte guide](https://sonimate.francistinao.com/docs/svelte) · [All docs](https://sonimate.francistinao.com) · [GitHub](https://github.com/francistinao/sonimate)

## License

[MIT](https://github.com/francistinao/sonimate/blob/main/LICENSE)
