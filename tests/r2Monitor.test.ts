import { describe, expect, it } from 'vitest';
import { assessR2, FREE_TIER, operationClass } from '../tools/monitor/r2';

const NOW = new Date('2026-12-15T12:00:00Z');
const storage = (payloadSize: number, datetime = '2026-12-15T11:00:00Z') => ({
  bucketName: 'perigee-assets',
  datetime,
  payloadSize,
  metadataSize: 0,
  objectCount: 29_657,
});

describe('R2 usage monitor', () => {
  it('sorts operations into their billing class', () => {
    expect(operationClass('PutObject')).toBe('A');
    expect(operationClass('ListObjects')).toBe('A');
    expect(operationClass('GetObject')).toBe('B');
    expect(operationClass('HeadObject')).toBe('B');
    expect(operationClass('DeleteObject')).toBe('free');
    // Unknown operations count as the dearer class, so nothing escapes the alert.
    expect(operationClass('SomeNewOperation')).toBe('A');
  });

  it('stays quiet well inside the free tier', () => {
    const { alerts, report } = assessR2(
      [
        { actionType: 'PutObject', requests: 29_657 },
        { actionType: 'GetObject', requests: 120_000 },
        { actionType: 'DeleteObject', requests: 3_000_000 },
      ],
      [storage(305e6, '2026-12-15T09:00:00Z'), storage(306e6)],
      NOW,
    );
    expect(alerts).toEqual([]);
    expect(report).toContain('No alert.');
    expect(report).toContain('0.31 GB');
  });

  it('alerts at half of a free allowance, before anything is billed', () => {
    const { alerts } = assessR2(
      [
        { actionType: 'GetObject', requests: FREE_TIER.classB / 2 },
        { actionType: 'ListObjects', requests: 10 },
      ],
      [storage(6e9)],
      NOW,
    );
    expect(alerts).toHaveLength(2);
    expect(alerts[0]).toMatch(/^Class B operations .*50 %/);
    expect(alerts[1]).toMatch(/^Storage: 6\.00 GB, 60 %/);
  });

  it('names operations missing from the price list', () => {
    const { report } = assessR2([{ actionType: 'SomeNewOperation', requests: 5 }], [], NOW);
    expect(report).toContain('counted as Class A: SomeNewOperation');
  });
});
