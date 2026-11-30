# External trigger of the scheduled workflows

Since the GitHub account's suspension of 2026-11-28 (reinstated two days later), GitHub has not started any of this
repository's `schedule` workflows; push, pull-request and manual (`workflow_dispatch`) runs still work. Until GitHub
fixes it, a Cloudflare Worker (`workers/cron/`, `perigee-cron`) starts them instead, so the published data stay
current.

## How it works

- Cron Trigger every hour at :50 UTC (`workers/cron/wrangler.jsonc`).
- `workers/cron/src/schedule.ts` lists each scheduled workflow with its cron line, copied from its `on.schedule`
  (`tests/cronWorker.test.ts` fails if they drift apart).
- At each tick, through the GitHub REST API:
  1. If any `schedule` run started within the last 3 hours, GitHub's schedules work again: the Worker does nothing.
     The hourly `mcp-monitor.yml` makes this signal show up quickly, so the Worker steps aside by itself, without
     doubling a provider request.
  2. Otherwise each workflow whose latest slot passed without a run of it (any event; a failed run counts, so a
     failing provider is never retried in a loop) is dispatched on `master`. A run missed for days is started once,
     not once per missed slot.
- The dispatched run is the very run the cron would have started: one request per provider resource, stop on any
  error (CLAUDE.md §8).
- The `data-*` workflows share data-pipeline.yml's `data-branch` concurrency group, where GitHub keeps a single
  pending run and cancels the others (the first tick, on 2026-11-30, lost SATCAT, Horizons and Sun that way): at
  most one of them is dispatched per tick, in the table's order, the next one an hour later. A cancelled run never
  started, so it does not count as a run.
- Logs: Workers → perigee-cron → Logs (one JSON line per tick: `dispatched`, `nothing-due` or `no-token`).

## Setup (once)

1. Merge: `cron-worker.yml` deploys the Worker with the existing `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`
   secrets.
2. GitHub → Settings → Developer settings → Fine-grained tokens → Generate: resource owner dlamarre-dev, only
   the repository `dlamarre-dev/Perigee`, repository permission **Actions: Read and write** (Metadata: read is
   added automatically), an expiry of 90 days.
3. Cloudflare → Workers & Pages → perigee-cron → Settings → Variables and Secrets → Add: type Secret, name
   `GITHUB_DISPATCH_TOKEN`, the token as value. Secrets survive deployments.
4. Check the next tick's log line (:50).

## Removing it

Once GitHub schedules run again for a few days (the logs say `nothing-due` with a recent `lastScheduled`), delete
the Worker in the dashboard (or `wrangler delete`), then `workers/cron/`, `cron-worker.yml`, `tests/cronWorker.test.ts`
and this page, and revoke the token.
