/**
 * Whether CI must run the browser tests (Playwright, about 12 of its 13 minutes). Skipped only when:
 * - the change touches nothing but documentation (*.md) and the project's own version numbers, compared by content:
 *   a dependency edited in the same package.json still runs them;
 * - or, on a push to the default branch, this exact content (git tree) already passed them in its pull request,
 *   which left an artifact named after the tree (.github/workflows/ci.yml).
 * Everything else, and any doubt or error, runs them. The other checks always run.
 *
 *   npx tsx tools/ci/browserTests.ts     (in GitHub Actions; writes `needed` and `artifact` to GITHUB_OUTPUT)
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';

type Json = Record<string, unknown>;

/** Files whose own version numbers may change alone, with the objects that carry them. */
const VERSIONED: Readonly<Record<string, (file: Json) => unknown[]>> = {
  'package.json': (f) => [f],
  'package-lock.json': (f) => [f, (f['packages'] as Json | undefined)?.['']],
  'mcp/package.json': (f) => [f],
  'mcp/server.json': (f) => [f, ...((f['packages'] as unknown[] | undefined) ?? [])],
  'extension/package.json': (f) => [f],
  'extension/public/manifest.json': (f) => [f],
};

function withoutVersion(path: string, text: string): Json {
  const file = JSON.parse(text) as Json;
  for (const o of VERSIONED[path]?.(file) ?? [])
    if (typeof o === 'object' && o !== null) delete (o as Json)['version'];
  return file;
}

export interface FileChange {
  readonly path: string;
  /** Contents before and after; undefined when the file did not exist. */
  readonly before?: string | undefined;
  readonly after?: string | undefined;
}

/** Documentation: read by no build, page or test (those of public/ and extension/ are shipped). */
const isDocumentation = (path: string): boolean =>
  path.endsWith('.md') && !path.startsWith('public/') && !path.startsWith('extension/');

/** The change cannot alter what the browser tests exercise. An empty list proves nothing: false. */
export function isHarmless(changes: readonly FileChange[]): boolean {
  return (
    changes.length > 0 &&
    changes.every(({ path, before, after }) => {
      if (isDocumentation(path)) return true;
      if (!Object.hasOwn(VERSIONED, path) || before === undefined || after === undefined) return false;
      return isDeepStrictEqual(withoutVersion(path, before), withoutVersion(path, after));
    })
  );
}

export interface PassedArtifact {
  readonly name: string;
  readonly expired: boolean;
  readonly workflow_run?: { readonly repository_id?: number; readonly head_repository_id?: number } | null;
}

export const passedArtifactName = (tree: string): string => `browser-tests-passed-${tree}`;

/** This tree passed in a run of this repository's own branches (a fork's run could name any artifact). */
export function alreadyPassed(
  tree: string,
  artifacts: readonly PassedArtifact[],
  repositoryId: number,
): boolean {
  return artifacts.some(
    (a) =>
      a.name === passedArtifactName(tree) &&
      !a.expired &&
      a.workflow_run?.repository_id === repositoryId &&
      a.workflow_run.head_repository_id === repositoryId,
  );
}

const git = (...args: string[]): string =>
  execFileSync('git', args, {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

/** The commit the change is compared with, or undefined when it is not known for sure. */
function baseCommit(event: string, defaultBranch: string): string | undefined {
  // A pull request is checked out as its merge into the base branch: the first parent is that branch.
  if (event === 'pull_request') {
    const parents = git('rev-list', '--parents', '-n', '1', 'HEAD').trim().split(' ').slice(1);
    return parents.length === 2 ? parents[0] : undefined;
  }
  const from =
    event === 'push' ? process.env['BEFORE'] : event === 'workflow_dispatch' ? defaultBranch : undefined;
  if (!from || /^0+$/.test(from)) return undefined;
  git('fetch', '--no-tags', '--depth=1', 'origin', from);
  return git('rev-parse', 'FETCH_HEAD').trim();
}

function changesSince(base: string): FileChange[] {
  // -z: paths unquoted; no rename detection: a rename is a deletion and an addition.
  const fields = git('diff', '--name-status', '--no-renames', '-z', base, 'HEAD').split('\0').filter(Boolean);
  const changes: FileChange[] = [];
  for (let i = 0; i + 1 < fields.length; i += 2) {
    const [status, path = ''] = [fields[i], fields[i + 1]];
    const read = (ref: string): string | undefined =>
      Object.hasOwn(VERSIONED, path) ? git('show', `${ref}:${path}`) : undefined;
    changes.push({
      path,
      before: status === 'A' ? undefined : read(base),
      after: status === 'D' ? undefined : read('HEAD'),
    });
  }
  return changes;
}

async function passedInPullRequest(tree: string): Promise<boolean> {
  const { GITHUB_API_URL, GITHUB_REPOSITORY, GITHUB_REPOSITORY_ID, GH_TOKEN } = process.env;
  const url = `${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/actions/artifacts?name=${passedArtifactName(tree)}`;
  const res = await fetch(url, {
    headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${GH_TOKEN}` },
  });
  if (!res.ok) throw new Error(`GitHub API: HTTP ${res.status}`);
  const { artifacts } = (await res.json()) as { artifacts: PassedArtifact[] };
  return alreadyPassed(tree, artifacts, Number(GITHUB_REPOSITORY_ID));
}

async function decide(tree: string): Promise<{ needed: boolean; reason: string }> {
  const event = process.env['GITHUB_EVENT_NAME'] ?? '';
  const base = baseCommit(event, process.env['DEFAULT_BRANCH'] ?? 'master');
  if (base && isHarmless(changesSince(base)))
    return { needed: false, reason: 'only documentation or version numbers changed' };
  if (event === 'push' && (await passedInPullRequest(tree)))
    return { needed: false, reason: 'this exact content already passed them in its pull request' };
  return { needed: true, reason: 'the change may affect the site' };
}

async function main(): Promise<void> {
  const tree = git('rev-parse', 'HEAD^{tree}').trim();
  const { needed, reason } = await decide(tree).catch((err: unknown) => ({
    needed: true,
    reason: `could not tell (${err instanceof Error ? err.message.split('\n')[0] : String(err)})`,
  }));
  const line = `Browser tests ${needed ? 'run' : 'skipped'}: ${reason}.`;
  console.log(line);
  if (process.env['GITHUB_OUTPUT'])
    appendFileSync(process.env['GITHUB_OUTPUT'], `needed=${needed}\nartifact=${passedArtifactName(tree)}\n`);
  if (process.env['GITHUB_STEP_SUMMARY']) appendFileSync(process.env['GITHUB_STEP_SUMMARY'], `${line}\n\n`);
}

if (process.argv[1]?.endsWith('browserTests.ts')) {
  // Its shallow fetch would cut the history of a developer's clone.
  if (process.env['GITHUB_ACTIONS'] !== 'true')
    throw new Error('browserTests.ts only runs in GitHub Actions');
  await main();
}
