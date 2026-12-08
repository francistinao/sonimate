import type { Config } from '@react-router/dev/config';
import { docSlugs } from './app/content/slugs.ts';

export default {
  ssr: false,
  prerender: ['/', ...docSlugs.map((slug) => `/docs/${slug}`)],
} satisfies Config;
