/** Tiny typed event emitter for internal SDK hooks. */
export class Emitter<EventMap extends Record<string, unknown>> {
  private map = new Map<keyof EventMap, Set<(p: unknown) => void>>();

  on<K extends keyof EventMap>(key: K, fn: (p: EventMap[K]) => void): () => void {
    let set = this.map.get(key);
    if (!set) {
      set = new Set();
      this.map.set(key, set);
    }
    set.add(fn as (p: unknown) => void);
    return () => set!.delete(fn as (p: unknown) => void);
  }

  emit<K extends keyof EventMap>(key: K, payload: EventMap[K]): void {
    const set = this.map.get(key);
    if (!set) return;
    for (const fn of set) {
      try {
        (fn as (p: EventMap[K]) => void)(payload);
      } catch {
        /* listeners must never break the SDK */
      }
    }
  }

  clear(): void {
    this.map.clear();
  }
}
