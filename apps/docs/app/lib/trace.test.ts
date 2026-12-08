import { describe, expect, it } from 'vitest';
import { belongsToStage, burstOf, envelope, type TracedCue, traceLabel } from './trace.ts';

const traced = (cue: string, startTime: number): TracedCue => ({
  cue,
  startTime,
  duration: 0.1,
  peaks: [1],
  secondary: false,
});

describe('envelope', () => {
  it('keeps the peak level of each bin', () => {
    expect(envelope(Float32Array.of(0, -0.5, 0.25, 1), 2)).toEqual([0.5, 1]);
  });
});

describe('belongsToStage', () => {
  const inside = { id: 'inside' } as unknown as Element;
  const outside = { id: 'outside' } as unknown as Element;
  const stage = { contains: (node: Node | null) => node === inside };
  const cue = (element?: Element) => ({
    kind: 'cue' as const,
    cue: 'tap',
    ...(element ? { element } : {}),
    startTime: 0,
    duration: 0.1,
    samples: new Float32Array(1),
    sampleRate: 48000,
  });

  it('takes sounds played for an element inside the stage', () => {
    expect(belongsToStage(cue(inside), stage, null, 0)).toBe(true);
  });

  it('ignores sounds played for an element elsewhere', () => {
    expect(belongsToStage(cue(outside), stage, 1000, 1000)).toBe(false);
  });

  it('takes a sound with no element only right after the stage was used', () => {
    expect(belongsToStage(cue(), stage, 900, 1000)).toBe(true);
    expect(belongsToStage(cue(), stage, 600, 1000)).toBe(false);
    expect(belongsToStage(cue(), stage, null, 1000)).toBe(false);
  });
});

describe('burstOf', () => {
  it('orders sounds by when they play, not when they were scheduled', () => {
    let burst: TracedCue[] = [];
    for (const [cue, at] of [
      ['tap', 0],
      ['release', 800],
      ['tick', 300],
    ] as const) {
      burst = burstOf(burst, traced(cue, at));
    }
    expect(burst.map((entry) => entry.cue)).toEqual(['tap', 'tick', 'release']);
    expect(burst.map((entry) => entry.secondary)).toEqual([false, true, true]);
  });

  it('keeps at most six sounds', () => {
    let burst: TracedCue[] = [];
    for (let index = 0; index < 7; index++) burst = burstOf(burst, traced(`c${index}`, index * 10));
    expect(burst.map((entry) => entry.cue)).toEqual(['c1', 'c2', 'c3', 'c4', 'c5', 'c6']);
  });

  it('starts a new burst after a pause', () => {
    const burst = burstOf([traced('press', 0)], traced('tap', 2000));
    expect(burst.map((entry) => entry.cue)).toEqual(['tap']);
    expect(burst[0]?.secondary).toBe(false);
  });

  it('marks every later sound in a burst as secondary', () => {
    const burst = burstOf([traced('press', 0)], traced('release', 180));
    expect(burst.map((entry) => entry.secondary)).toEqual([false, true]);
  });
});

describe('traceLabel', () => {
  it('says the sound is off when muted', () => {
    expect(traceLabel([traced('press', 0)], true)).toBe('Sound off');
  });

  it('is empty before anything played', () => {
    expect(traceLabel([], false)).toBe('');
  });

  it('names each sound with its time from the first', () => {
    expect(traceLabel([traced('press', 1000), traced('release', 1180)], false)).toBe(
      'press 0.00 s · release 0.18 s',
    );
  });
});
