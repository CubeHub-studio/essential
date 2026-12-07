(() => {
  "use strict";

  // Essential API — Gandi IDE extension
  // Load this file as a custom extension URL in Gandi IDE.
  if (typeof Scratch === "undefined" || !Scratch.extensions) {
    console.error("[Essential API] This file must be loaded by a Scratch-compatible extension loader.");
    return;
  }

  const argumentTypes = Scratch.ArgumentType;
  const blockTypes = Scratch.BlockType;

  class EssentialAPIExtension {
    getInfo() {
      return {
        id: "essentialapi",
        name: "Essential API",
        color1: "#7055D9",
        color2: "#5B43B8",
        color3: "#45338F",
        blocks: [
          { opcode: "version", blockType: blockTypes.REPORTER, text: "Essential API version" },
          { opcode: "uuid", blockType: blockTypes.REPORTER, text: "generate UUID" },
          { opcode: "timestamp", blockType: blockTypes.REPORTER, text: "current timestamp (ms)" },
          { opcode: "clamp", blockType: blockTypes.REPORTER, text: "clamp [VALUE] between [MIN] and [MAX]",
            arguments: {
              VALUE: { type: argumentTypes.NUMBER, defaultValue: 5 },
              MIN: { type: argumentTypes.NUMBER, defaultValue: 0 },
              MAX: { type: argumentTypes.NUMBER, defaultValue: 10 }
            }
          },
          { opcode: "jsonStringify", blockType: blockTypes.REPORTER, text: "JSON stringify [VALUE]",
            arguments: { VALUE: { type: argumentTypes.STRING, defaultValue: "hello" } }
          },
          { opcode: "jsonParse", blockType: blockTypes.REPORTER, text: "JSON parse [JSON] property [PROPERTY]",
            arguments: {
              JSON: { type: argumentTypes.STRING, defaultValue: "{\"message\":\"hello\"}" },
              PROPERTY: { type: argumentTypes.STRING, defaultValue: "message" }
            }
          },
          { opcode: "urlEncode", blockType: blockTypes.REPORTER, text: "URL encode [TEXT]",
            arguments: { TEXT: { type: argumentTypes.STRING, defaultValue: "hello world" } }
          },
          { opcode: "urlDecode", blockType: blockTypes.REPORTER, text: "URL decode [TEXT]",
            arguments: { TEXT: { type: argumentTypes.STRING, defaultValue: "hello%20world" } }
          },
          { opcode: "pageURL", blockType: blockTypes.REPORTER, text: "current page URL" },
          { opcode: "pageHostname", blockType: blockTypes.REPORTER, text: "current page hostname" },
          { opcode: "isGandi", blockType: blockTypes.BOOLEAN, text: "Gandi IDE detected?" }
        ]
      };
    }

    version() { return "1.0.0"; }

    uuid() {
      try {
        if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") {
          return globalThis.crypto.randomUUID();
        }
        const bytes = new Uint8Array(16);
        globalThis.crypto.getRandomValues(bytes);
        bytes[6] = (bytes[6] & 0x0f) | 0x40;
        bytes[8] = (bytes[8] & 0x3f) | 0x80;
        const hex = [...bytes].map(value => value.toString(16).padStart(2, "0")).join("");
        return hex.slice(0, 8) + "-" + hex.slice(8, 12) + "-" +
          hex.slice(12, 16) + "-" + hex.slice(16, 20) + "-" + hex.slice(20);
      } catch (error) {
        return "UUID unavailable: " + error.message;
      }
    }

    timestamp() { return Date.now(); }

    clamp(args) {
      const value = Number(args.VALUE);
      const min = Number(args.MIN);
      const max = Number(args.MAX);
      if (![value, min, max].every(Number.isFinite)) return 0;
      return Math.min(Math.max(value, Math.min(min, max)), Math.max(min, max));
    }

    jsonStringify(args) {
      try {
        const value = JSON.parse(String(args.VALUE));
        return JSON.stringify(value);
      } catch {
        return JSON.stringify(String(args.VALUE));
      }
    }

    jsonParse(args) {
      try {
        const parsed = JSON.parse(String(args.JSON));
        if (!args.PROPERTY) return JSON.stringify(parsed);
        const value = String(args.PROPERTY).split(".").reduce((current, key) => current == null ? undefined : current[key], parsed);
        return value === undefined ? "" : (typeof value === "object" ? JSON.stringify(value) : String(value));
      } catch {
        return "";
      }
    }

    urlEncode(args) {
      try { return encodeURIComponent(String(args.TEXT)); } catch { return ""; }
    }

    urlDecode(args) {
      try { return decodeURIComponent(String(args.TEXT)); } catch { return ""; }
    }

    pageURL() {
      try { return globalThis.location ? globalThis.location.href : ""; } catch { return ""; }
    }

    pageHostname() {
      try { return globalThis.location ? globalThis.location.hostname : ""; } catch { return ""; }
    }

    isGandi() {
      try {
        const host = globalThis.location?.hostname || "";
        return host === "getgandi.com" || host.endsWith(".getgandi.com");
      } catch { return false; }
    }
  }

  Scratch.extensions.register(new EssentialAPIExtension());
  console.info("[Essential API] Gandi extension v1.0.0 registered.");
})();