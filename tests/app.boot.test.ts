// Integration smoke test: loads the real index.html body into jsdom and boots
// the application entry (legacy runtime + new Bharat Systems layer), then
// checks both the preserved legacy features and the new studio/atlas DOM.
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

beforeAll(async () => {
  const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  document.body.innerHTML = (bodyMatch ? bodyMatch[1] : '').replace(/<script[\s\S]*?<\/script>/gi, '');

  // jsdom lacks matchMedia / IntersectionObserver / ResizeObserver used by UI code
  if (!window.matchMedia) {
    (window as any).matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  if (!(globalThis as any).IntersectionObserver) {
    (globalThis as any).IntersectionObserver = class {
      private cb: any;
      constructor(cb: any) { this.cb = cb; }
      observe(el: any) { try { this.cb([{ isIntersecting: true, target: el }], this); } catch {} }
      unobserve() {} disconnect() {} takeRecords() { return []; }
    };
  }
  if (!(globalThis as any).ResizeObserver) {
    (globalThis as any).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  }
  // Stub fetch so geo/lazy requests resolve deterministically in jsdom
  const realFetch = globalThis.fetch?.bind(globalThis);
  (globalThis as any).fetch = async (input: any, init?: any) => {
    const url = String(typeof input === 'string' ? input : input?.url || '');
    if (url.includes('/geo/india-states.json')) {
      return new Response(JSON.stringify({ type: 'FeatureCollection', features: [] }), { status: 200 });
    }
    if (url.includes('/geo/subcontinent-outline.json')) {
      return new Response(JSON.stringify({ type: 'MultiPolygon', coordinates: [[[[68, 8], [97, 8], [97, 36], [68, 36], [68, 8]]]] }), { status: 200 });
    }
    if (url.includes('/data/')) {
      return new Response('[]', { status: 200 });
    }
    if (realFetch) {
      try { return await realFetch(input, init); } catch { return new Response('{}', { status: 503 }); }
    }
    return new Response('{}', { status: 503 });
  };

  // Boot the app (imported after DOM + polyfills exist)
  await import('../src/legacy/index.mjs');
  const { initHistorian } = await import('../src/features/historian/index');
  initHistorian();
  await new Promise((r) => setTimeout(r, 900));
}, 20000);

describe('application boot', () => {
  it('preserves the legacy timeline and key sections', () => {
    expect(document.getElementById('timeline-sec')).toBeTruthy();
    expect(document.getElementById('battles-sec')).toBeTruthy();
    expect(document.getElementById('philosopher-sec')).toBeTruthy();
    expect(document.getElementById('glossary-sec')).toBeTruthy();
    expect(document.getElementById('timeline-sec')!.children.length).toBeGreaterThan(0);
  });

  it('mounts the Historical Atlas section with a Leaflet map', async () => {
    for (let i = 0; i < 20 && !document.querySelector('#atlasMap.leaflet-container'); i++) {
      await new Promise((r) => setTimeout(r, 100));
    }
    expect(document.getElementById('atlas-sec')).toBeTruthy();
    expect(document.querySelector('#atlasMap.leaflet-container')).toBeTruthy();
    expect(document.getElementById('atlasPeriodSel')).toBeTruthy();
  });

  it('mounts the Bharat Studio with all knowledge-system tabs', () => {
    expect(document.getElementById('studio-sec')).toBeTruthy();
    const tabs = Array.from(document.querySelectorAll('.studio-tab')).map((t) => t.textContent);
    for (const expected of ['Dynasties', 'Rulers', 'Conflicts', 'Operations', 'Monuments', 'Documents', 'Treaties', 'Civilisations', 'Relations', 'Timeline studio', 'Search', 'What-if lab', 'Learning lab', 'Data quality']) {
      expect(tabs, expected).toContain(expected);
    }
  });

  it('renders records into the first studio tab (Dynasties)', () => {
    const cards = document.querySelectorAll('#studioBody .rec-card');
    expect(cards.length).toBeGreaterThan(20);
    expect(document.getElementById('studioBody')!.textContent).toMatch(/Maurya/i);
  });

  it('switches studio tabs and renders Conflicts with sourced content', async () => {
    const conflictsTab = Array.from(document.querySelectorAll('.studio-tab')).find((t) => t.textContent === 'Conflicts') as HTMLElement;
    conflictsTab.click();
    await new Promise((r) => setTimeout(r, 250));
    const body = document.getElementById('studioBody')!;
    expect(body.querySelectorAll('.conflict-card').length).toBeGreaterThan(20);
    expect(body.textContent).toMatch(/Sources/);
  });

  it('renders the unified search tab and returns local hits', async () => {
    const searchTab = Array.from(document.querySelectorAll('.studio-tab')).find((t) => t.textContent === 'Search') as HTMLElement;
    searchTab.click();
    await new Promise((r) => setTimeout(r, 250));
    const input = document.getElementById('uniSearch') as HTMLInputElement;
    expect(input).toBeTruthy();
    input.value = 'Maurya';
    input.dispatchEvent(new Event('input'));
    await new Promise((r) => setTimeout(r, 350));
    expect(document.querySelectorAll('#uniLocal .uni-result').length).toBeGreaterThan(0);
  });

  it('renders the Alternate History lab clearly labelled as hypothetical', async () => {
    const altTab = Array.from(document.querySelectorAll('.studio-tab')).find((t) => t.textContent === 'What-if lab') as HTMLElement;
    altTab.click();
    await new Promise((r) => setTimeout(r, 250));
    expect(document.getElementById('studioBody')!.querySelector('.alt-banner')!.textContent).toMatch(/Hypothetical/i);
    expect(document.querySelectorAll('.alt-card').length).toBeGreaterThan(4);
  });

  it('exposes inline-handler functions on window for existing features', () => {
    const required = ['closeGraphView', 'escH', 'exportResultAsPdf', 'openRelationGraph', 'openStoryMode', 'openTopicHub', 'relClick', 'renderResult', 'selectMode', 'setReadingDepth', 'shareResult', 'switchToTopicAndSearch', 'toggleFavorite'];
    const missing = required.filter((fn) => typeof (window as any)[fn] !== 'function');
    expect(missing, `missing on window: ${missing.join(', ')}`).toEqual([]);
  });
});
