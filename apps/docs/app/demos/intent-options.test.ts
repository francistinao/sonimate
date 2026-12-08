import { describe, expect, it } from 'vitest';
import {
  presetAttribute,
  printableTransition,
  transitionInitial,
  transitionNames,
  transitionOf,
} from './intent-options.ts';

const state = (transition: string, duration = 0.5, bounce = 0.3) => ({
  transition,
  duration,
  bounce,
});

describe('transition options', () => {
  it('offers the three presets and a custom spring, with no default entry', () => {
    expect(transitionNames).toEqual(['smooth', 'snappy', 'bouncy', 'spring']);
  });

  it('starts on the given preset', () => {
    expect(transitionInitial('smooth')).toEqual(state('smooth'));
  });

  it('reads a preset as its name', () => {
    expect(transitionOf(state('bouncy'))).toBe('bouncy');
  });

  it('reads a custom spring from the sliders', () => {
    expect(transitionOf(state('spring', 0.4, 0.2))).toEqual({
      type: 'spring',
      duration: 0.4,
      bounce: 0.2,
    });
  });

  it('leaves the transition out of the code while it equals the default', () => {
    expect(printableTransition(state('snappy'), 'snappy')).toBeUndefined();
    expect(printableTransition(state('bouncy'), 'snappy')).toBe('bouncy');
    expect(printableTransition(state('spring', 0.4, 0.2), 'snappy')).toEqual({
      type: 'spring',
      duration: 0.4,
      bounce: 0.2,
    });
  });

  it('writes the preset attribute only when it differs from the default', () => {
    expect(presetAttribute(state('smooth'), 'smooth')).toBeUndefined();
    expect(presetAttribute(state('bouncy'), 'smooth')).toBe('bouncy');
    expect(presetAttribute(state('spring'), 'smooth')).toBeUndefined();
  });
});
