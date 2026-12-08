import type { DemoState } from '../demos/types.ts';

export const soundOn = (state: DemoState): boolean => state.sound !== false;
