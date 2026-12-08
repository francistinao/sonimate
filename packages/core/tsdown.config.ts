import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    gesture: 'src/gesture/index.ts',
    sequence: 'src/sequence/index.ts',
    presence: 'src/presence/index.ts',
    'in-view': 'src/in-view/index.ts',
    layout: 'src/layout/index.ts',
    scroll: 'src/scroll/index.ts',
  },
  format: 'esm',
  dts: true,
  fixedExtension: false,
  publint: true,
  attw: { profile: 'esm-only' },
});
