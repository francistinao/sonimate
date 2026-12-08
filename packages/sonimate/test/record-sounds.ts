import { configureAudio } from '@sonimate/audio';

export interface SoundCall {
  cue: string;
  element: Element | undefined;
}

export function recordSounds(): { calls: SoundCall[]; settle(ms?: number): Promise<void> } {
  const calls: SoundCall[] = [];
  const engine = configureAudio();
  engine.play = async (cue, options) => {
    calls.push({ cue, element: options?.element });
    return null;
  };
  return {
    calls,
    settle: (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms)),
  };
}

export const quick = { type: 'tween', duration: 0.01 } as const;
