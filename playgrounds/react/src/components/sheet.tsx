import { useIntent } from '@sonimate/react';
import { usePlayground } from '../config/config-context.tsx';

export function Sheet() {
  const { intentOptions } = usePlayground();
  const sheet = useIntent<HTMLDialogElement>('open', intentOptions);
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
