import { describe, it, expect } from 'vitest';
import { buildQuizBank } from '../src/features/studio/learning';

describe('quiz bank', () => {
  it('generates a substantial number of questions from curated records', () => {
    const bank = buildQuizBank();
    expect(bank.length).toBeGreaterThan(80);
  });

  it('every question has four options and a valid answer index', () => {
    for (const q of buildQuizBank()) {
      expect(q.options.length, q.q).toBe(4);
      expect(new Set(q.options).size, q.q).toBe(4);
      expect(q.answer, q.q).toBeGreaterThanOrEqual(0);
      expect(q.answer, q.q).toBeLessThan(4);
    }
  });

  it('covers multiple topics and difficulty levels', () => {
    const bank = buildQuizBank();
    const topics = new Set(bank.map((q) => q.topic));
    const diffs = new Set(bank.map((q) => q.difficulty));
    expect(topics.size).toBeGreaterThanOrEqual(4);
    expect(diffs.size).toBeGreaterThanOrEqual(2);
  });
});
