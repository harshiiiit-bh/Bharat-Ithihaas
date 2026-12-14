// Loads the accurate base geography from public/geo. These are fetched at
// runtime from the app's base URL so the atlas works offline / on GitHub Pages
// without depending on any external tile server.
const BASE = (import.meta as any).env?.BASE_URL || '/';

export interface BaseGeo {
  states: any;
  outline: any;
}

let _cache: Promise<BaseGeo> | null = null;

export function loadBaseGeo(): Promise<BaseGeo> {
  if (_cache) return _cache;
  _cache = (async () => {
    const [states, outline] = await Promise.all([
      fetch(`${BASE}geo/india-states.json`).then((r) => r.json()),
      fetch(`${BASE}geo/subcontinent-outline.json`).then((r) => r.json()),
    ]);
    return { states, outline };
  })();
  return _cache;
}
