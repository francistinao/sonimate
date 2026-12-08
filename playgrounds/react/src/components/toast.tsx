import { useState } from 'react';

export function Toast({ message }: { message: string }) {
  const [visible, setVisible] = useState(false);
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
        <output className="toast" data-testid="toast">
          {message}
        </output>
      )}
    </>
  );
}
