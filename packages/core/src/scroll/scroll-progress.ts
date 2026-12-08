export type ScrollRange = 'enter-exit' | 'start-end';

export interface ScrollBox {
  top: number;
  height: number;
}

export interface ScrollView {
  scrollTop: number;
  height: number;
  scrollHeight: number;
}

const unit = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0);

export function rangeProgress(range: ScrollRange, box: ScrollBox, view: ScrollView): number {
  if (range === 'start-end') return unit(view.scrollTop / (view.scrollHeight - view.height));
  return unit((view.height - box.top) / (view.height + box.height));
}
