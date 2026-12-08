export interface VoicePool<T> {
  add(voice: T, overlaps: (other: T) => boolean): T | null;
  remove(voice: T): void;
  items(): IterableIterator<T>;
  readonly size: number;
}

export function createVoicePool<T>(max: number): VoicePool<T> {
  const voices = new Set<T>();
  return {
    add(voice, overlaps) {
      const [oldest, ...rest] = [...voices].filter(overlaps);
      voices.add(voice);
      if (oldest === undefined || rest.length + 1 < max) return null;
      voices.delete(oldest);
      return oldest;
    },
    remove(voice) {
      voices.delete(voice);
    },
    items: () => voices.values(),
    get size() {
      return voices.size;
    },
  };
}
