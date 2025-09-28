// lib/patchLocalStorage.ts

if (typeof window !== "undefined") {
  const originalLocalStorage = window.localStorage;

  const safeLocalStorage = {
    getItem: (key: string) => {
      try {
        return originalLocalStorage.getItem(key);
      } catch {
        return null;
      }
    },
    setItem: (key: string, value: string) => {
      try {
        originalLocalStorage.setItem(key, value);
      } catch {}
    },
    removeItem: (key: string) => {
      try {
        originalLocalStorage.removeItem(key);
      } catch {}
    },
    clear: () => {
      try {
        originalLocalStorage.clear();
      } catch {}
    },
  };

  Object.defineProperty(window, "localStorage", {
    value: safeLocalStorage,
    configurable: false,
    writable: false,
  });
}
