import { describe, it, expect } from 'vitest';
import { computeQuality } from '../src/features/studio/quality';

describe('data-quality checks', () => {
  it('reports zero errors on the curated archive', () => {
    const q = computeQuality();
    const errors = q.issues.filter((i) => i.level === 'error');
    expect(errors, JSON.stringify(errors.slice(0, 5))).toEqual([]);
  });

  it('counts real records and sourced records without inflating', () => {
    const q = computeQuality();
    expect(q.total).toBeGreaterThan(250);
    expect(q.sourcedTotal).toBe(q.total);
    expect(q.rows.map((r) => r.total).reduce((a, b) => a + b, 0)).toBe(q.total);
  });

  it('labels uncertainty on at least some records', () => {
    const q = computeQuality();
    expect(q.uncertainTotal).toBeGreaterThan(0);
  });
});
