import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: { index: 'src/index.ts', intents: 'src/intents/index.ts', auto: 'src/auto/index.ts' },
  format: 'esm',
  dts: true,
  fixedExtension: false,
  publint: true,
  attw: { profile: 'esm-only' },
});
