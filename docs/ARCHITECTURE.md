# Architecture

Essential API has two related but separate execution contexts.

## Chrome page runtime

The Manifest V3 service worker watches Gandi tab navigation and uses `chrome.scripting.executeScript` with `world: "MAIN"` to install `window.EssentialAPI`. This avoids relying on a page-created script element, which may be rejected by Content Security Policy. Injection is idempotent and limited to HTTPS `getgandi.com` and its subdomains.

## Gandi extension runtime

Gandi custom extensions execute in an isolated extension worker. A worker has no page `window`, so it cannot directly inspect `window.EssentialAPI`. The Gandi extension therefore initializes a worker-safe Essential API facade on `globalThis` before registering its blocks. Its storage uses IndexedDB with an in-memory fallback.

The page and worker runtimes intentionally expose matching APIs, but they do not share JavaScript objects or storage. A future cross-context bridge would require a documented messaging channel supported by Gandi; this project does not assume one.

## Trust boundaries

- Page runtime is visible to page scripts and is not privileged.
- Gandi extension runtime is isolated in the extension worker.
- Neither runtime exposes Chrome APIs or private VM internals.
- HTTP uses normal Fetch/CORS and site permissions.
- No arbitrary privileged background messaging or permission bypass is provided.
