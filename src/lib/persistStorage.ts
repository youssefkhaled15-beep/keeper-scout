import type { StateStorage } from 'zustand/middleware';

type ErrorListener = (err: unknown) => void;
let listener: ErrorListener | null = null;

/** Register a callback for failed writes (e.g. quota exceeded). */
export function onStorageError(fn: ErrorListener | null): void {
  listener = fn;
}

/** localStorage wrapper that never throws on write; failures are reported to the listener. */
export const safeLocalStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch (err) {
      listener?.(err);
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      /* ignore */
    }
  },
};
