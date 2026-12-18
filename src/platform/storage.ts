/**
 * Browser storage helpers for every module.
 *
 * Existing keys are kept exactly as the source modules wrote them (e.g. `lms_user`), so saved
 * prototype data keeps working. Only *new* keys are namespaced with `moduleKey()`.
 * All calls tolerate storage that is missing, full or holding invalid JSON.
 */

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function defaultStore(): KeyValueStore | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined; // e.g. storage disabled by browser settings
  }
}

/** Namespaced key for new data: `axle.<moduleId>.<name>`. */
export function moduleKey(moduleId: string, name: string): string {
  return `axle.${moduleId}.${name}`;
}

/** Reads JSON. Invalid JSON is removed and the fallback returned. */
export function readJSON<T>(key: string, fallback: T, store = defaultStore()): T {
  if (!store) return fallback;
  try {
    const raw = store.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    try {
      store.removeItem(key);
    } catch {
      /* ignore */
    }
    return fallback;
  }
}

/** Writes JSON. Returns false when storage is unavailable or full. */
export function writeJSON(key: string, value: unknown, store = defaultStore()): boolean {
  if (!store) return false;
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string, store = defaultStore()): void {
  try {
    store?.removeItem(key);
  } catch {
    /* ignore */
  }
}

/** In-memory store, for tests and for browsers without storage. */
export function memoryStore(initial: Record<string, string> = {}): KeyValueStore {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}
