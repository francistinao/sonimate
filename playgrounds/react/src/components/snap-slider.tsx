import { useIntent } from '@sonimate/react';
import { usePlayground } from '../config/config-context.tsx';

const stops = [0, 80, 160, 240];

export function SnapSlider() {
  const { config } = usePlayground();
  const { elastic, momentum, reducedMotion } = config.drag;
  const knob = useIntent<HTMLDivElement>('drag', {
    axis: 'x',
    elastic,
    momentum,
    reducedMotion,
    ...(config.intent.sound ? {} : { sound: false }),
    bounds: { left: 0, right: 240 },
    snap: { x: stops },
  });
  return (
    <div className="slider" data-testid="slider">
      <div ref={knob} className="slider-knob" data-testid="slider-knob" />
    </div>
  );
}
