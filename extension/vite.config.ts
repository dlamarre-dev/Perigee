/**
 * Builds the browser extension (extension/: side panel and service worker) into extension/dist, ready to load
 * unpacked or to zip for the stores (`npm run ext:build`). Everything is bundled: Manifest V3 runs no remote code
 * (the 3D view is a page of perigee.info in an iframe, not code of the extension).
 *
 * `PERIGEE_EXT_SITE=http://localhost:4180/Perigee/` builds a development copy reading a local Perigee site instead
 * (localhost only; tools/extension/zip.ts makes no store zip of it).
 */
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { thirdPartyLicenses } from '../tools/build/thirdPartyLicenses.ts';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root,
  base: './',
  publicDir: 'public',
  plugins: [thirdPartyLicenses('The Perigee.info – space live tracker extension')],
  define: { __PERIGEE_EXT_SITE__: JSON.stringify(process.env['PERIGEE_EXT_SITE'] ?? '') },
  resolve: {
    // satellite.js's WebAssembly builds: unused by the engine, and forbidden in extension pages (src/noWasm.ts).
    alias: [
      {
        find: /^#wasm-(single|multi)-thread$/,
        replacement: fileURLToPath(new URL('src/noWasm.ts', import.meta.url)),
      },
    ],
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'chrome116',
    // Readable bundles help the stores' review; the size stays small.
    minify: false,
    sourcemap: false,
    modulePreload: { polyfill: false },
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        panel: fileURLToPath(new URL('panel.html', import.meta.url)),
        background: fileURLToPath(new URL('src/background.ts', import.meta.url)),
      },
      output: {
        entryFileNames: (chunk) =>
          chunk.name === 'background' ? 'background.js' : 'assets/[name]-[hash].js',
      },
    },
  },
});
