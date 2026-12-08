import { describe, expect, it } from 'vitest';
import { createFrameLoop, defaultFrameLoop } from './frame-loop.ts';
import { createManualClock } from './manual-clock.ts';

describe('frame loop', () => {
  it('runs phases in order within one frame', () => {
    const clock = createManualClock();
    const loop = createFrameLoop(clock);
    const order: string[] = [];
    loop.schedule('postRender', () => order.push('postRender'));
    loop.schedule('render', () => order.push('render'));
    loop.schedule('update', () => order.push('update'));
    loop.schedule('read', () => order.push('read'));
    clock.advance(16);
    expect(order).toEqual(['read', 'update', 'render', 'postRender']);
  });

  it('runs later phases scheduled mid-frame in the same frame and earlier ones next frame', () => {
    const clock = createManualClock();
    const loop = createFrameLoop(clock);
    const order: string[] = [];
    loop.schedule('read', () => {
      order.push('read 1');
      loop.schedule('render', () => {
        order.push('render 1');
        loop.schedule('read', () => order.push('read 2'));
      });
    });
    clock.advance(16);
    expect(order).toEqual(['read 1', 'render 1']);
    clock.advance(16);
    expect(order).toEqual(['read 1', 'render 1', 'read 2']);
  });

  it('keeps keep-alive tasks running until they are removed', () => {
    const clock = createManualClock();
    const loop = createFrameLoop(clock);
    let runs = 0;
    const stop = loop.schedule('update', () => runs++, true);
    clock.advance(16);
    clock.advance(16);
    clock.advance(16);
    stop();
    clock.advance(16);
    expect(runs).toBe(3);
    expect(loop.idle).toBe(true);
  });

  it('reports frame time and the time since the previous frame', () => {
    const clock = createManualClock(1000);
    const loop = createFrameLoop(clock);
    const deltas: number[] = [];
    loop.schedule('update', (frame) => deltas.push(frame.deltaMs), true);
    clock.advance(16);
    clock.advance(8);
    expect(deltas).toEqual([16, 8]);
    expect(loop.timeMs).toBe(1024);
  });

  it('goes idle when nothing is scheduled', () => {
    const clock = createManualClock();
    const loop = createFrameLoop(clock);
    expect(loop.idle).toBe(true);
    const cancel = loop.schedule('read', () => {});
    expect(loop.idle).toBe(false);
    cancel();
    clock.advance(16);
    expect(loop.idle).toBe(true);
  });

  it('can be created on the server without animation frames', () => {
    expect(typeof globalThis.requestAnimationFrame).toBe('undefined');
    expect(defaultFrameLoop().idle).toBe(true);
  });

  it('runs each keep-alive task once per frame when work is scheduled mid-frame', () => {
    const clock = createManualClock();
    const loop = createFrameLoop(clock);
    let runs = 0;
    loop.schedule(
      'update',
      () => {
        runs++;
        loop.schedule('update', () => {});
      },
      true,
    );
    for (let frame = 0; frame < 10; frame++) clock.advance(16);
    expect(runs).toBe(10);
  });
});

describe('frame loop failures', () => {
  it('keeps running other tasks and frames when one task throws', () => {
    const clock = createManualClock();
    const loop = createFrameLoop(clock);
    const ran: number[] = [];
    loop.schedule('update', () => {
      throw new Error('bad task');
    });
    loop.schedule('update', () => ran.push(1));
    expect(() => clock.advance(16)).toThrow('bad task');
    loop.schedule('update', () => ran.push(2));
    clock.advance(16);
    expect(ran).toEqual([1, 2]);
  });
});
