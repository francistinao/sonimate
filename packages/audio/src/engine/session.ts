export function preferAmbientSession(): void {
  if (typeof navigator === 'undefined') return;
  const session: unknown = Reflect.get(navigator, 'audioSession');
  if (typeof session === 'object' && session !== null) Reflect.set(session, 'type', 'ambient');
}
