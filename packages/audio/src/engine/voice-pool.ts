export interface VoicePool<T> {
  add(voice: T): T | null;
  remove(voice: T): void;
  items(): IterableIterator<T>;
  readonly size: number;
}

export function createVoicePool<T>(max: number): VoicePool<T> {
  const voices = new Set<T>();
  return {
    add(voice) {
      voices.add(voice);
      if (voices.size <= max) return null;
      const [oldest] = voices;
      if (oldest === undefined) return null;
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
