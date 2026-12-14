// Render tests for the Bharat Itihaas 2.0 modules: each render function must
// mount without throwing and produce substantive, non-empty output.
import { describe, it, expect, beforeAll } from 'vitest';
import {
  renderCivilisationsDeep, renderRegions, renderMilitaryHeritage, renderOperationsArchive,
  renderDiplomacy, renderEconomicSocial,
} from '../src/features/studio/researchViews';
import { renderIntelligence } from '../src/features/studio/intelligence';
import { renderAnalytics } from '../src/features/studio/analytics';
import { renderCoverage } from '../src/features/studio/coverage';
import { renderFamilyNetwork } from '../src/features/studio/familyNetwork';
import { renderAssistant } from '../src/features/studio/assistant';
import { answerQuestion } from '../src/services/research-assistant';

beforeAll(() => {
  if (!(globalThis as any).ResizeObserver) {
    (globalThis as any).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  }
});

const mods: Array<[string, (el: HTMLElement) => void, string]> = [
  ['civilisations deep', renderCivilisationsDeep, 'archaeology'],
  ['regions', renderRegions, 'Periods'],
  ['military heritage', renderMilitaryHeritage, 'Indian Army'],
  ['operations archive', renderOperationsArchive, 'completeness'],
  ['diplomacy', renderDiplomacy, 'Historical background'],
  ['economic/social', renderEconomicSocial, 'Developments'],
  ['intelligence graph', renderIntelligence, 'entities'],
  ['analytics', renderAnalytics, 'Methodology'],
  ['coverage', renderCoverage, 'research queue'],
  ['family network', renderFamilyNetwork, 'Family view'],
  ['assistant', renderAssistant, 'Ask a question'],
];

describe('2.0 module renders', () => {
  for (const [name, render, expected] of mods) {
    it(`renders ${name}`, () => {
      const el = document.createElement('div');
      document.body.appendChild(el);
      expect(() => render(el)).not.toThrow();
      expect(el.innerHTML.length).toBeGreaterThan(400);
      expect(el.textContent!.toLowerCase()).toContain(expected.toLowerCase());
      el.remove();
    });
  }
});

describe('research assistant', () => {
  it('answers contemporary kingdoms with certainty + records', () => {
    const a = answerQuestion('What kingdoms existed alongside the Mauryas?');
    expect(a.matchedIntent).toBe('contemporary-powers');
    expect(a.records.length).toBeGreaterThan(3);
    expect(a.certainty).not.toBe('not-found');
  });
  it('answers conflicts during a reign', () => {
    const a = answerQuestion('Which major battles occurred during the reign of Akbar?');
    expect(a.matchedIntent).toBe('conflicts-during-reign');
    expect(a.records.length).toBeGreaterThan(0);
  });
  it('answers diplomatic prelude', () => {
    const a = answerQuestion('Which diplomatic developments preceded the Kargil War?');
    expect(a.matchedIntent).toBe('diplomatic-prelude');
    expect(['established', 'interpretation']).toContain(a.certainty);
  });
  it('answers region in a century with a regional track', () => {
    const a = answerQuestion('What happened in Tamil Nadu in the 11th century?');
    expect(a.matchedIntent).toBe('region-period');
    expect(a.records.length).toBeGreaterThan(0);
  });
  it('refuses unknown entities instead of inventing', () => {
    const a = answerQuestion('Who was Zanzibar McNonexistent?');
    expect(a.certainty).toBe('not-found');
    expect(a.records.length).toBe(0);
  });
  it('redirects counterfactuals to the What-if Lab', () => {
    const a = answerQuestion('What if the British had lost at Plassey?');
    expect(a.certainty).toBe('hypothetical');
  });
});
