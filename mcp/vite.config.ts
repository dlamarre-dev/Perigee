/**
 * Bundles the MCP server (mcp/src/cli.ts) with the engine, the catalogues and its npm dependencies into
 * mcp/dist/perigee-mcp.js, so the published package has no dependencies to install: only the SDK parts the stdio
 * server uses ship (not its HTTP transports, express, hono or cross-spawn). Run from the repository root:
 * `npm run mcp:build`. A dependency fix reaches users with the next perigee-mcp release.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { thirdPartyLicenses } from '../tools/build/thirdPartyLicenses.ts';

const pkg = JSON.parse(readFileSync('mcp/package.json', 'utf8')) as { version: string };

export default defineConfig({
  define: { __PERIGEE_MCP_VERSION__: JSON.stringify(pkg.version) },
  publicDir: false,
  plugins: [thirdPartyLicenses('perigee-mcp.js')],
  resolve: {
    alias: [
      {
        // The SDK server's default JSON Schema validator (ajv, elicitation only): see noJsonSchemaValidator.ts.
        find: /^\.\.\/validation\/ajv-provider\.js$/,
        replacement: fileURLToPath(new URL('src/noJsonSchemaValidator.ts', import.meta.url)),
      },
    ],
  },
  ssr: { noExternal: true, target: 'node' },
  build: {
    ssr: 'mcp/src/cli.ts',
    outDir: 'mcp/dist',
    emptyOutDir: true,
    target: 'node20',
    sourcemap: false,
    // Minified: the catalogues and region outlines would otherwise be pretty-printed object literals (~1.3 MB).
    minify: true,
    rollupOptions: {
      external: (id) => id.startsWith('node:'),
      output: { entryFileNames: 'perigee-mcp.js', format: 'es' },
    },
  },
});
