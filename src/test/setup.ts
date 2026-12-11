import "fake-indexeddb/auto";
import { beforeEach } from "vitest";

function createStorage(): Storage {
  const map = new Map<string, string>();

  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key: string) => (map.has(String(key)) ? map.get(String(key))! : null),
    key: (index: number) => Array.from(map.keys())[index] ?? null,
    removeItem: (key: string) => {
      map.delete(String(key));
    },
    setItem: (key: string, value: string) => {
      map.set(String(key), String(value));
    },
  };
}

// Install the shims unconditionally: probing globalThis.localStorage makes
// Node print an ExperimentalWarning.
for (const name of ["localStorage", "sessionStorage"] as const) {
  Object.defineProperty(globalThis, name, {
    value: createStorage(),
    configurable: true,
    writable: true,
  });
}

beforeEach(() => {
  globalThis.localStorage.clear();
  globalThis.sessionStorage.clear();
});
