(function (Scratch) {
  "use strict";

  const { ArgumentType, BlockType, extensions, runtime } = Scratch;
  const VERSION = "0.2.0";
  const memory = new Map();
  let databasePromise;

  function openDatabase() {
    if (!globalThis.indexedDB) return Promise.resolve(null);
    if (!databasePromise) {
      databasePromise = new Promise((resolve, reject) => {
        const request = indexedDB.open("EssentialAPI", 1);
        request.onupgradeneeded = () => {
          if (!request.result.objectStoreNames.contains("kv")) {
            request.result.createObjectStore("kv");
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      }).catch(() => null);
    }
    return databasePromise;
  }

  async function storageTransaction(mode, operation) {
    const db = await openDatabase();
    if (!db) return undefined;
    return new Promise((resolve, reject) => {
      const transaction = db.transaction("kv", mode);
      const store = transaction.objectStore("kv");
      let request;
      try { request = operation(store); }
      catch (error) { reject(error); return; }
      if (request) {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      } else {
        transaction.oncomplete = () => resolve(undefined);
        transaction.onerror = () => reject(transaction.error);
      }
    });
  }

  const listeners = new Map();
  const api = {
    __essentialApi: true,
    core: {
      version: () => VERSION,
      ready: () => true,
      info: () => ({ name: "Essential API", version: VERSION, platform: "gandi-extension-worker" })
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
    text: {
      length: value => String(value).length,
      upper: value => String(value).toUpperCase(),
      lower: value => String(value).toLowerCase(),
      trim: value => String(value).trim(),
      reverse: value => Array.from(String(value)).reverse().join(""),
      contains: (value, search) => String(value).includes(String(search)),
      replace: (value, search, replacement) => String(value).replaceAll(String(search), String(replacement))
    },
    math: {
      randomInt: (min, max) => {
        min = Math.ceil(Number(min)); max = Math.floor(Number(max));
        if (!Number.isFinite(min) || !Number.isFinite(max) || max < min) throw new RangeError("Invalid random integer range");
        return Math.floor(Math.random() * (max - min + 1)) + min;
      },
      round: value => Math.round(Number(value)),
      floor: value => Math.floor(Number(value)),
      ceil: value => Math.ceil(Number(value)),
      abs: value => Math.abs(Number(value)),
      mod: (a, b) => Number(a) % Number(b),
      mapRange: (value, inMin, inMax, outMin, outMax) => {
        const span = Number(inMax) - Number(inMin);
        if (span === 0) throw new RangeError("Input range cannot be zero");
        return (Number(value) - Number(inMin)) / span * (Number(outMax) - Number(outMin)) + Number(outMin);
      }
    },
    time: {
      now: () => Date.now(),
      iso: () => new Date().toISOString(),
      year: () => new Date().getFullYear(),
      month: () => new Date().getMonth() + 1,
      day: () => new Date().getDate()
    },
    url: {
      encode: value => encodeURIComponent(String(value)),
      decode: value => decodeURIComponent(String(value)),
      parse: value => {
        const parsed = new URL(String(value), "https://example.invalid/");
        return { href: parsed.href, protocol: parsed.protocol, host: parsed.host, hostname: parsed.hostname, pathname: parsed.pathname, search: parsed.search, hash: parsed.hash };
      }
    },
    storage: {
      async get(key, fallback = null) {
        const id = String(key);
        try {
          const value = await storageTransaction("readonly", store => store ? store.get(id) : null);
          return value === undefined ? (memory.has(id) ? memory.get(id) : fallback) : value;
        } catch (_) { return memory.has(id) ? memory.get(id) : fallback; }
      },
      async set(key, value) {
        const id = String(key);
        memory.set(id, value);
        try { await storageTransaction("readwrite", store => store ? store.put(value, id) : null); } catch (_) {}
        return value;
      },
      async remove(key) {
        const id = String(key);
        memory.delete(id);
        try { await storageTransaction("readwrite", store => store ? store.delete(id) : null); } catch (_) {}
      },
      async clear() {
        memory.clear();
        try { await storageTransaction("readwrite", store => store ? store.clear() : null); } catch (_) {}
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
          ok: response.ok, status: response.status, statusText: response.statusText,
          url: response.url, headers: Object.fromEntries(response.headers.entries()),
          text, json: async () => JSON.parse(text)
        };
      }
    },
    gandi: { isGandi: true }
  };

  Object.defineProperty(globalThis, "EssentialAPI", {
    value: Object.freeze(api), configurable: false, enumerable: false, writable: false
  });

  class EssentialAPIExtension {
    getInfo() {
      return {
        id: "essentialApi",
        name: "Essential API",
        color1: "#6556D9",
        color2: "#5143B8",
        color3: "#3D3294",
        doc: "https://github.com/CubeHub-studio/essential",
        blocks: [
          "---Runtime",
          { opcode: "available", blockType: BlockType.BOOLEAN, text: "Essential API available?" },
          { opcode: "version", blockType: BlockType.REPORTER, text: "Essential API version" },
          "---Utilities",
          { opcode: "uuid", blockType: BlockType.REPORTER, text: "generate UUID" },
          {
            opcode: "clamp", blockType: BlockType.REPORTER,
            text: "clamp [VALUE] between [MIN] and [MAX]",
            arguments: {
              VALUE: { type: ArgumentType.NUMBER, defaultValue: 5 },
              MIN: { type: ArgumentType.NUMBER, defaultValue: 0 },
              MAX: { type: ArgumentType.NUMBER, defaultValue: 10 }
            }
          },
          {
            opcode: "sleep", blockType: BlockType.COMMAND,
            text: "wait [MS] milliseconds",
            arguments: { MS: { type: ArgumentType.NUMBER, defaultValue: 500 } }
          },
          "---Text",
          { opcode: "textLength", blockType: BlockType.REPORTER, text: "length of [TEXT]", arguments: { TEXT: { type: ArgumentType.STRING, defaultValue: "hello" } } },
          { opcode: "upper", blockType: BlockType.REPORTER, text: "uppercase [TEXT]", arguments: { TEXT: { type: ArgumentType.STRING, defaultValue: "hello" } } },
          { opcode: "lower", blockType: BlockType.REPORTER, text: "lowercase [TEXT]", arguments: { TEXT: { type: ArgumentType.STRING, defaultValue: "HELLO" } } },
          { opcode: "reverse", blockType: BlockType.REPORTER, text: "reverse text [TEXT]", arguments: { TEXT: { type: ArgumentType.STRING, defaultValue: "hello" } } },
          "---Math",
          { opcode: "randomInt", blockType: BlockType.REPORTER, text: "random integer from [MIN] to [MAX]", arguments: { MIN: { type: ArgumentType.NUMBER, defaultValue: 1 }, MAX: { type: ArgumentType.NUMBER, defaultValue: 10 } } },
          { opcode: "round", blockType: BlockType.REPORTER, text: "round [VALUE]", arguments: { VALUE: { type: ArgumentType.NUMBER, defaultValue: 3.7 } } },
          { opcode: "mod", blockType: BlockType.REPORTER, text: "[A] modulo [B]", arguments: { A: { type: ArgumentType.NUMBER, defaultValue: 10 }, B: { type: ArgumentType.NUMBER, defaultValue: 3 } } },
          "---Time and URLs",
          { opcode: "timestamp", blockType: BlockType.REPORTER, text: "current timestamp (ms)" },
          { opcode: "isoTime", blockType: BlockType.REPORTER, text: "current date and time (ISO)" },
          { opcode: "urlEncode", blockType: BlockType.REPORTER, text: "URL-encode [TEXT]", arguments: { TEXT: { type: ArgumentType.STRING, defaultValue: "hello world" } } },
          { opcode: "urlDecode", blockType: BlockType.REPORTER, text: "URL-decode [TEXT]", arguments: { TEXT: { type: ArgumentType.STRING, defaultValue: "hello%20world" } } },
          "---JSON",
          {
            opcode: "parse", blockType: BlockType.REPORTER,
            text: "parse JSON [TEXT]",
            arguments: { TEXT: { type: ArgumentType.STRING, defaultValue: "{\"a\":1}" } }
          },
          {
            opcode: "stringify", blockType: BlockType.REPORTER,
            text: "JSON-encode text [TEXT]",
            arguments: { TEXT: { type: ArgumentType.STRING, defaultValue: "hello" } }
          },
          "---Storage (project extension worker)",
          {
            opcode: "get", blockType: BlockType.REPORTER,
            text: "get stored value [KEY]",
            arguments: { KEY: { type: ArgumentType.STRING, defaultValue: "score" } }
          },
          {
            opcode: "set", blockType: BlockType.COMMAND,
            text: "store [VALUE] as [KEY]",
            arguments: {
              VALUE: { type: ArgumentType.STRING, defaultValue: "0" },
              KEY: { type: ArgumentType.STRING, defaultValue: "score" }
            }
          },
          {
            opcode: "remove", blockType: BlockType.COMMAND,
            text: "remove stored key [KEY]",
            arguments: { KEY: { type: ArgumentType.STRING, defaultValue: "score" } }
          }
        ]
      };
    }

    textLength(args) { return api.text.length(args.TEXT); }
    upper(args) { return api.text.upper(args.TEXT); }
    lower(args) { return api.text.lower(args.TEXT); }
    reverse(args) { return api.text.reverse(args.TEXT); }
    randomInt(args) {
      try { return api.math.randomInt(args.MIN, args.MAX); }
      catch (_) { return 0; }
    }
    round(args) { return api.math.round(args.VALUE); }
    mod(args) {
      const divisor = Number(args.B);
      return divisor === 0 ? 0 : api.math.mod(args.A, divisor);
    }
    timestamp() { return api.time.now(); }
    isoTime() { return api.time.iso(); }
    urlEncode(args) { return api.url.encode(args.TEXT); }
    urlDecode(args) {
      try { return api.url.decode(args.TEXT); }
      catch (_) { return "URL Error: invalid encoding"; }
    }
    available() { return Boolean(globalThis.EssentialAPI?.core?.ready()); }
    version() { return globalThis.EssentialAPI.core.version(); }
    uuid() { return globalThis.EssentialAPI.utilities.uuid(); }
    clamp(args) {
      const value = Number(args.VALUE), min = Number(args.MIN), max = Number(args.MAX);
      if (![value, min, max].every(Number.isFinite)) return 0;
      return api.utilities.clamp(value, Math.min(min, max), Math.max(min, max));
    }
    async sleep(args) {
      await api.utilities.sleep(Math.max(0, Math.min(60000, Number(args.MS) || 0)));
    }
    parse(args) {
      try { return JSON.stringify(api.json.parse(args.TEXT)); }
      catch (_) { return "JSON Error: invalid input"; }
    }
    stringify(args) { return api.json.stringify(String(args.TEXT)); }
    async get(args) {
      const value = await api.storage.get(String(args.KEY), "");
      return typeof value === "string" ? value : JSON.stringify(value);
    }
    async set(args) { await api.storage.set(String(args.KEY), String(args.VALUE)); }
    async remove(args) { await api.storage.remove(String(args.KEY)); }
  }

  extensions.register(new EssentialAPIExtension(runtime));
})(Scratch);
