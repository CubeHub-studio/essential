# Essential API

A collection of reusable API resources for Gandi IDE extension developers.

## GitHub Pages

The main website is served from the root of the `main` branch.

- Website: https://cubehub-studio.github.io/essential/
- Gandi extension JavaScript: https://cubehub-studio.github.io/essential/extension.js

Load the extension URL above using Gandi IDE's custom extension loader.

## Files

- `index.html` — project landing page and installation instructions.
- `extension.js` — standalone Gandi/Scratch-compatible extension.

## Current blocks

- Essential API version
- Generate UUID
- Current timestamp
- Clamp a number
- JSON stringify / parse property
- URL encode / decode
- Current page URL / hostname
- Gandi IDE detected?

## Publishing

In GitHub, open **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, then save. GitHub Pages is free for public repositories.

After publishing, verify that `/extension.js` returns JavaScript rather than an HTML page. Updates to `extension.js` will use the same stable URL after deployment completes.

## Compatibility note

This is an initial Gandi extension scaffold. It uses the Scratch-compatible extension registration API. Test it in Gandi IDE; browser sandboxing, supported argument types and Gandi-specific API differences may affect compatibility.
