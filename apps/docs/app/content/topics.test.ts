import { describe, expect, it } from 'vitest';
import { docSlugs } from './slugs.ts';
import { topicGroupOf, topicGroups } from './topics.tsx';

describe('topics', () => {
  it('lists the sidebar groups in order', () => {
    expect(topicGroups.map((group) => group.title)).toEqual([
      'Get started',
      'Frameworks',
      'Intents',
      'Custom animations',
      'Sound',
      'Reference',
      'AI agents',
    ]);
  });

  it('keeps the prerendered slugs in sidebar order', () => {
    expect(topicGroups.flatMap((group) => group.topics.map((topic) => topic.slug))).toEqual([
      ...docSlugs,
    ]);
  });

  it('names the group a page belongs to', () => {
    expect(topicGroupOf('sounds')).toBe('Sound');
    expect(topicGroupOf('press')).toBe('Intents');
  });
});
