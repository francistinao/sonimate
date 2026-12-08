import { cueNames } from '@sonimate/audio';
import { describe, expect, it } from 'vitest';
import * as attention from './attention-effects.ts';
import { effects } from './effect-table.ts';
import * as enter from './enter-effects.ts';
import * as exit from './exit-effects.ts';
import { isEffect } from './types.ts';

const all = Object.entries(effects);

const restOf: Readonly<Record<string, readonly (string | number)[]>> = {
  opacity: [1],
  scale: [1, '1 1'],
  rotate: ['0deg'],
  translate: ['0px', '0px 0px'],
};

describe('effects', () => {
  it('has 32 effects with unique names matching their keys', () => {
    expect(all).toHaveLength(32);
    for (const [key, effect] of all) expect(effect.name).toBe(key);
  });

  it('groups them 12 enter, 10 exit and 10 attention', () => {
    expect(Object.values(enter).every((effect) => effect.kind === 'enter')).toBe(true);
    expect(Object.values(exit).every((effect) => effect.kind === 'exit')).toBe(true);
    expect(Object.values(attention).every((effect) => effect.kind === 'attention')).toBe(true);
    expect([enter, exit, attention].map((group) => Object.keys(group).length)).toEqual([
      12, 10, 10,
    ]);
  });

  it('uses single keyframes for enter and exit values and rest', () => {
    for (const effect of [...Object.values(enter), ...Object.values(exit)]) {
      for (const value of [...Object.values(effect.values), ...Object.values(effect.rest ?? {})]) {
        expect(Array.isArray(value)).toBe(false);
      }
    }
  });

  it.each(Object.entries(attention))('%s starts and ends at rest', (_, effect) => {
    for (const [key, frames] of Object.entries(effect.values)) {
      expect(Array.isArray(frames)).toBe(true);
      if (!Array.isArray(frames)) continue;
      expect(frames.at(0)).toEqual(frames.at(-1));
      const rest = restOf[key];
      if (rest) expect(rest).toContain(frames.at(0));
    }
  });

  it('plays only known cues', () => {
    for (const [, effect] of all) {
      for (const sound of effect.sound) expect(cueNames).toContain(sound.cue);
    }
  });

  it('keeps fades and flash silent', () => {
    for (const name of [
      'fadeIn',
      'fadeUp',
      'fadeDown',
      'fadeOut',
      'fadeOutDown',
      'flash',
    ] as const) {
      expect(effects[name].sound).toEqual([]);
    }
  });

  it('lands dropIn with a thud after it starts', () => {
    expect(enter.dropIn.sound).toEqual([expect.objectContaining({ cue: 'thud' })]);
    expect(enter.dropIn.sound[0]?.atSeconds).toBeGreaterThan(0);
  });

  it('beats heartbeat twice', () => {
    expect(attention.heartbeat.sound.map((sound) => sound.cue)).toEqual(['thud', 'thud']);
    expect(attention.heartbeat.sound[1]?.atSeconds).toBeGreaterThan(0);
  });

  it('travels slides the way they move', () => {
    expect(enter.slideInLeft.sound[0]?.travel).toBe('right');
    expect(enter.slideInRight.sound[0]?.travel).toBe('left');
    expect(exit.slideOutLeft.sound[0]?.travel).toBe('left');
    expect(exit.slideOutRight.sound[0]?.travel).toBe('right');
  });

  it('recognises effects', () => {
    expect(isEffect(attention.pulse)).toBe(true);
    expect(isEffect({ opacity: 0 })).toBe(false);
    expect(isEffect(null)).toBe(false);
  });
});
