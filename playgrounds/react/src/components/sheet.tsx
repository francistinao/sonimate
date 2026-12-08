import { useIntent } from '@sonimate/react';

export function Sheet() {
  const sheet = useIntent<HTMLDialogElement>('open');
  return (
    <>
      <button
        type="button"
        className="button"
        data-testid="sheet-trigger"
        onClick={() => void sheet.show()}
      >
        Open sheet
      </button>
      <dialog ref={sheet} className="sheet" data-testid="sheet">
        <h3>Share</h3>
        <p>Anyone with the link can view this file.</p>
        <button
          type="button"
          className="button"
          data-testid="sheet-close"
          onClick={() => void sheet.hide()}
        >
          Done
        </button>
      </dialog>
    </>
  );
}
