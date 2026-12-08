import { configureAudio } from '@sonimate/audio';

export interface SoundCall {
  cue: string;
  element: Element | undefined;
  aborted: boolean;
}

export function recordSounds(): {
  calls: SoundCall[];
  heard(): string[];
  settle(ms?: number): Promise<void>;
} {
  const calls: SoundCall[] = [];
  const engine = configureAudio();
  engine.play = async (cue, options) => {
    const call: SoundCall = { cue, element: options?.element, aborted: false };
    calls.push(call);
    options?.signal?.addEventListener('abort', () => {
      call.aborted = true;
    });
    return null;
  };
  return {
    calls,
    heard: () => calls.filter((call) => !call.aborted).map((call) => call.cue),
    settle: (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms)),
  };
}

export const quick = { type: 'tween', duration: 0.01 } as const;
