import { useState } from 'react';
import type { Update } from '../components/controls.tsx';
import { paletteFrom, setPalette, usePalette } from '../lib/palette.ts';
import type { Demo, DemoState } from './types.ts';

export function useDemoState(demo: Demo): [DemoState, Update] {
  const [state, setState] = useState<DemoState>(demo.initial);
  const palette = usePalette();
  const shared = 'palette' in demo.initial;
  return [
    shared ? { ...state, palette } : state,
    (key, value) => {
      if (shared && key === 'palette') setPalette(paletteFrom(String(value)));
      else setState((current) => ({ ...current, [key]: value }));
    },
  ];
}
