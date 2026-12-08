import { describe, expect, it } from 'vitest';
import { createFrameLoop } from '../frameloop/frame-loop.ts';
import { createManualClock } from '../frameloop/manual-clock.ts';
import { animate } from './animate.ts';

describe('animate in the DOM', () => {
  it('stops quietly when its element is removed', async () => {
    const clock = createManualClock();
    const loop = createFrameLoop(clock);
    const div = document.createElement('div');
    div.style.width = '0px';
    document.body.append(div);
    const controls = animate(div, { width: '100px' }, { loop });
    clock.advance(16);
    div.remove();
    clock.advance(16);
    clock.advance(16);
    await expect(controls.finished).resolves.toBeUndefined();
    expect(loop.idle).toBe(true);
  });
});
