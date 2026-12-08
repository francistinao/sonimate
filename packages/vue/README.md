<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-dark.svg" />
    <img src="https://raw.githubusercontent.com/francistinao/sonimate/main/.github/assets/logo-light.svg" width="72" height="72" alt="Sonimate" />
  </picture>
</p>

# @sonimate/vue

Vue 3.5 directive and composables for Sonimate intents and motion.

Part of [Sonimate](https://sonimate.francistinao.com): macOS-style motion with short interface sounds that are generated in code and move with the element.

## Install

```bash
npm i sonimate @sonimate/vue
```

## Usage

```vue
<script setup lang="ts">
import { useIntent, vSonimate } from '@sonimate/vue';
import { ref } from 'vue';

const dialog = ref<HTMLDialogElement | null>(null);
const sheet = useIntent(dialog, 'open');
</script>

<template>
  <button v-sonimate="'press'" type="button" @click="sheet.show()">Share</button>
  <dialog ref="dialog"><button type="button" @click="sheet.hide()">Done</button></dialog>
</template>
```

`presenceHooks({ enter, exit })` gives `<Transition>` and `<TransitionGroup>` exit animations with sound.

## Documentation

[Vue guide](https://sonimate.francistinao.com/docs/vue) · [All docs](https://sonimate.francistinao.com) · [GitHub](https://github.com/francistinao/sonimate)

## License

[MIT](https://github.com/francistinao/sonimate/blob/main/LICENSE)
