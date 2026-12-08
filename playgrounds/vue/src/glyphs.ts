import type { Choreography } from 'sonimate/icons';
import { bell, bookmark, check, heart, send, trash } from 'sonimate/icons';

export interface Glyph {
  label: string;
  choreography: Choreography;
  parts: Readonly<Record<string, readonly string[]>>;
}

export const glyphs: readonly Glyph[] = [
  {
    label: 'bell',
    choreography: bell,
    parts: {
      bell: ['M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9'],
      clapper: ['M10.3 21a1.94 1.94 0 0 0 3.4 0'],
    },
  },
  {
    label: 'heart',
    choreography: heart,
    parts: {
      heart: [
        'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z',
      ],
    },
  },
  { label: 'check', choreography: check, parts: { check: ['M20 6 9 17l-5-5'] } },
  {
    label: 'trash',
    choreography: trash,
    parts: {
      lid: ['M3 6h18', 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2'],
      can: ['M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6', 'M10 11v6', 'M14 11v6'],
    },
  },
  { label: 'send', choreography: send, parts: { plane: ['m22 2-7 20-4-9-9-4Z', 'M22 2 11 13'] } },
  {
    label: 'bookmark',
    choreography: bookmark,
    parts: { bookmark: ['m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z'] },
  },
];
