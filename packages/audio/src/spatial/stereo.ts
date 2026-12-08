export function panFromRect(
  rect: { left: number; width: number },
  viewportWidth: number,
  width = 0.6,
): number {
  if (viewportWidth <= 0) return 0;
  const centre = rect.left + rect.width / 2;
  const pan = ((centre / viewportWidth) * 2 - 1) * width;
  return Math.min(width, Math.max(-width, pan));
}
