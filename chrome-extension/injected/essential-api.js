(() => {
  "use strict";
  if (globalThis.EssentialAPI?.__essentialApi) return;

  const VERSION = "0.1.1";
  const PREFIX = "essential-api:";
  const listeners = new Map();

  const api = {
    __essentialApi: true,
    core: {
      version: () => VERSION,
      ready: () => true,
      info: () => ({ name: "Essential API", version: VERSION, platform: "browser-page" })
    },
    utilities: {
      uuid: () => globalThis.crypto?.randomUUID
        ? crypto.randomUUID()
        : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
            const r = Math.random() * 16 | 0;
            return (c === "x" ? r : (r & 3 | 8)).toString(16);
          }),
      clamp: (value, min, max) => Math.min(Number(max), Math.max(Number(min), Number(value))),
      sleep: ms => new Promise(resolve => setTimeout(resolve, Math.max(0, Number(ms) || 0))),
      isPlainObject: value => Object.prototype.toString.call(value) === "[object Object]"
    },
    json: {
      parse: text => JSON.parse(String(text)),
      stringify: value => JSON.stringify(value)
    },
    storage: {
      get(key, fallback = null) {
        try {
          const raw = localStorage.getItem(PREFIX + String(key));
          return raw === null ? fallback : JSON.parse(raw);
        } catch (_) { return fallback; }
      },
      set(key, value) {
        localStorage.setItem(PREFIX + String(key), JSON.stringify(value));
        return value;
      },
      remove(key) { localStorage.removeItem(PREFIX + String(key)); },
      clear() {
        Object.keys(localStorage).filter(key => key.startsWith(PREFIX))
          .forEach(key => localStorage.removeItem(key));
      }
    },
    events: {
      on(name, callback) {
        if (typeof callback !== "function") throw new TypeError("callback must be a function");
        const key = String(name);
        if (!listeners.has(key)) listeners.set(key, new Set());
        listeners.get(key).add(callback);
        return () => listeners.get(key)?.delete(callback);
      },
      emit(name, detail) {
        for (const callback of listeners.get(String(name)) || []) {
          try { callback(detail); } catch (error) { console.error("[Essential API]", error); }
        }
      },
      clear(name) { listeners.delete(String(name)); }
    },
    network: {
      async request(url, options = {}) {
        const response = await fetch(String(url), options);
        const text = await response.text();
        return {
          ok: response.ok,
          status: response.status,
          statusText: response.statusText,
          url: response.url,
          headers: Object.fromEntries(response.headers.entries()),
          text,
          json: async () => JSON.parse(text)
        };
      }
    },
    gandi: {
      isGandi: location.hostname === "getgandi.com" || location.hostname.endsWith(".getgandi.com"),
      projectUrl: location.href
    }
  };

  Object.defineProperty(globalThis, "EssentialAPI", {
    value: Object.freeze(api),
    configurable: false,
    enumerable: false,
    writable: false
  });
  globalThis.dispatchEvent?.(new CustomEvent("essential-api:ready", {
    detail: { version: VERSION }
  }));
})();
