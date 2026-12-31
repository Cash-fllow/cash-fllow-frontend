import "@testing-library/jest-dom/vitest";

// Modules that touch Supabase validate their public configuration at import
// time. Tests use placeholders so the suite never depends on a local .env file.
process.env.NEXT_PUBLIC_SUPABASE_URL ??= "https://placeholder.supabase.co";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??= "test-publishable-key";

/**
 * Node.js 22+ exposes an inert global `localStorage` unless the process starts
 * with `--localstorage-file`. In the jsdom environment that global can shadow
 * the browser storage the tests expect, which made `localStorage.clear()` throw
 * on newer local runtimes while passing on CI's Node 20. Provide an in-memory
 * implementation when the browser one is unavailable.
 */
function memoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key) {
      store.delete(key);
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
  };
}

function installStorage(name: "localStorage" | "sessionStorage") {
  const existing = (() => {
    try {
      return globalThis[name];
    } catch {
      return undefined;
    }
  })();

  const storage = existing ?? memoryStorage();
  Object.defineProperty(globalThis, name, { configurable: true, value: storage });
  if (typeof window !== "undefined") {
    Object.defineProperty(window, name, { configurable: true, value: storage });
  }
}

installStorage("localStorage");
installStorage("sessionStorage");
