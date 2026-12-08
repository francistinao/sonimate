import { describe, expect, it } from 'vitest';
import { footerColumns } from './site-links.ts';
import { isDocSlug } from './slugs.ts';

describe('footerColumns', () => {
  it('has the five link columns', () => {
    expect(footerColumns.map((column) => column.title)).toEqual([
      'Get started',
      'Intents',
      'Custom animations',
      'Reference',
      'AI agents',
    ]);
  });

  it('links only to real docs pages or absolute URLs', () => {
    for (const { to } of footerColumns.flatMap((column) => column.links)) {
      const slug = to.startsWith('/docs/') ? to.slice('/docs/'.length) : null;
      expect(slug === null ? to.startsWith('https://') : isDocSlug(slug), to).toBe(true);
    }
  });
});
