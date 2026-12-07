(function (Scratch) {
  "use strict";
  const { ArgumentType, BlockType, extensions, runtime } = Scratch;

  class EssentialAPIExtension {
    constructor(_runtime) {
      this.runtime = _runtime;
    }

    get api() {
      return typeof window !== "undefined" ? window.EssentialAPI : null;
    }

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
          "---Storage",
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

    available() { return Boolean(this.api && this.api.core && this.api.core.ready()); }
    version() { return this.api ? this.api.core.version() : "Not installed"; }
    uuid() { return this.api ? this.api.utilities.uuid() : ""; }

    clamp(args) {
      const value = Number(args.VALUE), min = Number(args.MIN), max = Number(args.MAX);
      if (!this.api || ![value, min, max].every(Number.isFinite)) return 0;
      return this.api.utilities.clamp(value, Math.min(min, max), Math.max(min, max));
    }

    async sleep(args) {
      if (this.api) await this.api.utilities.sleep(Math.max(0, Math.min(60000, Number(args.MS) || 0)));
    }

    parse(args) {
      try { return JSON.stringify(JSON.parse(String(args.TEXT))); }
      catch (_) { return "JSON Error: invalid input"; }
    }

    stringify(args) { return JSON.stringify(String(args.TEXT)); }

    get(args) {
      if (!this.api) return "";
      const value = this.api.storage.get(String(args.KEY), "");
      return typeof value === "string" ? value : JSON.stringify(value);
    }

    set(args) {
      if (this.api) this.api.storage.set(String(args.KEY), String(args.VALUE));
    }

    remove(args) {
      if (this.api) this.api.storage.remove(String(args.KEY));
    }
  }

  extensions.register(new EssentialAPIExtension(runtime));
})(Scratch);
