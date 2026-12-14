import { describe, it, expect } from 'vitest';
import {
  getAllRecords, getRecordById, resolveSources, searchRegistry, getRelatedRecords,
  registryStats, dynasties, battles, operations, rulers, monuments, documents, modern, civilizations, treaties,
} from '../src/services/registry';

describe('historical registry', () => {
  it('loads all eight curated datasets with real records', () => {
    expect(dynasties.records.length).toBeGreaterThan(40);
    expect(battles.records.length).toBeGreaterThan(50);
    expect(operations.records.length).toBeGreaterThan(40);
    expect(rulers.records.length).toBeGreaterThan(10);
    expect(monuments.records.length).toBeGreaterThan(30);
    expect(documents.records.length).toBeGreaterThan(30);
    expect(modern.records.length).toBeGreaterThan(20);
    expect(civilizations.records.length).toBeGreaterThan(5);
    expect(treaties.records.length).toBeGreaterThan(10);
  });

  it('assigns unique ids across the unified registry', () => {
    const ids = getAllRecords().map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('resolves every record source key against the registry', () => {
    for (const rec of getAllRecords()) {
      const src = resolveSources((rec as any).sources);
      expect(src.length, rec.id).toBeGreaterThan(0);
      for (const s of src) expect(s.citation, rec.id).toBeTruthy();
    }
  });

  it('gives every battle and monument valid coordinates', () => {
    for (const b of battles.records as any[]) {
      expect(typeof b.location?.lat, b.id).toBe('number');
      expect(typeof b.location?.lng, b.id).toBe('number');
    }
    for (const m of monuments.records as any[]) {
      expect(typeof m.location?.lat, m.id).toBe('number');
      expect(typeof m.location?.lng, m.id).toBe('number');
    }
  });

  it('looks up records by id and reports stats', () => {
    expect(getRecordById('dyn-maurya')?.name).toMatch(/Maurya/i);
    const s = registryStats();
    expect(s.total).toBe(s.datasets.reduce((a, d) => a + d.count, 0));
    expect(s.total).toBeGreaterThan(250);
  });
});

describe('unified local search', () => {
  it('ranks an exact name match first', () => {
    const hits = searchRegistry('Taj Mahal');
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].record.name).toMatch(/Taj Mahal/i);
  });

  it('finds records by context keywords', () => {
    const hits = searchRegistry('Kargil');
    expect(hits.length).toBeGreaterThan(0);
  });

  it('returns nothing for an empty query and does not fabricate results', () => {
    expect(searchRegistry('')).toEqual([]);
    expect(searchRegistry('zzzz-not-a-history-term-xyz')).toEqual([]);
  });
});

describe('relationship traversal', () => {
  it('returns related records without including the source record', () => {
    const maurya = getRecordById('dyn-maurya')!;
    const rel = getRelatedRecords(maurya);
    expect(Array.isArray(rel)).toBe(true);
    expect(rel.every((r) => r.id !== maurya.id)).toBe(true);
  });
});
