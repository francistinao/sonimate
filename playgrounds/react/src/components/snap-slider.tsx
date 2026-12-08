import { useIntent } from '@sonimate/react';

const stops = [0, 80, 160, 240];

export function SnapSlider() {
  const knob = useIntent<HTMLDivElement>('drag', {
    axis: 'x',
    bounds: { left: 0, right: 240 },
    snap: { x: stops },
  });
  return (
    <div className="slider" data-testid="slider">
      <div ref={knob} className="slider-knob" data-testid="slider-knob" />
    </div>
  );
}
