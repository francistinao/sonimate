const gestures: readonly string[] = ['pointerdown', 'keydown', 'touchend'];

export function onFirstGesture(target: EventTarget, callback: () => void): () => void {
  const handle = () => {
    remove();
    callback();
  };
  const remove = () => {
    for (const gesture of gestures) target.removeEventListener(gesture, handle, true);
  };
  for (const gesture of gestures) target.addEventListener(gesture, handle, true);
  return remove;
}
