import { describe, expect, it } from 'vitest';
import { assertCompatible, formatValue, mergeUnits, parseValue } from './parse-value.ts';

describe('parseValue', () => {
  it('splits numbers from their template', () => {
    expect(parseValue('0 -100%')).toEqual({ numbers: [0, -100], template: ['', ' ', '%'] });
    expect(parseValue(0.5)).toEqual({ numbers: [0.5], template: ['', ''] });
    expect(parseValue('blur(4.5px)')).toEqual({ numbers: [4.5], template: ['blur(', 'px)'] });
  });

  it('round-trips through formatValue', () => {
    const parsed = parseValue('10px -2.5rem');
    expect(formatValue(parsed, parsed.numbers)).toBe('10px -2.5rem');
    expect(formatValue(parsed, [1, 2])).toBe('1px 2rem');
  });

  it('rejects values whose units or shape differ, naming the property', () => {
    expect(() => assertCompatible('width', parseValue('10px'), parseValue('2rem'))).toThrow(
      /width/,
    );
    expect(() => assertCompatible('translate', parseValue('0 -100%'), parseValue('0'))).toThrow(
      TypeError,
    );
  });

  it('accepts a bare zero against any unit', () => {
    expect(() => assertCompatible('width', parseValue(0), parseValue('10px'))).not.toThrow();
    expect(() => assertCompatible('width', parseValue('10px'), parseValue('0'))).not.toThrow();
  });

  it('accepts unitless zeros inside multi-value lists', () => {
    expect(() =>
      assertCompatible('translate', parseValue('0 100%'), parseValue('0 0')),
    ).not.toThrow();
    expect(() =>
      assertCompatible('translate', parseValue('-50% 16px'), parseValue('-50% 0')),
    ).not.toThrow();
    expect(() => assertCompatible('translate', parseValue('0 100%'), parseValue('0 2px'))).toThrow(
      TypeError,
    );
  });

  it('keeps each number its unit when some frames drop it on zero', () => {
    const merged = mergeUnits([parseValue('-50% 0'), parseValue('-50% 16px')]);
    expect(formatValue(merged, [-50, 8])).toBe('-50% 8px');
    expect(formatValue(mergeUnits([parseValue('0 0'), parseValue('0 100%')]), [0, 50])).toBe(
      '0 50%',
    );
  });
});
