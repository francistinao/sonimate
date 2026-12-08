export const docSlugs = [
  'introduction',
  'installation',
  'quick-start',
  'react',
  'vue',
  'svelte',
  'solid',
  'html',
  'press',
  'toggle',
  'open',
  'notify',
  'success-error',
  'swipe',
  'drag',
  'pull',
  'enter',
  'hover',
  'focus',
  'progress',
  'count',
  'loading',
  'scroll',
  'motion-with-sound',
  'custom-effects',
  'effects',
  'easings',
  'page-transitions',
  'sounds',
  'attributes',
  'mcp',
  'skill',
] as const;

export type DocSlug = (typeof docSlugs)[number];

export const isDocSlug = (value: string): value is DocSlug =>
  (docSlugs as readonly string[]).includes(value);
