const textTags = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

export function opensSearch(
  event: { key: string; metaKey: boolean; ctrlKey: boolean },
  target: { tagName: string; isContentEditable: boolean } | null,
): boolean {
  if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) return true;
  if (event.key !== '/') return false;
  return !target || !(textTags.has(target.tagName) || target.isContentEditable);
}
