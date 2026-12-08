import { type Cue, configureAudio } from '@sonimate/audio';

export interface SoundCall {
  cue: string;
  element: Element | undefined;
  atMs: number | undefined;
  travel?: string | undefined;
  gainDb?: number | undefined;
  aborted: boolean;
  strikes?: Cue;
}

export interface RecordedSounds {
  calls: SoundCall[];
  follows: string[];
  heard(): string[];
  settle(ms?: number): Promise<void>;
}

export function recordSounds(): RecordedSounds {
  const calls: SoundCall[] = [];
  const follows: string[] = [];
  const engine = configureAudio();
  engine.followLive = () => {
    follows.push('start');
    return {
      set: (level) => follows.push(`level ${level > 0 ? 'up' : 'zero'}`),
      stop: () => follows.push('stop'),
    };
  };
  engine.play = async (cue, options) => {
    const call: SoundCall = {
      cue,
      element: options?.element,
      atMs: options?.atMs,
      travel: options?.travel,
      gainDb: options?.gainDb,
      aborted: false,
    };
    calls.push(call);
    options?.signal?.addEventListener('abort', () => {
      call.aborted = true;
    });
    return null;
  };
  engine.playCue = async (id, strikes, options) => {
    const call: SoundCall = {
      cue: id,
      element: options?.element,
      atMs: options?.atMs,
      aborted: false,
      strikes,
    };
    calls.push(call);
    options?.signal?.addEventListener('abort', () => {
      call.aborted = true;
    });
    return null;
  };
  return {
    calls,
    follows,
    heard: () => calls.filter((call) => !call.aborted).map((call) => call.cue),
    settle: (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms)),
  };
}

export const quick = { type: 'tween', duration: 0.01 } as const;
