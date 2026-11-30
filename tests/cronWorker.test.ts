import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dueWorkflows, GITHUB_HEALTHY_MS, latestSlot, SCHEDULE } from '../workers/cron/src/schedule';

const at = (iso: string): Date => new Date(iso);

describe('external cron trigger', () => {
  it('copies every scheduled workflow and its cron line', () => {
    for (const [file, cron] of Object.entries(SCHEDULE)) {
      const yml = readFileSync(`.github/workflows/${file}`, 'utf8');
      expect(yml, file).toContain(`- cron: '${cron}'`);
    }
  });

  it('finds the latest slot of each cron form', () => {
    const now = at('2026-11-30T06:50:00Z'); // a Monday
    expect(latestSlot('17 */4 * * *', now)).toEqual(at('2026-11-30T04:17:00Z'));
    expect(latestSlot('29 6 * * *', now)).toEqual(at('2026-11-30T06:29:00Z'));
    expect(latestSlot('47 7 * * *', now)).toEqual(at('2026-11-29T07:47:00Z'));
    expect(latestSlot('41 * * * *', now)).toEqual(at('2026-11-30T06:41:00Z'));
    expect(latestSlot('0 21 * * 5', now)).toEqual(at('2026-11-27T21:00:00Z'));
    expect(latestSlot('0 14 * * 6', now)).toEqual(at('2026-11-28T14:00:00Z'));
  });

  it('dispatches each workflow whose slot passed without a run', () => {
    const now = at('2026-11-30T06:50:00Z');
    const lastRuns = {
      'data-celestrak.yml': at('2026-11-28T08:20:00Z'),
      'data-horizons.yml': at('2026-11-30T06:35:00Z'), // ran since its 06:29 slot
      'data-audit.yml': at('2026-11-27T21:05:00Z'),
      'maintenance-watchdog.yml': at('2026-11-28T14:02:00Z'),
    };
    // One data workflow per tick (they share the data-branch concurrency group): CelesTrak GP first.
    expect(dueWorkflows(now, at('2026-11-28T15:43:48Z'), lastRuns)).toEqual([
      'data-celestrak.yml',
      'mcp-monitor.yml',
    ]);
    // An hour later, with GP and the monitor done: the next data workflow.
    const later = at('2026-11-30T07:50:00Z');
    const ran = {
      ...lastRuns,
      'data-celestrak.yml': at('2026-11-30T06:51:00Z'),
      'mcp-monitor.yml': at('2026-11-30T07:42:00Z'),
    };
    expect(dueWorkflows(later, undefined, ran)).toEqual(['data-satcat.yml']);
  });

  it('stands down while GitHub runs its own schedules', () => {
    const now = at('2026-11-30T06:50:00Z');
    expect(dueWorkflows(now, new Date(now.getTime() - GITHUB_HEALTHY_MS + 60_000), {})).toEqual([]);
    expect(dueWorkflows(now, new Date(now.getTime() - GITHUB_HEALTHY_MS - 60_000), {})).toEqual([
      'data-celestrak.yml',
      'maintenance-watchdog.yml',
      'mcp-monitor.yml',
    ]);
  });
});
