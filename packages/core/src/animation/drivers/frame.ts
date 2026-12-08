import type { FrameLoop } from '../../frameloop/frame-loop.ts';

export interface FrameDriver {
  stop(): void;
}

export function frameDriver(
  loop: FrameLoop,
  update: (nowMs: number) => void,
  render: () => void,
): FrameDriver {
  const stopUpdate = loop.schedule('update', (frame) => update(frame.timeMs), true);
  const stopRender = loop.schedule('render', render, true);
  return {
    stop() {
      stopUpdate();
      stopRender();
    },
  };
}
