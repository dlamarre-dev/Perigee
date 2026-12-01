# Scheduler of the periodic workflows

The repository's periodic workflows (data, audit, maintenance watchdog, MCP monitor) are started by a Cloudflare
Worker (`workers/cron/`, `perigee-cron`), not by GitHub's `schedule` trigger. GitHub ran those best-effort: before
2026-11-28 the hourly MCP monitor ran two or three times a day and the daily SATCAT run started up to 10 hours late;
after the account suspension of 2026-11-28 it started none. The Worker began as a stand-in (2026-11-30) and became
the only scheduler on 2026-12-01, once a single late GitHub run showed it could both delay the data and double a
provider request.

## How it works

- Cron Trigger every hour at :50 UTC (`workers/cron/wrangler.jsonc`), after every slot of that hour (the latest is
  :47).
- `workers/cron/src/schedule.ts` is the only place the times live: each workflow file names its line in a comment
  under `on:` and keeps `workflow_dispatch` (`tests/cronWorker.test.ts` fails if they drift apart, or if any
  workflow but `cron-watchdog.yml` has a `schedule` trigger).
- At each tick, through the GitHub REST API, each workflow whose latest slot passed without a run of it since (any
  event: a manual run counts; a failed run counts too, so a failing provider is never retried in a loop) is
  dispatched on `master`. A slot missed for days is run once, not once per missed slot.
- Each run makes its one request per provider resource and stops on any error (CLAUDE.md §8).
- The `data-*` workflows share data-pipeline.yml's `data-branch` concurrency group, where GitHub keeps a single
  pending run and cancels the others (the first tick, on 2026-11-30, lost SATCAT, Horizons and Sun that way): at
  most one of them is dispatched per tick, in the table's order, the next one an hour later. A cancelled run never
  started, so it does not count as a run.
- Logs: Workers → perigee-cron → Logs (one JSON line per tick: `dispatched`, `nothing-due` or `no-token`; an HTTP
  error from GitHub is an exception).

## Backstop

`cron-watchdog.yml` is the one workflow left on a GitHub schedule (every 6 hours), so it does not depend on the
Worker: when the hourly MCP monitor has not started for 3 hours, it opens (or comments) a `cron-worker` issue
assigned to the maintainer. GitHub may run it late, which only delays the alert.

What to check then:

1. Workers → perigee-cron → Logs. `no-token`, or HTTP 401/403: the secret (step 3 below) is missing, revoked or
   lacks the permission. No log line at all: the Worker is not deployed (re-run `cron-worker.yml`) or Cloudflare
   has an incident.
2. A workflow can always be started by hand: Actions → the workflow → Run workflow. The Worker then counts that
   run for the slot.

## Setup (once)

1. Merge: `cron-worker.yml` deploys the Worker with the existing `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`
   secrets.
2. GitHub → Settings → Developer settings → Fine-grained tokens → Generate: resource owner dlamarre-dev, only
   the repository `dlamarre-dev/Perigee`, repository permission **Actions: Read and write** (Metadata: read is
   added automatically). No expiry (chosen 2026-12-01: the site holds no user data, and an expired token would stop
   every data refresh until someone acts); revoke and replace it if it may have leaked.
3. Cloudflare → Workers & Pages → perigee-cron → Settings → Variables and Secrets → Add: type Secret, name
   `GITHUB_DISPATCH_TOKEN`, the token as value. Secrets survive deployments.
4. Check the next tick's log line (:50).

## Changing a time or adding a periodic workflow

Edit `SCHEDULE` in `workers/cron/src/schedule.ts` and the comment under `on:` in the workflow (give it a
`workflow_dispatch` trigger, no `schedule`), in the same PR; merging redeploys the Worker. Cron fields support
numbers, `*` and `*/n`, with a fixed minute.
