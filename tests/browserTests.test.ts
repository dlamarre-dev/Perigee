import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { alreadyPassed, isHarmless, passedArtifactName } from '../tools/ci/browserTests';

const edited = (path: string, edit: (file: Record<string, never>) => void) => {
  const before = readFileSync(path, 'utf8');
  const file = JSON.parse(before) as Record<string, never>;
  edit(file);
  return { path, before, after: JSON.stringify(file) };
};
const bump = (path: string) => edited(path, (f) => void Object.assign(f, { version: '99.0.0' }));

describe('when CI skips the browser tests', () => {
  it('skips them for version numbers and documentation', () => {
    const lock = edited('package-lock.json', (f) => {
      Object.assign(f, { version: '99.0.0' });
      Object.assign(f['packages']?.[''] ?? {}, { version: '99.0.0' });
    });
    const server = edited('mcp/server.json', (f) => {
      Object.assign(f, { version: '99.0.0' });
      Object.assign(f['packages']?.[0] ?? {}, { version: '99.0.0' });
    });
    expect(
      isHarmless([
        bump('package.json'),
        lock,
        server,
        bump('mcp/package.json'),
        bump('extension/package.json'),
        bump('extension/public/manifest.json'),
        { path: 'CLAUDE.md' },
        { path: 'docs/new.md' },
      ]),
    ).toBe(true);
  });

  it('runs them as soon as anything else changes', () => {
    const dependency = edited('package.json', (f) => {
      Object.assign(f, { version: '99.0.0' });
      Object.assign(f['dependencies'] ?? {}, { three: '^99.0.0' });
    });
    const locked = edited('package-lock.json', (f) => {
      Object.assign(f['packages']?.['node_modules/three'] ?? {}, { version: '99.0.0' });
    });
    const permission = edited('extension/public/manifest.json', (f) => {
      Object.assign(f, { permissions: ['tabs'] });
    });
    for (const change of [
      dependency,
      locked,
      permission,
      { path: 'src/app/main.ts' },
      { path: 'catalog/missions.json' },
      { path: '.github/workflows/ci.yml' },
      { path: 'public/page.md' },
      { path: 'package.json', after: '{}' },
    ])
      expect(isHarmless([{ path: 'README.md' }, change]), change.path).toBe(false);
    expect(isHarmless([])).toBe(false);
  });

  it('trusts only this repository’s own runs, for this exact tree', () => {
    const own = { repository_id: 1, head_repository_id: 1 };
    const artifact = { name: passedArtifactName('abc'), expired: false, workflow_run: own };
    expect(alreadyPassed('abc', [artifact], 1)).toBe(true);
    expect(alreadyPassed('def', [artifact], 1)).toBe(false);
    expect(alreadyPassed('abc', [{ ...artifact, expired: true }], 1)).toBe(false);
    const fork = { ...artifact, workflow_run: { repository_id: 1, head_repository_id: 2 } };
    expect(alreadyPassed('abc', [fork], 1)).toBe(false);
    expect(alreadyPassed('abc', [{ ...artifact, workflow_run: null }], 1)).toBe(false);
  });
});
