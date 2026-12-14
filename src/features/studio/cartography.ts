// Historical Cartography Lab — advanced map laboratory with independent
// layers, synchronized year selection, year-vs-year comparison, and
// downloadable map reports. Every layer carries temporal validity and
// uncertainty.
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { battles, monuments, operations, operationsExtra, dynasties, documents, resolveSources } from '../../services/registry';
import { PERIODS } from '../../data/periods';
import { loadBaseGeo } from '../../maps/geo';
import { diplomacy } from '../../services/registry';
import { esc, yearLabel } from './shared';

interface MapLayer {
  id: string;
  label: string;
  color: string;
  temporal: string;
  source: string;
  uncertainty: string;
  items: Array<{ name: string; lat: number; lng: number; year: number; popup: string }>;
  line?: any; // optional GeoJSON styled layer
}

function batch(): MapLayer[] {
  const battlesLayer: MapLayer = {
    id: 'battles', label: 'Battles & conflict locations', color: '#E05C42', temporal: 'Ancient to present (variable dates)', source: 'Curated battles dataset', uncertainty: 'Locations are approximate theatre points.', items: [],
  };
  for (const b of battles.records as any[]) {
    if (b.location && typeof b.location.lat === 'number') {
      battlesLayer.items.push({ name: b.name, lat: b.location.lat, lng: b.location.lng, year: b.startYear, popup: `<b>${esc(b.name)}</b><br>${esc(yearLabel(b.startYear))} · ${esc(b.kind || 'conflict')}<br>${esc(b.location.name || '')}` });
    }
  }
  const monLayer: MapLayer = { id: 'monuments', label: 'Monuments & heritage', color: '#DFA840', temporal: 'All periods', source: 'Monuments dataset', uncertainty: 'Coordinates are site centres.', items: [] };
  for (const m of monuments.records as any[]) {
    if (m.location && typeof m.location.lat === 'number') monLayer.items.push({ name: m.name, lat: m.location.lat, lng: m.location.lng, year: m.startYear, popup: `<b>${esc(m.name)}</b><br>${esc(yearLabel(m.startYear))} · ${esc(m.type || '')}<br>${esc(m.location.name || '')}` });
  }
  const opsLayer: MapLayer = { id: 'operations', label: 'Military operation locations', color: '#2EC4B6', temporal: '1947–present (publicly documented)', source: 'Operations dataset', uncertainty: 'Broad theatre indicators only; no operational detail.', items: [] };
  for (const o of [...(operations.records as any[]), ...(operationsExtra.records as any[])]) {
    if (o.location && typeof o.location.lat === 'number') opsLayer.items.push({ name: o.name, lat: o.location.lat, lng: o.location.lng, year: o.startYear, popup: `<b>${esc(o.name)}</b><br>${esc(yearLabel(o.startYear))} · ${esc(o.recordType || 'operation')}<br>${esc(o.theatre || '')}` });
  }
  const diplomaLayer: MapLayer = { id: 'diplomacy', label: 'Diplomatic & treaty locations', color: '#9B7BE0', temporal: 'Ancient to present', source: 'Diplomacy & treaties datasets', uncertainty: 'No precise geography for many treaties; only geolocated records appear.', items: [] };
  // diplomacy records don't have explicit locations in all cases; use regional centre approximations only where location exists
  for (const d of diplomacy.records as any[]) {
    if (d.location && typeof d.location.lat === 'number') diplomaLayer.items.push({ name: d.name, lat: d.location.lat, lng: d.location.lng, year: d.startYear, popup: `<b>${esc(d.name)}</b><br>${esc(yearLabel(d.startYear))}` });
  }
  const dynLayer: MapLayer = { id: 'dynasties', label: 'Kingdom / dynasty cores (approx.)', color: '#5AD0A0', temporal: 'Period-specific spheres', source: 'Atlas periods (hist.discovery)', uncertainty: 'Schematic spheres around major centres — not borders.', items: [] };
  // Use period coreAreas as approximate points
  for (const p of PERIODS) {
    for (const a of p.coreAreas) {
      dynLayer.items.push({ name: `${p.name}: ${a.name}`, lat: a.lat, lng: a.lng, year: p.from, popup: `<b>${esc(p.name)}</b><br>${esc(yearLabel(p.from))}–${esc(yearLabel(p.to))}<br>${esc(a.name)}<br><i>Approx. sphere</i>` });
    }
  }
  const tradeLayer: MapLayer = {
    id: 'trade', label: 'Historical trade routes (schematic)', color: '#F0B26A', temporal: 'Ancient to early modern',
    source: 'Curated trade knowledge (schematic lines)', uncertainty: 'Stylised trade-route schematics — not surveyed routes.',
    items: [],
    line: {
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', properties: { name: 'Uttarapatha (north-west to Gangetic plain)' }, geometry: { type: 'LineString', coordinates: [[72.8, 33.7], [74.3, 31.5], [76.8, 29.4], [79.9, 27.0], [85.1, 25.6], [88.3, 22.6]] } },
        { type: 'Feature', properties: { name: 'Dakshinapatha (Gangetic plain to Deccan)' }, geometry: { type: 'LineString', coordinates: [[79.9, 27.0], [78.0, 23.2], [75.8, 23.2], [75.5, 19.5], [77.5, 15.3], [79.1, 10.8]] } },
        { type: 'Feature', properties: { name: 'Indo-Roman sea route (Red Sea to Muziris)' }, geometry: { type: 'LineString', coordinates: [[43.5, 12.8], [52.0, 14.0], [63.0, 11.0], [73.5, 9.0], [76.2, 10.2]] } },
        { type: 'Feature', properties: { name: 'Bay of Bengal maritime network' }, geometry: { type: 'LineString', coordinates: [[80.3, 13.1], [85.8, 16.0], [92.7, 11.7], [98.5, 8.0], [103.8, 1.3]] } },
      ],
    },
  };
  const religiousLayer: MapLayer = { id: 'religious', label: 'Religious & educational centres', color: '#8CC6F2', temporal: 'All periods', source: 'Documents & civilisations datasets', uncertainty: 'Approximate centres.', items: [] };
  const RELIGIOUS = [
    ['Nalanda', 25.14, 85.44, 427], ['Sarnath', 25.38, 83.02, -528], ['Bodh Gaya', 24.70, 85.03, -528],
    ['Sanchi', 23.48, 77.74, 250], ['Shravanabelagola', 12.86, 76.49, 983], ['Taxila', 33.75, 72.79, -500],
    ['Kanchipuram', 12.84, 79.70, 600], ['Varanasi', 25.32, 83.01, -800], ['Amritsar', 31.63, 74.87, 1588],
  ];
  for (const [name, lat, lng, year] of RELIGIOUS) religiousLayer.items.push({ name: name as string, lat: lat as number, lng: lng as number, year: year as number, popup: `<b>${esc(name)}</b><br>centre active from c. ${esc(yearLabel(year as number))}` });

  return [battlesLayer, monLayer, opsLayer, diplomaLayer, dynLayer, tradeLayer, religiousLayer];
}

let labMounted = false;

export function renderCartographyLab(container: HTMLElement) {
  const layers = batch();
  container.innerHTML = `
    <p class="studio-note">Advanced map laboratory: toggle independent historical layers, scrub through time, compare political geography across two years, and download a map report. Every layer carries temporal validity, source attribution and uncertainty.</p>
    <div class="studio-toolbar">
      <label class="atlas-label" for="clYear" style="min-width:200px">Focus year <span id="clYearOut" class="atlas-year-out"></span></label>
      <input id="clYear" class="atlas-range" type="range" min="-3300" max="2026" step="1" value="1700" style="flex:1 1 220px" aria-label="Historical year" />
      <button class="mini-btn" id="clReport">⬇ Download map report</button>
    </div>
    <div class="studio-toolbar">
      <div class="atlas-layer-row" id="clLayers"></div>
    </div>
    <div class="cl-grid">
      <div>
        <div class="atlas-legend"><span class="atlas-legend-dot" style="background:#DFA840"></span><span id="clLegendLabel">All active layers</span></div>
        <div id="clMap" class="atlas-map" style="height:420px" role="application" aria-label="Historical cartography map"></div>
      </div>
      <div class="cl-panel">
        <h4 class="learn-sub">Layer metadata</h4>
        <div id="clMeta"></div>
        <h4 class="learn-sub" style="margin-top:1rem">Compare two years</h4>
        <div class="cl-compare">
          <label class="atlas-label" for="clYearA">Year A</label>
          <input id="clYearA" class="studio-select" type="number" value="1200" min="-3300" max="2026" />
          <label class="atlas-label" for="clYearB">Year B</label>
          <input id="clYearB" class="studio-select" type="number" value="1700" min="-3300" max="2026" />
          <button class="mini-btn primary" id="clCompareBtn">Compare</button>
        </div>
        <div id="clCompareOut" class="cl-compare-out"></div>
      </div>
    </div>
    <div class="atlas-foot"><div class="atlas-uncertainty" id="clUncertainty"></div><div class="atlas-attrib">Base geography: DataMeet (CC-0) &amp; india-maps-data state boundaries. Historical layers are approximate and clearly labelled; no territorial boundary is invented.</div></div>`;

  const mapEl = container.querySelector('#clMap') as HTMLElement;
  const m = L.map(mapEl, { center: [22.5, 80], zoom: 4, minZoom: 3, maxZoom: 10, scrollWheelZoom: false, attributionControl: false, zoomControl: true });
  const base = L.layerGroup().addTo(m);
  const active: Record<string, L.LayerGroup> = {};
  for (const l of layers) active[l.id] = L.layerGroup();

  loadBaseGeo().then(({ states, outline }) => {
    L.geoJSON(outline, { style: { color: '#DFA840', weight: 1, fillColor: '#0b0d12', fillOpacity: 0.5 }, interactive: false }).addTo(base);
    L.geoJSON(states, { style: { color: 'rgba(234,227,213,0.2)', weight: 0.5, fill: false }, interactive: false }).addTo(base);
    m.fitBounds([[6.7, 68.1], [37.1, 97.4]], { padding: [10, 10] });
  }).catch(() => {});

  const yearInput = container.querySelector('#clYear') as HTMLInputElement;
  const yearOut = container.querySelector('#clYearOut') as HTMLElement;
  const layerRow = container.querySelector('#clLayers') as HTMLElement;
  const metaEl = container.querySelector('#clMeta') as HTMLElement;
  const uncEl = container.querySelector('#clUncertainty') as HTMLElement;

  const state: Record<string, boolean> = { battles: true, monuments: true, dynasties: true, trade: true, religious: true, operations: false, diplomacy: false };

  for (const l of layers) {
    const chip = document.createElement('label');
    chip.className = 'atlas-layer-chip';
    chip.innerHTML = `<input type="checkbox" data-layer="${esc(l.id)}" ${state[l.id] ? 'checked' : ''}><span class="atlas-dot" style="background:${l.color}"></span>${esc(l.label)}`;
    layerRow.appendChild(chip);
    chip.querySelector('input')!.addEventListener('change', (e) => {
      state[l.id] = (e.target as HTMLInputElement).checked;
      renderLayers();
      renderMeta();
    });
  }

  function renderLayers() {
    const y = +yearInput.value;
    yearOut.textContent = yearLabel(y);
    for (const l of layers) active[l.id].clearLayers();
    for (const l of layers) {
      if (!state[l.id]) { m.removeLayer(active[l.id]); continue; }
      active[l.id].addTo(m);
      if (l.line) {
        L.geoJSON(l.line, { style: { color: l.color, weight: 2, dashArray: '5 5', opacity: 0.75 }, interactive: false }).addTo(active[l.id]);
      }
      for (const it of l.items) {
        // temporal filter: only show events whose year is within +-80 years or all "static" layers (monuments, dynasties, religious) at any year
        const isStatic = l.id === 'monuments' || l.id === 'religious' || l.id === 'dynasties' || l.id === 'trade';
        if (!isStatic && Math.abs(it.year - y) > 80) continue;
        const marker = L.circleMarker([it.lat, it.lng], { radius: l.id === 'dynasties' ? 4 : 5, color: l.color, weight: 1, fillColor: l.color, fillOpacity: 0.65 });
        marker.bindPopup(`<div class="atlas-popup">${it.popup}<div class="atlas-popup-src">${esc(l.source)} · ${esc(l.uncertainty)}</div></div>`);
        marker.addTo(active[l.id]);
        marker.setStyle({ opacity: 0.9 });
      }
    }
    uncEl.textContent = `Uncertainty: historical layers are approximate; layer metadata below lists source and temporal validity.`;
  }

  function renderMeta() {
    const selected = layers.filter((l) => state[l.id]);
    metaEl.innerHTML = selected.map((l) => `<div class="cl-meta-item"><div class="cl-meta-dot" style="background:${l.color}"></div><div><strong>${esc(l.label)}</strong><div class="cl-meta-line">Temporal: ${esc(l.temporal)}</div><div class="cl-meta-line">Source: ${esc(l.source)}</div><div class="cl-meta-line">Uncertainty: ${esc(l.uncertainty)}</div></div></div>`).join('') || '<p class="studio-note">No layers selected.</p>';
  }

  yearInput.addEventListener('input', () => { renderLayers(); });
  (container.querySelector('#clCompareBtn') as HTMLElement).addEventListener('click', () => {
    const a = +(container.querySelector('#clYearA') as HTMLInputElement).value;
    const b = +(container.querySelector('#clYearB') as HTMLInputElement).value;
    const pa = PERIODS.filter((p) => a >= p.from && a <= p.to);
    const pb = PERIODS.filter((p) => b >= p.from && b <= p.to);
    const out = container.querySelector('#clCompareOut') as HTMLElement;
    out.innerHTML = `<div class="cl-compare-col"><h5>${esc(yearLabel(a))}</h5>${pa.length ? pa.map((p) => `<div>${esc(p.name)}</div>`).join('') : '<span class="studio-note small">No period overlaps this year in the curated atlas.</span>'}</div>
      <div class="cl-compare-col"><h5>${esc(yearLabel(b))}</h5>${pb.length ? pb.map((p) => `<div>${esc(p.name)}</div>`).join('') : '<span class="studio-note small">No period overlaps this year in the curated atlas.</span>'}</div>`;
  });

  (container.querySelector('#clReport') as HTMLElement).addEventListener('click', () => {
    const y = +yearInput.value;
    const selected = layers.filter((l) => state[l.id]);
    const reportLines: string[] = [];
    reportLines.push(`BHARAT ITIHAAS — HISTORICAL CARTOGRAPHY LAB REPORT`);
    reportLines.push(`Generated for focus year: ${yearLabel(y)}`);
    reportLines.push(`Layers active: ${selected.map((l) => l.label).join('; ')}`);
    reportLines.push('');
    for (const l of selected) {
      reportLines.push(`== ${l.label} ==`);
      reportLines.push(`  Temporal validity: ${l.temporal}`);
      reportLines.push(`  Source: ${l.source}`);
      reportLines.push(`  Uncertainty: ${l.uncertainty}`);
      for (const it of l.items.slice(0, 50)) reportLines.push(`  - ${it.name} (${it.lat.toFixed(2)}, ${it.lng.toFixed(2)}) [${yearLabel(it.year)}]`);
      reportLines.push('');
    }
    const blob = new Blob([reportLines.join('\n')], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `bharat-cartography-report-${y}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  renderLayers();
  renderMeta();
  labMounted = true;
}
