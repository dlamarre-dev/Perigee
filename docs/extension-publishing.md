# Publishing the browser extension (Perigee.info – space live tracker)

The extension (`extension/`) shows Perigee's 3D view and three live object trackers in the side panel of Chrome
and Edge. The same package goes to the Chrome Web Store and to Edge Add-ons; the listing texts and images are in
`extension/store/`.

Published listings:

- Chrome Web Store: https://chromewebstore.google.com/detail/perigeeinfo-%E2%80%93-space-live/bejnfncplllildcnbihjkkbpddocmlgg
  (item id `bejnfncplllildcnbihjkkbpddocmlgg`)
- Edge Add-ons: https://microsoftedge.microsoft.com/addons/detail/perigeeinfo-%E2%80%93-space-live/cciphmoflioghekmbcemhoajbgmoijle
  (product id `cciphmoflioghekmbcemhoajbgmoijle`)

## What it is

- **Manifest V3** (`extension/public/manifest.json`), Chrome/Edge 116+ (side panel API).
- **Side panel** `panel.html` (`extension/src/panel.ts`). At the top, perigee.info in embed mode in an iframe,
  driven by the embed API (`perigee:v1`: `track`, `bare`, `fit`, `follow`; `src/app/embedApi.ts`). Below, three
  slots: search from the first letter (`Engine.suggest`, `src/engine/suggest.ts`) and live readings
  (`src/landing/readings.ts`), computed by the headless engine bundled in the extension from the data published
  on perigee.info. perigee.info answers with `Access-Control-Allow-Origin: *`, so the extension needs no host
  permission.
- **Service worker** `background.js`: the toolbar button opens the side panel. Nothing else.
- **Permissions**: `sidePanel`, `storage`. No host permissions, no content script.
- **Storage**: `chrome.storage.sync` holds the three objects and the language (`extension/src/store.ts`); the
  Cache Storage holds the published data files (`extension/src/cache.ts`).
- **No remote code**: everything is bundled (Vite, unminified for review); the iframe is a web page, not code
  run by the extension. satellite.js's WebAssembly builds are left out (`extension/src/noWasm.ts`).
- **Languages**: the browser's language, French or else English, until the visitor picks one (`_locales/`, `extension/src/strings.ts`, `src/i18n`).

## Building

```bash
npm run ext:build        # extension/dist (load unpacked) + extension/perigee-live-tracker-<version>.zip
```

`tools/extension/zip.ts` checks that `manifest.json` and `extension/package.json` carry the same version and that
the build holds no `.wasm`. Try it: `chrome://extensions` (or `edge://extensions`) → Developer mode → Load
unpacked → `extension/dist`, then click the toolbar icon (pin it first).

For local work against the dev server, open the panel page with `?site=http://localhost:5173/Perigee/` (only
`localhost` and `127.0.0.1` are accepted); the dev server sends no CORS header to `chrome-extension://` pages, so
`tests/e2e/extension.spec.ts` and `tools/screenshots/store.ts` add it with a Playwright route.

To try the real side panel against a local build of the site (before a deploy):

```bash
npm run build
node --input-type=module -e "import { preview } from 'vite'; (await preview({ preview: { port: 4180, cors: true } })).printUrls();"
PERIGEE_EXT_SITE=http://localhost:4180/Perigee/ npm run ext:build   # development copy, no store zip
```

then reload `extension/dist` in `chrome://extensions`. Run `npm run ext:build` again before zipping for a store.

## Releasing

1. Bump `version` in `extension/package.json` and `extension/public/manifest.json` (the stores refuse a version
   already uploaded).
2. Merge, then tag the squash commit `ext-v<version>` and push the tag. `ext-release.yml` builds the zip and
   attaches it to a GitHub release.
3. Upload that zip by hand to both stores (below). Reviews take from a few hours to a few days.

## Chrome Web Store (first time)

1. Developer account: https://chrome.google.com/webstore/devconsole — one-time registration fee (US$5),
   account verification, and a contact e-mail address (shown to users only when you choose so).
2. **Add new item** → upload the zip.
3. **Store listing** (from `extension/store/listing.en.md`, then the French texts as a second language):
   - Description: the detailed description.
   - Category: Education. Language: English (add French).
   - Graphic assets: icon 128 × 128 (`extension/public/icons/icon-128.png`), screenshots 1280 × 800
     (`extension/store/images/<lang>/screenshot-*.jpg`, up to 5 per language), small promo tile 440 × 280
     (`promo-440x280.jpg`), marquee 1400 × 560 (`marquee-1400x560.jpg`, optional). Every store image also exists
     as `.png` (same capture, lossless), for stores that ask for PNG; `tools/screenshots/store.ts` writes both.
   - Official URL / homepage: https://perigee.info/ ; support URL: https://github.com/dlamarre-dev/Perigee/issues
4. **Privacy practices**:
   - Single purpose: _Show Perigee's live 3D view of objects in space and track up to three of them in the side
     panel._
   - Permission justifications:
     - `sidePanel`: _The extension's whole interface is a side panel opened from its toolbar button._
     - `storage`: _Remembers the three objects chosen and the interface language between sessions._
   - Remote code: **No** (all code is in the package; the side panel embeds the public website perigee.info in
     an iframe, which is a web page, not code executed by the extension).
   - Data usage: collects nothing; tick none of the categories; certify the three statements.
   - Privacy policy URL: https://perigee.info/privacy.html#extension
5. **Distribution**: public, all regions, free.
6. Submit for review.

## Edge Add-ons (first time)

1. Partner Center account (free): https://partner.microsoft.com/dashboard/microsoftedge/overview
2. **Create new extension** → upload the same zip.
3. Availability: public, all markets.
4. Properties: category Education; privacy policy URL as above; website https://perigee.info/; support
   https://github.com/dlamarre-dev/Perigee/issues.
5. Store listings: English and French, from `extension/store/listing.*.md`; same images (Edge asks for 1280 × 800
   or 640 × 400 screenshots, a 440 × 280 small promo tile and optional 1400 × 560 large promo tile).
6. Notes for certification (optional field): _No account or setup needed: click the toolbar icon to open the
   side panel, type "ISS" in the first slot and pick the first suggestion. The 3D view is the public website
   perigee.info in embed mode._
7. Publish.

## Review notes (both stores)

- The extension makes no request to third parties: it loads perigee.info (the project's own site) in the panel
  and fetches its published data files.
- Unminified code; source: https://github.com/dlamarre-dev/Perigee/tree/master/extension (MIT).
- Third-party licences: `THIRD_PARTY_LICENSES.md` in the package.
