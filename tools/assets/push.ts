/**
 * Uploads the heavy files of public/ (src/render/remoteAssets.ts) to the asset host, the Cloudflare R2 bucket
 * behind https://assets.perigee.info/, then writes `assets.json` (./remote.ts), which the production build checks.
 * Only new or changed files are sent (size and MD5 against the bucket's listing); nothing is deleted unless
 * `--prune` is given. Stops at the first failure: run it again to resume.
 *
 *   npm run assets:push -- [--dry-run] [--prune] [--env <file>]
 *
 * Credentials: an R2 API token limited to the bucket (Object Read & Write), in a file outside the repository,
 * by default ~/.perigee/r2.env: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET.
 */
import { DeleteObjectsCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { extname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { ASSET_HOST, MANIFEST_FILE, remoteFiles, unitDigests, type AssetManifest } from './remote';

const { values } = parseArgs({
  options: {
    'dry-run': { type: 'boolean', default: false },
    prune: { type: 'boolean', default: false },
    env: { type: 'string', default: join(homedir(), '.perigee', 'r2.env') },
  },
});

const CONTENT_TYPES: Record<string, string> = {
  '.ktx2': 'image/ktx2',
  '.glb': 'model/gltf-binary',
  '.json': 'application/json',
  '.webp': 'image/webp',
  // Terrain heights: gzip the client inflates itself (src/render/TerrainPatch.ts), not a Content-Encoding.
  '.bin': 'application/octet-stream',
};
/** Every URL carries ?v=<content hash>: a changed file gets a new URL, so a cached copy never goes stale. */
const CACHE_CONTROL = 'public, max-age=31536000, immutable';
const CONCURRENCY = 16;

function readEnv(file: string): Record<string, string> {
  const env: Record<string, string> = {};
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (m?.[1]) env[m[1]] = (m[2] ?? '').replace(/^(["'])(.*)\1$/, '$2');
  }
  for (const key of ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET'])
    if (!env[key]) throw new Error(`${key} missing from ${file}`);
  return env;
}

const env = readEnv(values.env);
const bucket = env['R2_BUCKET'] ?? '';
const s3 = new S3Client({
  region: 'auto',
  endpoint: `https://${env['R2_ACCOUNT_ID']}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: env['R2_ACCESS_KEY_ID'] ?? '',
    secretAccessKey: env['R2_SECRET_ACCESS_KEY'] ?? '',
  },
});

/** The bucket's objects: key → size and ETag (the MD5 of a single-part upload). */
async function listBucket(): Promise<Map<string, { size: number; etag: string }>> {
  const objects = new Map<string, { size: number; etag: string }>();
  let token: string | undefined;
  do {
    const page = await s3.send(new ListObjectsV2Command({ Bucket: bucket, ContinuationToken: token }));
    for (const o of page.Contents ?? [])
      if (o.Key) objects.set(o.Key, { size: o.Size ?? 0, etag: (o.ETag ?? '').replaceAll('"', '') });
    token = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (token);
  return objects;
}

const files = remoteFiles();
console.log(`${files.length} files to serve from ${ASSET_HOST}`);
const remote = await listBucket();
console.log(`${remote.size} objects in the bucket ${bucket}`);

const changed = files.filter((path) => {
  const body = readFileSync(join('public', path));
  const r = remote.get(path);
  return !r || r.size !== body.length || r.etag !== createHash('md5').update(body).digest('hex');
});
const bytes = changed.reduce((sum, path) => sum + readFileSync(join('public', path)).length, 0);
console.log(`${changed.length} new or changed (${(bytes / 1e6).toFixed(1)} MB)`);

const local = new Set(files);
const stale = [...remote.keys()].filter((key) => !local.has(key));
if (stale.length)
  console.log(
    `${stale.length} in the bucket but not here${values.prune ? '' : ' (kept; --prune deletes them)'}`,
  );

if (values['dry-run']) process.exit(0);

let done = 0;
let sent = 0;
const queue = [...changed];
async function worker(): Promise<void> {
  for (let path = queue.shift(); path; path = queue.shift()) {
    const body = readFileSync(join('public', path));
    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: path,
        Body: body,
        ContentType: CONTENT_TYPES[extname(path)] ?? 'application/octet-stream',
        CacheControl: CACHE_CONTROL,
      }),
    );
    done++;
    sent += body.length;
    if (done % 500 === 0 || done === changed.length)
      console.log(`  ${done}/${changed.length} (${(sent / 1e6).toFixed(1)} MB)`);
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

if (values.prune)
  for (let i = 0; i < stale.length; i += 1000) {
    await s3.send(
      new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: { Objects: stale.slice(i, i + 1000).map((Key) => ({ Key })) },
      }),
    );
  }

const manifest: AssetManifest = { host: ASSET_HOST, units: unitDigests('public', files) };
writeFileSync(MANIFEST_FILE, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`${MANIFEST_FILE}: ${Object.keys(manifest.units).length} units`);
