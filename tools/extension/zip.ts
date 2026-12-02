/**
 * Packs extension/dist into extension/perigee-live-tracker-<version>.zip for the Chrome Web Store and Edge Add-ons
 * (run by `npm run ext:build`). Checks first that manifest.json and package.json carry the same version and that
 * the build holds no WebAssembly (the extension's pages forbid it). A plain ZIP writer (deflate from node:zlib),
 * files in a fixed order with a fixed date, so the same build gives the same archive.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { crc32, deflateRawSync } from 'node:zlib';

const root = 'extension';
const dist = join(root, 'dist');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { version: string };
const manifest = JSON.parse(readFileSync(join(dist, 'manifest.json'), 'utf8')) as { version: string };
if (manifest.version !== pkg.version)
  throw new Error(`manifest.json ${manifest.version} ≠ extension/package.json ${pkg.version}`);

function files(dir: string): string[] {
  return readdirSync(dir)
    .flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? files(path) : [path];
    })
    .sort();
}

const list = files(dist);
const wasm = list.filter((f) => f.endsWith('.wasm'));
if (wasm.length) throw new Error(`WebAssembly in the build: ${wasm.join(', ')}`);

// 2026-01-01 00:00 in MS-DOS date and time.
const DOS_TIME = 0;
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;
const locals: Buffer[] = [];
const centrals: Buffer[] = [];
let offset = 0;
for (const path of list) {
  const name = Buffer.from(relative(dist, path).split('\\').join('/'), 'utf8');
  const data = readFileSync(path);
  const packed = deflateRawSync(data, { level: 9 });
  const crc = crc32(data);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0x0800, 6); // UTF-8 names
  local.writeUInt16LE(8, 8); // deflate
  local.writeUInt16LE(DOS_TIME, 10);
  local.writeUInt16LE(DOS_DATE, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(packed.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(name.length, 26);
  locals.push(local, name, packed);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(8, 10);
  central.writeUInt16LE(DOS_TIME, 12);
  central.writeUInt16LE(DOS_DATE, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(packed.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(name.length, 28);
  central.writeUInt32LE(offset, 42);
  centrals.push(central, name);
  offset += local.length + name.length + packed.length;
}
const centralSize = centrals.reduce((n, b) => n + b.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(list.length, 8);
end.writeUInt16LE(list.length, 10);
end.writeUInt32LE(centralSize, 12);
end.writeUInt32LE(offset, 16);
if (process.env['PERIGEE_EXT_SITE']) {
  console.log(`Development build (reads ${process.env['PERIGEE_EXT_SITE']}): no store zip.`);
  process.exit(0);
}
const out = join(root, `perigee-live-tracker-${pkg.version}.zip`);
const zip = Buffer.concat([...locals, ...centrals, end]);
writeFileSync(out, zip);
console.log(`${out}: ${list.length} files, ${(zip.length / 1024).toFixed(0)} KB`);
