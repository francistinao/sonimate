import { useIntent } from '@sonimate/react';
import { useId } from 'react';
import { usePlayground } from '../config/config-context.tsx';

export function TooltipButton({ label, tip }: { label: string; tip: string }) {
  const { intentOptions } = usePlayground();
  const tooltip = useIntent<HTMLSpanElement>('open', { ...intentOptions, sound: false });
  const id = useId();
  const show = () => void tooltip.show();
  const hide = () => void tooltip.hide();

  return (
    <span className="tooltip-wrap">
      <button
        type="button"
        className="chip"
        aria-describedby={id}
        onPointerEnter={show}
        onPointerLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        {label}
      </button>
      <span ref={tooltip} id={id} role="tooltip" className="tooltip" hidden>
        {tip}
      </span>
    </span>
  );
}
