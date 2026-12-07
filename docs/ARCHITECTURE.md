# Architecture

The MV3 content script runs in Chrome's isolated world and inserts the web-accessible runtime into Gandi's page world. The Gandi custom extension registers Scratch-style blocks and calls the public `window.EssentialAPI` interface.

## Trust boundaries
- The page runtime is public page-world JavaScript.
- It receives no Chrome APIs or extension storage.
- The background worker only persists the enable preference.
- HTTP uses native Fetch and normal browser CORS.
- No VM internals, arbitrary script execution, or permission bypass.

Add new modules in `chrome-extension/injected/essential-api.js`, document them in README, and expose only safe/useful block operations in the Gandi extension.
