import { describe, expect, it } from 'vitest';
import { press } from './press.ts';

describe('intent audio', () => {
  it('sets up the shared audio engine on first use', () => {
    const element = document.createElement('button');
    document.body.append(element);
    expect(Reflect.get(globalThis, Symbol.for('sonimate.audio'))).toBeUndefined();
    press(element);
    expect(Reflect.get(globalThis, Symbol.for('sonimate.audio'))).toBeDefined();
    element.remove();
  });
});
