import { useCallback, useRef } from 'react';
import { useAnimate } from '../use-animate.ts';

export function Sheet() {
  const dialog = useRef<HTMLDialogElement | null>(null);
  const [animateRef, run] = useAnimate();
  const ref = useCallback(
    (node: HTMLDialogElement | null) => {
      dialog.current = node;
      return animateRef(node);
    },
    [animateRef],
  );

  const open = () => {
    dialog.current?.showModal();
    run(
      { translate: ['0 100%', '0 0'], opacity: [0, 1] },
      { transition: 'smooth', sound: { start: 'open' } },
    );
  };

  const close = () => {
    const exit = run(
      { translate: '0 100%', opacity: 0 },
      { transition: 'smooth', sound: { start: 'close' } },
    );
    void exit?.finished.then(() => dialog.current?.close());
  };

  return (
    <>
      <button type="button" className="button" data-testid="sheet-trigger" onClick={open}>
        Open sheet
      </button>
      <dialog ref={ref} className="sheet" data-testid="sheet">
        <h3>Share</h3>
        <p>Anyone with the link can view this file.</p>
        <button type="button" className="button" data-testid="sheet-close" onClick={close}>
          Done
        </button>
      </dialog>
    </>
  );
}
