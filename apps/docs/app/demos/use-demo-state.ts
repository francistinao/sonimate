import { useState } from 'react';
import type { Update } from '../components/controls.tsx';
import type { Demo, DemoState } from './types.ts';

export function useDemoState(demo: Demo): [DemoState, Update] {
  const [state, setState] = useState<DemoState>(demo.initial);
  return [state, (key, value) => setState((current) => ({ ...current, [key]: value }))];
}
