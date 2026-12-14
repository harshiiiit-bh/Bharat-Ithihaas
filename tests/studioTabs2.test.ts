// Mounts the studio and activates every tab — including the 2.0 modules that
// don't need Leaflet — to catch runtime errors in the tab wiring.
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

beforeAll(async () => {
  const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  document.body.innerHTML = (bodyMatch ? bodyMatch[1] : '').replace(/<script[\s\S]*?<\/script>/gi, '');
  if (!(globalThis as any).IntersectionObserver) {
    (globalThis as any).IntersectionObserver = class {
      constructor(private cb: any) {}
      observe(el: any) { try { this.cb([{ isIntersecting: true, target: el }], this); } catch {} }
      unobserve() {} disconnect() {} takeRecords() { return []; }
    };
  }
  if (!(globalThis as any).ResizeObserver) (globalThis as any).ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  const realFetch = globalThis.fetch?.bind(globalThis);
  (globalThis as any).fetch = async (input: any, init?: any) => {
    const url = String(typeof input === 'string' ? input : input?.url || '');
    if (url.includes('/geo/')) return new Response(JSON.stringify({ type: 'FeatureCollection', features: [] }), { status: 200 });
    if (url.includes('/data/')) return new Response('[]', { status: 200 });
    return realFetch ? realFetch(input, init) : new Response('{}', { status: 200 });
  };
});

describe('studio 2.0 tab wiring', () => {
  it('lists and activates every new tab', async () => {
    const studio = await import('../src/features/studio/index');
    studio.initStudio();
    await new Promise((r) => setTimeout(r, 30));
    const tabs = ['intelligence', 'civdeep', 'regions', 'diplomacy', 'econ-soc', 'military', 'ops2', 'family', 'analytics', 'assistant', 'coverage'];
    expect(document.querySelector('.studio-tab[data-tab="chronosphere"]')).toBeTruthy();
    for (const tab of tabs) {
      const btn = document.querySelector(`.studio-tab[data-tab="${tab}"]`) as HTMLElement;
      expect(btn, `tab ${tab} exists`).toBeTruthy();
      btn.click();
      await new Promise((r) => setTimeout(r, 20));
      const body = document.getElementById('studioBody');
      expect(body, `tab ${tab} body`).toBeTruthy();
      expect(body!.innerHTML.length, `tab ${tab} renders content`).toBeGreaterThan(200);
    }
  });
});
