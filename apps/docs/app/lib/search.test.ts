import { describe, expect, it } from 'vitest';
import { type SearchEntry, searchEntries } from './search.ts';

const entries: SearchEntry[] = [
  {
    slug: 'installation',
    group: 'Get started',
    title: 'Installation',
    description: 'Add Sonimate to a project.',
    headings: [{ id: 'turn-on-sound', text: 'Turn on sound' }],
  },
  {
    slug: 'hover',
    group: 'Intents',
    title: 'Hover',
    description: 'Lifts cards and plays a soft tick when pressed by a pointer.',
    headings: [],
  },
  {
    slug: 'press',
    group: 'Intents',
    title: 'Press',
    description: 'Makes any button feel pressed.',
    headings: [],
  },
  {
    slug: 'progress',
    group: 'Intents',
    title: 'Progress',
    description: 'Bars that fill.',
    headings: [],
  },
];

describe('searchEntries', () => {
  it('finds nothing for an empty query', () => {
    expect(searchEntries(entries, '')).toEqual([]);
    expect(searchEntries(entries, '   ')).toEqual([]);
  });

  it('ranks title prefixes before other matches', () => {
    expect(searchEntries(entries, 'pre').map((result) => result.slug)).toEqual(['press', 'hover']);
  });

  it('finds headings, ignoring case', () => {
    expect(searchEntries(entries, 'TURN ON')).toEqual([
      {
        slug: 'installation',
        title: 'Installation',
        group: 'Get started',
        headingId: 'turn-on-sound',
        headingText: 'Turn on sound',
      },
    ]);
  });

  it('ranks a description match below a title match', () => {
    expect(searchEntries(entries, 'p').map((result) => result.slug)).toEqual([
      'press',
      'progress',
      'installation',
      'hover',
    ]);
  });

  it('caps the results', () => {
    expect(searchEntries(entries, 'p', 2)).toHaveLength(2);
  });
});
