import { useLayoutEffect, useState } from 'react';
import { useAnimate } from '../use-animate.ts';

const visibleMs = 3000;

export function Toast({ message }: { message: string }) {
  const [visible, setVisible] = useState(false);
  const [ref, run] = useAnimate();

  useLayoutEffect(() => {
    if (!visible) return;
    run(
      { translate: ['-50% 16px', '-50% 0px'], opacity: [0, 1] },
      { transition: 'snappy', sound: { start: 'notify' } },
    );
    const timer = setTimeout(() => {
      const exit = run({ translate: '-50% 16px', opacity: 0 }, { transition: 'smooth' });
      void exit?.finished.then(() => setVisible(false));
    }, visibleMs);
    return () => clearTimeout(timer);
  }, [visible, run]);

  return (
    <>
      <button
        type="button"
        className="button"
        data-testid="toast-trigger"
        onClick={() => setVisible(true)}
      >
        Show toast
      </button>
      {visible && (
        <output ref={ref} className="toast" data-testid="toast">
          {message}
        </output>
      )}
    </>
  );
}
