// A. Interactive Historical Atlas — Leaflet-based GIS with:
//  - accurate base geography (states + subcontinent outline, local GeoJSON)
//  - period selector + timeline slider synchronized to the legacy era engine
//  - approximate sphere overlays clearly labelled as schematic
//  - layer controls: battles, monuments, operations
//  - clickable markers with sourced records
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { loadBaseGeo } from '../../maps/geo';
import { PERIODS } from '../../data/periods';
import { battles, monuments, operations, resolveSources } from '../../services/registry';

let map: L.Map | null = null;
let layers: Record<string, L.LayerGroup> = {};
let activePeriodId = PERIODS[0].id;

const MARKER_SETS = [
  { key: 'battles', label: 'Battles & conflicts', color: '#E05C42' },
  { key: 'monuments', label: 'Monuments & sites', color: '#DFA840' },
  { key: 'operations', label: 'Military operations', color: '#2EC4B6' },
] as const;

function esc(s: unknown): string {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function yearLabel(y: number): string {
  return y < 0 ? `${Math.abs(y)} BCE` : `${y} CE`;
}

function popupHtml(rec: any, kind: string): string {
  const sources = resolveSources(rec.sources)
    .map((s) => (s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.citation)}</a>` : esc(s.citation)))
    .slice(0, 4)
    .join(' · ');
  return `<div class="atlas-popup">
      <div class="atlas-popup-kind">${esc(kind)} · ${esc(yearLabel(rec.startYear))}</div>
      <h4>${esc(rec.name)}</h4>
      <p>${esc(rec.context)}</p>
      ${rec.location?.modern ? `<div class="atlas-popup-loc">${esc(rec.location.modern)}</div>` : ''}
      ${sources ? `<div class="atlas-popup-src">Sources: ${sources}</div>` : ''}
    </div>`;
}

function addMarkers(group: L.LayerGroup, records: any[], kind: string, color: string) {
  for (const rec of records) {
    const loc = rec.location;
    if (!loc || typeof loc.lat !== 'number' || typeof loc.lng !== 'number') continue;
    const marker = L.circleMarker([loc.lat, loc.lng], {
      radius: 5, color, weight: 1.5, fillColor: color, fillOpacity: 0.75,
    });
    marker.bindPopup(popupHtml(rec, kind), { maxWidth: 280 });
    marker.addTo(group);
  }
}

function renderPeriod(group: L.LayerGroup, periodId: string) {
  group.clearLayers();
  const period = PERIODS.find((p) => p.id === periodId);
  if (!period) return;
  for (const area of period.coreAreas) {
    const circle = L.circle([area.lat, area.lng], {
      radius: area.radiusKm * 1000, color: period.color, weight: 1.5,
      fillColor: period.color, fillOpacity: 0.16, dashArray: '6 5',
    });
    circle.bindPopup(
      `<div class="atlas-popup"><div class="atlas-popup-kind">${esc(period.name)} · ${esc(yearLabel(period.from))}–${esc(yearLabel(period.to))}</div><h4>${esc(area.name)}</h4><p>${esc(area.note || period.blurb)}</p><div class="atlas-popup-src">Approximate sphere — boundaries were not fixed and are uncertain.</div></div>`
    );
    circle.addTo(group);
  }
}

function buildPanel(root: HTMLElement) {
  root.innerHTML = `
    <div class="atlas-shell">
      <div class="atlas-head">
        <div>
          <div class="atlas-eyebrow">Interactive Historical Atlas</div>
          <h3 class="atlas-title">India through the ages</h3>
          <p class="atlas-sub">Accurate base geography, approximate historical spheres. Click any marker or shaded area for the record and its sources.</p>
        </div>
      </div>
      <div class="atlas-controls">
        <div class="atlas-control-block">
          <label class="atlas-label" for="atlasPeriodSel">Historical period</label>
          <select id="atlasPeriodSel" class="atlas-select"></select>
        </div>
        <div class="atlas-control-block atlas-slider-block">
          <label class="atlas-label" for="atlasYearRange">Timeline <span id="atlasYearOut" class="atlas-year-out"></span></label>
          <input id="atlasYearRange" class="atlas-range" type="range" min="-3300" max="2026" step="1" value="-2600" />
        </div>
        <div class="atlas-control-block">
          <span class="atlas-label">Layers</span>
          <div class="atlas-layer-row" id="atlasLayerRow">
            ${MARKER_SETS.map(
              (m) => `<label class="atlas-layer-chip"><input type="checkbox" data-layer="${m.key}" ${m.key === 'battles' ? 'checked' : ''}><span class="atlas-dot" style="background:${m.color}"></span>${m.label}</label>`
            ).join('')}
          </div>
        </div>
      </div>
      <div class="atlas-legend" id="atlasLegend"></div>
      <div id="atlasMap" class="atlas-map" role="application" aria-label="Historical map of the Indian subcontinent"></div>
      <div class="atlas-foot">
        <div class="atlas-uncertainty" id="atlasUncertainty"></div>
        <div class="atlas-attrib">Base geography: DataMeet (CC-0) &amp; india-maps-data (state boundaries). Historical spheres are schematic approximations, not authoritative borders.</div>
      </div>
    </div>`;

  const sel = root.querySelector('#atlasPeriodSel') as HTMLSelectElement;
  const range = root.querySelector('#atlasYearRange') as HTMLInputElement;
  const yearOut = root.querySelector('#atlasYearOut') as HTMLElement;
  const legend = root.querySelector('#atlasLegend') as HTMLElement;
  const uncertainty = root.querySelector('#atlasUncertainty') as HTMLElement;

  for (const p of PERIODS) {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `${p.name} (${yearLabel(p.from)}–${yearLabel(p.to)})`;
    sel.appendChild(opt);
  }
  sel.value = activePeriodId;

  const mapEl = root.querySelector('#atlasMap') as HTMLElement;
  const m = L.map(mapEl, {
    center: [22.5, 80], zoom: 4, minZoom: 3, maxZoom: 10,
    zoomControl: true, attributionControl: false, scrollWheelZoom: false,
  });
  map = m;

  const outlineGroup = L.layerGroup().addTo(m);
  const statesGroup = L.layerGroup().addTo(m);
  const periodGroup = L.layerGroup().addTo(m);
  layers = { battles: L.layerGroup(), monuments: L.layerGroup(), operations: L.layerGroup() };
  Object.values(layers).forEach((g) => g.addTo(m));

  loadBaseGeo()
    .then(({ states, outline }) => {
      L.geoJSON(outline, {
        style: { color: '#DFA840', weight: 1.2, fillColor: '#0b0d12', fillOpacity: 0.55 },
        interactive: false,
      }).addTo(outlineGroup);
      L.geoJSON(states, {
        style: { color: 'rgba(234,227,213,0.22)', weight: 0.6, fill: false },
        interactive: false,
      }).addTo(statesGroup);
      try {
        m.fitBounds([[6.7, 68.1], [37.1, 97.4]], { padding: [10, 10] });
      } catch {}
    })
    .catch(() => {});

  addMarkers(layers.battles, battles.records.filter((b) => (b as any).location), 'Battle / conflict', '#E05C42');
  addMarkers(layers.monuments, monuments.records, 'Monument / site', '#DFA840');
  addMarkers(
    layers.operations,
    (operations.records as any[]).filter((o) => o.location && typeof o.location.lat === 'number'),
    'Operation',
    '#2EC4B6'
  );

  function applyPeriod(id: string) {
    activePeriodId = id;
    const p = PERIODS.find((x) => x.id === id);
    renderPeriod(periodGroup, id);
    if (p) {
      legend.innerHTML = `<span class="atlas-legend-dot" style="background:${p.color}"></span><span>${esc(p.name)}</span><span class="atlas-legend-range">${esc(yearLabel(p.from))}–${esc(yearLabel(p.to))}</span>`;
      uncertainty.textContent = `Uncertainty: ${p.uncertainty}`;
      yearOut.textContent = `${yearLabel(p.from)} – ${yearLabel(p.to)}`;
    }
  }

  function periodForYear(y: number): string {
    let best = PERIODS[0];
    let bestDist = Infinity;
    for (const p of PERIODS) {
      if (y >= p.from && y <= p.to) return p.id;
      const d = y < p.from ? p.from - y : y - p.to;
      if (d < bestDist) { bestDist = d; best = p; }
    }
    return best.id;
  }

  sel.addEventListener('change', () => {
    const p = PERIODS.find((x) => x.id === sel.value);
    applyPeriod(sel.value);
    if (p) range.value = String(Math.round((p.from + p.to) / 2));
  });

  range.addEventListener('input', () => {
    const y = +range.value;
    yearOut.textContent = yearLabel(y);
    const pid = periodForYear(y);
    if (pid !== activePeriodId) {
      activePeriodId = pid;
      sel.value = pid;
      applyPeriod(pid);
    } else {
      yearOut.textContent = yearLabel(y);
    }
  });

  root.querySelectorAll('#atlasLayerRow input[type=checkbox]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const key = (cb as HTMLInputElement).dataset.layer as keyof typeof layers;
      if (!key) return;
      if ((cb as HTMLInputElement).checked) layers[key].addTo(m);
      else m.removeLayer(layers[key]);
    });
  });

  applyPeriod(activePeriodId);
}

let injected = false;

export function initAtlas(): void {
  if (injected) return;
  const anchor = document.getElementById('empire-chart-sec') || document.getElementById('timeline-sec');
  if (!anchor) return;
  const section = document.createElement('section');
  section.className = 'section reveal';
  section.id = 'atlas-sec';
  section.innerHTML = `<div class="section-head"><div class="ey">Atlas</div><h2>Historical Atlas</h2></div><div id="atlasRoot"></div>`;
  anchor.parentNode?.insertBefore(section, anchor.nextSibling);
  buildPanel(section.querySelector('#atlasRoot') as HTMLElement);
  injected = true;

  const nav = document.querySelector('.nav-links');
  if (nav) {
    const a = document.createElement('a');
    a.href = '#atlas-sec';
    a.textContent = 'Atlas';
    nav.appendChild(a);
  }
}
