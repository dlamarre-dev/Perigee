import { describe, expect, it } from 'vitest';
import { suggestObjects } from '../src/engine/suggest';

const NAMES = [
  '25544\tISS (ZARYA)\t1998-067A',
  '20580\tHST\t1990-037B',
  '48274\tCSS (TIANHE)\t2021-035A',
  '44713\tSTARLINK-1007\t2019-074A',
  '44714\tSTARLINK-1008\t2019-074B',
  '25545\tSOME DEBRIS\t1998-067B',
  '35315\tLRO\t2009-031A',
].join('\n');

const ids = (q: string, limit = 8): string[] => suggestObjects(q, NAMES, limit).map((s) => s.id);

describe('suggestions', () => {
  it('suggests from the first letter, curated objects first', () => {
    const s = ids('m');
    expect(s.length).toBe(8);
    expect(s[0]).toBe('mars');
    expect(ids('sat')[0]).toBe('saturn');
  });

  it('finds satellites by name, NORAD prefix and COSPAR prefix', () => {
    expect(ids('is')[0]).toBe('25544');
    expect(ids('iss')[0]).toBe('25544');
    expect(ids('hub')[0]).toBe('20580');
    expect(ids('255')).toEqual(expect.arrayContaining(['25544', '25545']));
    expect(ids('25544')[0]).toBe('25544');
    expect(ids('1998-06')).toEqual(expect.arrayContaining(['25544', '25545']));
    expect(ids('starl').slice(0, 2)).toEqual(['44713', '44714']);
  });

  it('finds missions by JPL Horizons id and their NORAD number once', () => {
    expect(ids('-85')[0]).toBe('lro');
    // LRO's NORAD number belongs to the mission, not to a second satellite entry.
    expect(ids('35315')).toEqual(['lro']);
    expect(suggestObjects('lro', NAMES)[0]?.detail).toMatch(/JPL -85/);
  });

  it('matches names in French without accents', () => {
    expect(ids('soleil')[0]).toBe('sun');
    expect(ids('terre')).toContain('earth');
  });

  it('answers quickly over a full name index', () => {
    const big = Array.from({ length: 17_000 }, (_, i) => `${60000 + i}\tSTARLINK-${i}\t2024-${i}A`).join(
      '\n',
    );
    suggestObjects('x', big);
    const t0 = performance.now();
    for (const q of ['s', 'st', 'sta', 'star', 'starl', '6', '600']) suggestObjects(q, big);
    expect((performance.now() - t0) / 7).toBeLessThan(25);
  });
});
