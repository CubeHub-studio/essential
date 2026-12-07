# Essential API

A free, dependency-free toolkit for Gandi IDE: a Chrome Manifest V3 extension, a page-world runtime, and a Gandi custom extension.

## Install Chrome extension
1. Download/clone this repository.
2. Open `chrome://extensions` and enable Developer mode.
3. Click **Load unpacked** and select `chrome-extension/`.
4. Open or reload Gandi IDE.

## Add Gandi blocks
Load `gandi/essential-api.js` through Gandi's custom-extension workflow. The Chrome extension must be installed and enabled so `window.EssentialAPI` exists.

## Runtime API
`window.EssentialAPI` provides:
- `core.version()`, `core.ready()`, `core.info()`
- `utilities.uuid()`, `clamp()`, `sleep()`, `isPlainObject()`
- `json.parse()`, `json.stringify()`
- `storage.get()`, `set()`, `remove()`, `clear()` (namespaced localStorage)
- `events.on()`, `emit()`, `clear()`
- `network.request()` (normal page Fetch/CORS behavior)

## Security
The page runtime is not privileged: it exposes no Chrome APIs, extension storage, Gandi VM internals, or permission bypass. Requests follow browser CORS rules. Do not store passwords or tokens in localStorage. This is an initial foundation; test against the current Gandi IDE before publishing.

## Layout
- `chrome-extension/` — browser extension, popup, dashboard and injected runtime
- `gandi/` — Gandi custom extension blocks
- `docs/` — architecture notes

MIT licensed. No paid services or third-party packages required.
