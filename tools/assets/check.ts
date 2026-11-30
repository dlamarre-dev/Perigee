/**
 * CI check (no network, no credentials): every heavy file of public/ served from the asset host
 * (src/render/remoteAssets.ts) matches `assets.json`, which only `npm run assets:push` writes, after a complete
 * upload. A pull request that adds or changes a terrain, an 8k map or a full-quality model without uploading it
 * fails here, before the merge, instead of at the deployment.
 *
 *   npm run assets:check
 */
import { readManifest, unitDigests, unpushedUnits } from './remote';

const missing = unpushedUnits(unitDigests(), readManifest());
if (missing.length) {
  console.error(
    `Heavy files not uploaded to the asset host (run \`npm run assets:push\` and commit assets.json):\n  ${missing.join('\n  ')}`,
  );
  process.exit(1);
}
console.log('assets.json matches public/: the asset host has every heavy file.');
