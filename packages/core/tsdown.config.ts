import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    gesture: 'src/gesture/index.ts',
    sequence: 'src/sequence/index.ts',
  },
  format: 'esm',
  dts: true,
  fixedExtension: false,
  publint: true,
  attw: { profile: 'esm-only' },
});
