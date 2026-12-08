import { describe, expect, it } from 'vitest';
import { demoById, demos } from './index.ts';

const scripted = ['motion-with-sound', 'custom-effects', 'sequences', 'scroll-linked'];

function demo(id: string) {
  const found = demoById(id);
  if (!found) throw new Error(`missing demo ${id}`);
  return found;
}

describe('demos', () => {
  it('give code for every framework tab', () => {
    for (const each of demos) {
      const code = each.code(each.initial);
      for (const tab of [code.react, code.vue, code.svelte, code.solid, code.js]) {
        expect(tab.trim(), each.id).not.toBe('');
      }
    }
  });

  it('give the custom animation pages an HTML module script', () => {
    for (const id of scripted) {
      expect(demo(id).code(demo(id).initial).html).toContain('<script type="module">');
    }
  });

  it('drop a sound binding from the code and the curve when it is switched off', () => {
    const motion = demo('motion-with-sound');
    const off = { ...motion.initial, start: false };
    expect(motion.code(motion.initial).react).toContain('start:');
    expect(motion.code(off).react).not.toContain('start:');
    expect(motion.tuning?.moments(motion.initial)).toContain('start');
    expect(motion.tuning?.moments(off)).not.toContain('start');
  });

  it('stagger the sequence by the chosen step', () => {
    const sequences = demo('sequences');
    expect(sequences.code({ ...sequences.initial, each: 0.1 }).js).toContain('stagger(0.1');
    expect(sequences.code({ ...sequences.initial, from: 'center' }).js).toContain(
      "{ from: 'center' }",
    );
  });
});
