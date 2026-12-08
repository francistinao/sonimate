import { describe, expect, it } from 'vitest';
import { readOptions } from './read-options.ts';

describe('readOptions', () => {
  it('reads sound, motion and transition from data attributes', () => {
    expect(
      readOptions({
        sonimateSound: 'false',
        sonimateMotion: 'false',
        sonimateTransition: 'bouncy',
      }),
    ).toEqual({ sound: false, motion: false, transition: 'bouncy' });
  });

  it('reads sound="true" so hover and focus can opt in to sound', () => {
    expect(readOptions({ sonimateSound: 'true' })).toEqual({ sound: true });
  });

  it('ignores unknown values', () => {
    expect(readOptions({ sonimateSound: 'no', sonimateTransition: 'wobbly' })).toEqual({});
  });

  it('reads the effect name and trigger', () => {
    expect(readOptions({ sonimateEffect: 'pulse', sonimateTrigger: 'hover' })).toEqual({
      effectName: 'pulse',
      trigger: 'hover',
    });
    expect(readOptions({ sonimateTrigger: 'sometimes' })).toEqual({});
  });

  it('reads swipe and pull options', () => {
    expect(
      readOptions({
        sonimateAxis: 'x',
        sonimateDirections: 'left  right',
        sonimateReveal: '72',
        sonimateThreshold: '0.3',
      }),
    ).toEqual({ axis: 'x', directions: ['left', 'right'], reveal: 72, threshold: 0.3 });
  });

  it('reads the press scale', () => {
    expect(readOptions({ sonimateScale: '0.92' })).toEqual({ scale: 0.92 });
    expect(readOptions({ sonimateScale: 'deep' })).toEqual({});
  });

  it('reads hover lift and tilt', () => {
    expect(readOptions({ sonimateLift: '4', sonimateTilt: '6' })).toEqual({ lift: 4, tilt: 6 });
    expect(readOptions({ sonimateLift: 'high', sonimateTilt: '' })).toEqual({});
  });

  it('reads count format and duration', () => {
    expect(readOptions({ sonimateFormat: 'currency:PHP' })).toEqual({
      format: { style: 'currency', currency: 'PHP' },
    });
    expect(readOptions({ sonimateFormat: 'integer', sonimateDuration: '1.2' })).toEqual({
      format: { maximumFractionDigits: 0 },
      duration: 1.2,
    });
    expect(readOptions({ sonimateFormat: 'decimal' })).toEqual({
      format: { maximumFractionDigits: 2 },
    });
    expect(readOptions({ sonimateFormat: 'percent' })).toEqual({ format: { style: 'percent' } });
    expect(readOptions({ sonimateFormat: 'roman', sonimateDuration: 'slow' })).toEqual({});
  });

  it('reads the typing stagger', () => {
    expect(readOptions({ sonimateStagger: '0.2' })).toEqual({ stagger: 0.2 });
    expect(readOptions({ sonimateStagger: 'fast' })).toEqual({});
  });

  it('reads the scroll preset and speed', () => {
    expect(readOptions({ sonimatePreset: 'parallax', sonimateSpeed: '0.4' })).toEqual({
      preset: 'parallax',
      speed: 0.4,
    });
    expect(readOptions({ sonimatePreset: 'zoom', sonimateSpeed: 'fast' })).toEqual({});
  });

  it('drops unknown directions and non-numeric sizes', () => {
    expect(
      readOptions({
        sonimateAxis: 'z',
        sonimateDirections: 'left sideways',
        sonimateReveal: 'wide',
        sonimateThreshold: '',
      }),
    ).toEqual({ directions: ['left'] });
  });
});
