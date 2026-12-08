export const docSlugs = [
  'introduction',
  'installation',
  'quick-start',
  'react',
  'vue',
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
  'effects',
  'sounds',
  'easings',
  'page-transitions',
  'attributes',
  'mcp',
  'skill',
] as const;

export type DocSlug = (typeof docSlugs)[number];

export const isDocSlug = (value: string): value is DocSlug =>
  (docSlugs as readonly string[]).includes(value);
