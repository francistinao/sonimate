import { useIntent } from '@sonimate/react';
import { usePlayground } from '../config/config-context.tsx';
import { dragOptionsOf } from '../config/playground-config.ts';

const area = { width: 200, height: 100 };

export function FreeDrag() {
  const { config } = usePlayground();
  const puck = useIntent<HTMLDivElement>('drag', dragOptionsOf(config, area));
  return (
    <div className="drag-area">
      <div ref={puck} className="puck" />
    </div>
  );
}
