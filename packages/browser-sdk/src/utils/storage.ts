/** Safe localStorage / sessionStorage wrappers. Never throw. */

function get(store: Storage | undefined, key: string): string | null {
  try {
    return store?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function set(store: Storage | undefined, key: string, value: string): boolean {
  try {
    store?.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function del(store: Storage | undefined, key: string): void {
  try {
    store?.removeItem(key);
  } catch {
    /* ignore */
  }
}

const ls = (): Storage | undefined => {
  try {
    return typeof window !== "undefined" ? window.localStorage : undefined;
  } catch {
    return undefined;
  }
};
const ss = (): Storage | undefined => {
  try {
    return typeof window !== "undefined" ? window.sessionStorage : undefined;
  } catch {
    return undefined;
  }
};

export const local = {
  get: (k: string) => get(ls(), k),
  set: (k: string, v: string) => set(ls(), k, v),
  del: (k: string) => del(ls(), k),
};

export const session = {
  get: (k: string) => get(ss(), k),
  set: (k: string, v: string) => set(ss(), k, v),
  del: (k: string) => del(ss(), k),
};
