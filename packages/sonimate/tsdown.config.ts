import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    intents: 'src/intents/index.ts',
    auto: 'src/auto/index.ts',
    icons: 'src/icons/index.ts',
    effects: 'src/effects/index.ts',
    gesture: 'src/core/gesture.ts',
    sequence: 'src/core/sequence.ts',
    presence: 'src/core/presence.ts',
    'in-view': 'src/core/in-view.ts',
    layout: 'src/core/layout.ts',
    scroll: 'src/core/scroll.ts',
  },
  format: 'esm',
  dts: true,
  fixedExtension: false,
  publint: true,
  attw: { profile: 'esm-only' },
});
