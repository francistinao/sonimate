import { useRef } from 'react';

export function Sheet() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className="button"
        data-testid="sheet-trigger"
        onClick={() => dialog.current?.showModal()}
      >
        Open sheet
      </button>
      <dialog ref={dialog} className="sheet" data-testid="sheet">
        <h3>Share</h3>
        <p>Anyone with the link can view this file.</p>
        <button
          type="button"
          className="button"
          data-testid="sheet-close"
          onClick={() => dialog.current?.close()}
        >
          Done
        </button>
      </dialog>
    </>
  );
}
