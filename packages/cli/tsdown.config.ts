import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/cli.ts', 'src/reference.ts'],
  format: 'esm',
  dts: true,
  fixedExtension: false,
  publint: true,
});
