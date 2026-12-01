/**
 * Schedule of the repository's periodic workflows (workers/cron, docs/cron-trigger.md): the single source of their
 * times, since none has a GitHub `schedule` trigger any more (each names its line in a comment, which
 * tests/cronWorker.test.ts checks), and the pure decision of which ones to dispatch now. Pure: no fetch, no Workers
 * types.
 */

/** Workflow file → its cron line (UTC). */
export const SCHEDULE: Readonly<Record<string, string>> = {
  'data-celestrak.yml': '17 */4 * * *',
  'data-satcat.yml': '43 5 * * *',
  'data-horizons.yml': '29 6 * * *',
  'data-sun.yml': '23 2 * * *',
  'data-rovers.yml': '47 7 * * *',
  'data-audit.yml': '0 21 * * 5',
  'maintenance-watchdog.yml': '0 14 * * 6',
  'mcp-monitor.yml': '41 * * * *',
};

/**
 * Workflows calling data-pipeline.yml share its `data-branch` concurrency group, where GitHub keeps one pending run
 * and cancels the others: at most one of them is dispatched per tick (the first due, in SCHEDULE order), the next
 * one an hour later.
 */
export const isDataWorkflow = (file: string): boolean => file.startsWith('data-');

/** Furthest back a slot is looked for (the weekly workflows). */
const LOOKBACK_HOURS = 8 * 24;

function field(spec: string, value: number): boolean {
  if (spec === '*') return true;
  const step = /^\*\/(\d+)$/.exec(spec);
  if (step) return value % Number(step[1]) === 0;
  if (/^\d+$/.test(spec)) return Number(spec) === value;
  throw new Error(`Unsupported cron field: ${spec}`);
}

/**
 * Latest time at or before `now` matching `cron` (minute, hour, day of month, month, day of week; numbers, `*` and
 * `*\/n` only, which is all the workflows use), or undefined if none within 8 days.
 */
export function latestSlot(cron: string, now: Date): Date | undefined {
  const parts = cron.trim().split(/\s+/);
  if (parts.length !== 5) throw new Error(`Bad cron line: ${cron}`);
  const [minute, hour, dom, month, dow] = parts as [string, string, string, string, string];
  if (!/^\d+$/.test(minute)) throw new Error(`Unsupported cron minute: ${minute}`);
  const hourStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours());
  for (let h = 0; h <= LOOKBACK_HOURS; h++) {
    const t = new Date(hourStart - h * 3_600_000 + Number(minute) * 60_000);
    if (t > now) continue;
    if (
      field(hour, t.getUTCHours()) &&
      field(dom, t.getUTCDate()) &&
      field(month, t.getUTCMonth() + 1) &&
      field(dow, t.getUTCDay())
    )
      return t;
  }
  return undefined;
}

/**
 * Workflows to dispatch now: each one whose latest slot passed without any run of it (any event, failed ones
 * included, so a failing provider is never retried in a loop; cancelled ones excluded by the caller, since a run
 * cancelled while pending never started) started since, with at most one data workflow (isDataWorkflow). A manual
 * run after the slot counts too. `lastRuns` maps a file to its latest run's creation.
 */
export function dueWorkflows(now: Date, lastRuns: Readonly<Record<string, Date | undefined>>): string[] {
  return Object.entries(SCHEDULE)
    .filter(([file, cron]) => {
      const slot = latestSlot(cron, now);
      const last = lastRuns[file];
      return slot !== undefined && (!last || last < slot);
    })
    .map(([file]) => file)
    .filter((file, _, due) => !isDataWorkflow(file) || file === due.find(isDataWorkflow));
}
