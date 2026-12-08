# Essential API

A free, dependency-free toolkit for Gandi IDE. It contains a Chrome Manifest V3 extension and a standalone Gandi custom extension.

## Install the Chrome extension
1. Download or clone this repository.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the `chrome-extension/` folder.
4. Open or reload Gandi IDE at [getgandi.com](https://getgandi.com/).

The browser extension injects `window.EssentialAPI` into the Gandi page's main JavaScript world using Chrome's MV3 scripting API. It does not rely on adding a script tag to the page, which can be blocked by the site's Content Security Policy.

## Load the Gandi extension
In Gandi IDE, open the **Extensions** tab, choose **Custom**, and load this URL:

`https://raw.githubusercontent.com/CubeHub-studio/essential/main/gandi/essential-api.js`

Gandi custom extensions run in an isolated extension worker. That worker cannot read the page's `window` object, so the Gandi extension includes its own worker-safe implementation of the same Essential API interface. This is intentional: the page runtime and extension-worker runtime are separate JavaScript contexts and do not share memory or storage.

## API surface
Both runtimes provide:
- `core.version()`, `core.ready()`, `core.info()`
- `utilities.uuid()`, `clamp()`, `sleep()`, `isPlainObject()`
- `json.parse()`, `json.stringify()`
- `text.length()`, `upper()`, `lower()`, `trim()`, `reverse()`, `contains()`, `replace()`
- `math.randomInt()`, `round()`, `floor()`, `ceil()`, `abs()`, `mod()`, `mapRange()`
- `time.now()`, `iso()`, `year()`, `month()`, `day()`
- `url.encode()`, `decode()`, `parse()`
- `storage.get()`, `set()`, `remove()`, `clear()`
- `events.on()`, `emit()`, `clear()`
- `network.request()` using normal browser Fetch/CORS rules

Storage is namespaced. The page runtime uses `localStorage`; the Gandi extension worker uses IndexedDB with an in-memory fallback. These stores are separate. Do not store passwords, access tokens, or other secrets.

## Troubleshooting
- After installing or updating the Chrome extension, reload the Gandi tab.
- Confirm the extension is enabled in its popup.
- In the Gandi editor, load the raw Gandi extension URL above from the **Custom** extension section.
- The Gandi blocks should report version `0.2.0` and show `Essential API available?` as true. New Text, Math, Time and URL block categories are included.
- If Chrome blocks injection, open `chrome://extensions`, inspect Essential API's Errors panel, and check that the tab URL is on `https://getgandi.com/` or a subdomain of it.

## Security boundaries
The page runtime has ordinary page privileges only. It receives no Chrome APIs, extension storage, Gandi VM internals, or permission bypass. Network requests obey browser CORS. The Gandi extension uses the documented custom-extension interface and does not access private VM internals.

## Layout
- `chrome-extension/` — MV3 browser extension, popup, dashboard and page runtime
- `gandi/` — standalone Gandi custom extension
- `docs/` — architecture notes

No paid services, account, build step, or third-party packages are required.

## License
MIT. See [LICENSE](LICENSE).
