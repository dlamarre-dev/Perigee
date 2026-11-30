/**
 * External trigger of the scheduled workflows (docs/cron-trigger.md). Since the GitHub account's suspension of
 * 2026-11-28, GitHub no longer starts this repository's `schedule` workflows (push, pull request and manual runs
 * still work). This Worker's Cron Trigger runs every hour at :50 and dispatches (`workflow_dispatch`) each workflow
 * whose slot passed without a run (src/schedule.ts), so the published data stay current. It stands down by itself
 * as soon as GitHub runs a scheduled workflow again. Each workflow still makes its one request per provider and
 * stops on errors: a dispatched run is the same run the cron would have started.
 *
 * Secret GITHUB_DISPATCH_TOKEN: a fine-grained token limited to dlamarre-dev/Perigee, permission "Actions: Read
 * and write" (dashboard: Workers → perigee-cron → Settings → Variables and Secrets).
 */
import { dueWorkflows, SCHEDULE } from './schedule';

interface Env {
  readonly GITHUB_DISPATCH_TOKEN?: string;
  readonly REPOSITORY: string;
  readonly REF: string;
}

const API = 'https://api.github.com';

async function github(env: Env, path: string, init: RequestInit = {}): Promise<Response> {
  const res = await fetch(`${API}/repos/${env.REPOSITORY}${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${env.GITHUB_DISPATCH_TOKEN ?? ''}`,
      'User-Agent': 'perigee-cron (https://github.com/dlamarre-dev/Perigee)',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (!res.ok && res.status !== 204)
    throw new Error(`GitHub ${init.method ?? 'GET'} ${path}: HTTP ${res.status}`);
  return res;
}

/** Creation of the latest run that was not cancelled (a run cancelled while pending never started). */
async function latestRun(env: Env, query: string): Promise<Date | undefined> {
  const body = (await (await github(env, query)).json()) as {
    workflow_runs?: { created_at: string; conclusion: string | null }[];
  };
  const created = body.workflow_runs?.find((r) => r.conclusion !== 'cancelled')?.created_at;
  return created ? new Date(created) : undefined;
}

export async function tick(env: Env, now: Date): Promise<string[]> {
  if (!env.GITHUB_DISPATCH_TOKEN) {
    console.log(JSON.stringify({ outcome: 'no-token' }));
    return [];
  }
  const lastScheduled = await latestRun(env, '/actions/runs?event=schedule&per_page=10');
  const lastRuns: Record<string, Date | undefined> = {};
  for (const file of Object.keys(SCHEDULE))
    lastRuns[file] = await latestRun(env, `/actions/workflows/${file}/runs?per_page=10`);
  const due = dueWorkflows(now, lastScheduled, lastRuns);
  for (const file of due)
    await github(env, `/actions/workflows/${file}/dispatches`, {
      method: 'POST',
      body: JSON.stringify({ ref: env.REF }),
    });
  console.log(
    JSON.stringify({
      outcome: due.length ? 'dispatched' : 'nothing-due',
      dispatched: due,
      lastScheduled: lastScheduled?.toISOString() ?? null,
    }),
  );
  return due;
}

export default {
  async scheduled(controller: { scheduledTime: number }, env: Env): Promise<void> {
    await tick(env, new Date(controller.scheduledTime));
  },
};
