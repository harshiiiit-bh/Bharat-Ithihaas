// HISTORICAL WAR ROOM — historical conflict analysis and military-history
// research environment (not an operational simulator; no sensitive tactical
// detail). Tabs: War Intelligence, Campaign Atlas, Battle Research,
// Conflict Comparison, War Timeline.
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { battles, operations, operationsExtra, treaties, diplomacy, dynasties, resolveSources } from '../../services/registry';
import warsRaw from '../../data/historical/entity-wars.json';
import { loadBaseGeo } from '../../maps/geo';
import { esc, yearLabel, statusBadge, sourceList } from '../studio/shared';

const WARS = (warsRaw as any).records as any[];
const ALL_CONFLICTS: any[] = [
  ...WARS.map((w) => ({ ...w, _cat: 'war' })),
  ...(battles.records as any[]).map((b) => ({ ...b, _cat: b.kind || 'battle' })),
].sort((a, b) => a.startYear - b.startYear);

const CATEGORIES = ['war', 'battle', 'siege', 'campaign', 'rebellion', 'naval'];
const CAT_LABEL: Record<string, string> = { war: 'War', battle: 'Battle', siege: 'Siege', campaign: 'Campaign', rebellion: 'Rebellion', naval: 'Naval battle' };

function locOf(c: any): { lat: number; lng: number; name: string } | null {
  const l = c.location;
  if (l && typeof l.lat === 'number') return { lat: l.lat, lng: l.lng, name: l.name || c.region };
  return null;
}
function catOf(c: any): string {
  if (c._cat) return c._cat;
  const n = String(c.name || '').toLowerCase();
  if (/naval|sea battle|srivijaya/.test(n)) return 'naval';
  return c.kind || 'battle';
}
function belligerentNames(c: any): string[] {
  return (c.belligerents || []).map((x: any) => (typeof x === 'string' ? x : x.side || x.name || '')).filter(Boolean);
}

let mounted = false;
let map: L.Map | null = null;

export function initWarRoom(): void {
  if (mounted) return;
  const anchor = document.getElementById('atlas-sec') || document.getElementById('timeline-sec');
  if (!anchor) return;
  const section = document.createElement('section');
  section.className = 'section reveal';
  section.id = 'warroom-sec';
  section.innerHTML = `
    <div class="section-head">
      <div class="ey">Military History</div>
      <h2>Historical War Room</h2>
      <p class="studio-lede">Conflict analysis across Indian history — profiles, campaign geography, battle research, comparison and synchronized timelines. Broad strategic and political context only; no operational details.</p>
    </div>
    <div class="studio-tabs" role="tablist" aria-label="War Room sections">
      ${['intel:War Intelligence', 'atlas:Campaign Atlas', 'battles:Battle Research', 'compare:Conflict Comparison', 'timeline:War Timeline']
        .map((t, i) => { const [id, label] = t.split(':'); return `<button class="studio-tab ${i === 0 ? 'is-active' : ''}" role="tab" aria-selected="${i === 0}" data-wr="${id}">${esc(label)}</button>`; }).join('')}
    </div>
    <div id="wrBody" class="studio-body" role="tabpanel"></div>`;
  anchor.parentNode?.insertBefore(section, anchor.nextSibling);

  const body = section.querySelector('#wrBody') as HTMLElement;
  const tabs = section.querySelectorAll('.studio-tab');
  function activate(id: string) {
    tabs.forEach((t) => { const on = (t as HTMLElement).dataset.wr === id; (t as HTMLElement).classList.toggle('is-active', on); t.setAttribute('aria-selected', String(on)); });
    body.innerHTML = '';
    if (id === 'intel') renderIntel(body);
    else if (id === 'atlas') renderCampaignAtlas(body);
    else if (id === 'battles') renderBattleResearch(body);
    else if (id === 'compare') renderCompare(body);
    else renderTimeline(body);
  }
  tabs.forEach((t) => t.addEventListener('click', () => activate(String((t as HTMLElement).dataset.wr))));
  activate('intel');

  const nav = document.querySelector('.nav-links');
  if (nav && !nav.querySelector('a[href="#warroom-sec"]')) {
    const a = document.createElement('a'); a.href = '#warroom-sec'; a.textContent = 'War Room'; nav.appendChild(a);
  }
  mounted = true;
}

/* ── War Intelligence: conflict profiles ── */
function renderIntel(body: HTMLElement) {
  body.innerHTML = `
    <div class="studio-toolbar">
      <input class="studio-search" id="wrSearch" type="search" placeholder="Search wars and conflicts: Panipat, Plassey, Kargil, 1857…" aria-label="Search conflicts" />
      <select class="studio-select" id="wrCat" aria-label="Filter by category"><option value="">All categories</option>${CATEGORIES.map((c) => `<option value="${c}">${CAT_LABEL[c]}</option>`).join('')}</select>
      <select class="studio-select" id="wrEra" aria-label="Filter by era">
        <option value="">All eras</option><option value="ancient">Ancient (to 600 CE)</option><option value="medieval">Early medieval (600–1206)</option>
        <option value="sultanate">Sultanate &amp; Vijayanagara (1206–1526)</option><option value="earlymodern">Early modern (1526–1818)</option>
        <option value="colonial">Colonial (1818–1947)</option><option value="modern">Independent India (1947–)</option>
      </select>
      <span class="studio-count" id="wrCount"></span>
    </div>
    <div class="wr-grid" id="wrGrid"></div>`;

  const grid = body.querySelector('#wrGrid') as HTMLElement;
  const search = body.querySelector('#wrSearch') as HTMLInputElement;
  const cat = body.querySelector('#wrCat') as HTMLSelectElement;
  const era = body.querySelector('#wrEra') as HTMLSelectElement;
  const count = body.querySelector('#wrCount') as HTMLElement;
  let openId: string | null = null;

  function inEra(y: number, e: string) {
    if (!e) return true;
    if (e === 'ancient') return y <= 600;
    if (e === 'medieval') return y > 600 && y <= 1206;
    if (e === 'sultanate') return y > 1206 && y <= 1526;
    if (e === 'earlymodern') return y > 1526 && y <= 1818;
    if (e === 'colonial') return y > 1818 && y <= 1947;
    return y > 1947;
  }

  function relatedOps(c: any): any[] {
    const name = String(c.name || '');
    const all = [...(operations.records as any[]), ...operationsExtra.records as any[]];
    const links = (window as any).__bharatWarLinks || {};
    const ids: string[] = links[c.id] || [];
    const byId = all.filter((o) => ids.includes(o.id));
    const byName = all.filter((o) => name && (String(o.context || '').toLowerCase().includes(name.toLowerCase().split('(')[0].trim()) || String(o.theatre || '').toLowerCase().includes(name.toLowerCase().split('(')[0].trim())));
    return [...byId, ...byName].filter((v, i, a) => a.findIndex((x) => x.id === v.id) === i).slice(0, 5);
  }

  function draw() {
    const q = search.value.trim().toLowerCase();
    const c = cat.value, e = era.value;
    const filtered = ALL_CONFLICTS.filter((x) => {
      if (c && catOf(x) !== c) return false;
      if (!inEra(x.startYear, e)) return false;
      if (!q) return true;
      return (x.name + ' ' + (x.context || '') + ' ' + belligerentNames(x).join(' ') + ' ' + (x.commanders || []).join(' ') + ' ' + (x.tags || []).join(' ')).toLowerCase().includes(q);
    });
    count.textContent = `${filtered.length} of ${ALL_CONFLICTS.length} conflicts`;
    grid.innerHTML = filtered.slice(0, 80).map((x) => {
      const isOpen = openId === x.id;
      const bl = belligerentNames(x);
      const out = x.outcome?.summary || x.outcome || '';
      return `<article class="wr-card ${isOpen ? 'is-open' : ''}">
        <div class="rec-card-top"><span class="rec-range">${esc(yearLabel(x.startYear))}${x.endYear && x.endYear !== x.startYear ? '–' + esc(yearLabel(x.endYear)) : ''}</span><span class="kind-chip kind-${esc(catOf(x) === 'naval' ? 'battle' : catOf(x))}">${esc(CAT_LABEL[catOf(x)] || catOf(x))}</span></div>
        <h4 class="rec-title">${esc(x.name)}</h4>
        <div class="rec-meta">${esc(x.location?.name || x.region)}</div>
        ${bl.length ? `<div class="belligerents">${bl.map((s) => `<span>${esc(s)}</span>`).join('<em>vs</em>')}</div>` : ''}
        <p class="rec-context">${esc(x.context)}</p>
        ${out ? `<div class="outcome-line"><strong>Outcome:</strong> ${esc(typeof out === 'string' ? out : out)}</div>` : ''}
        ${x.outcome?.result ? `<div class="outcome-result">${esc(String(x.outcome.result))}</div>` : ''}
        <button class="mini-btn wr-toggle" data-id="${esc(x.id)}">${isOpen ? 'Hide profile' : 'Full profile →'}</button>
        ${isOpen ? profileHtml(x) : ''}
      </article>`;
    }).join('') || '<p class="studio-note">No conflicts match these filters.</p>';
    grid.querySelectorAll('.wr-toggle').forEach((b) => b.addEventListener('click', () => {
      const id = String((b as HTMLElement).dataset.id);
      openId = openId === id ? null : id;
      draw();
    }));
  }

  function profileHtml(x: any): string {
    const bl = belligerentNames(x);
    const ops = relatedOps(x);
    const dec = (diplomacy.records as any[]).filter((d) => Math.abs(d.startYear - x.startYear) <= 15).slice(0, 4);
    const tr = (treaties.records as any[]).filter((t) => (x.tags || []).some((tg: string) => (t.tags || []).includes(tg)) || Math.abs(t.startYear - x.startYear) <= 10).slice(0, 4);
    return `<div class="wr-profile">
      <div class="dossier-block"><h5>Historical background &amp; political circumstances</h5><p>${esc(x.context)}</p></div>
      ${bl.length ? `<div class="dossier-block"><h5>Belligerents &amp; alliances</h5><ul>${bl.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}
      ${x.commanders?.length ? `<div class="dossier-block"><h5>Command leadership</h5><p>${esc((x.commanders || []).join(', '))}</p></div>` : ''}
      ${x.significance ? `<div class="dossier-block"><h5>Historical significance</h5><p>${esc(x.significance)}</p></div>` : ''}
      ${x.interpretations?.length ? `<div class="uncertainty-note"><strong>Historical debates:</strong> ${esc(x.interpretations.join(' '))}</div>` : ''}
      ${ops.length ? `<div class="dossier-block"><h5>Linked military operations</h5><ul>${ops.map((o: any) => `<li>${esc(o.name)} (${esc(yearLabel(o.startYear))}, ${esc(o.recordType || 'operation')})</li>`).join('')}</ul></div>` : ''}
      ${dec.length ? `<div class="dossier-block"><h5>Contemporary diplomatic context</h5><ul>${dec.map((d: any) => `<li>${esc(d.name)} (${esc(yearLabel(d.startYear))})</li>`).join('')}</ul></div>` : ''}
      ${tr.length ? `<div class="dossier-block"><h5>Related treaties &amp; agreements</h5><ul>${tr.map((t: any) => `<li>${esc(t.name)} (${esc(yearLabel(t.startYear))})</li>`).join('')}</ul></div>` : ''}
      ${sourceList(resolveSources(x.sources))}
    </div>`;
  }

  search.addEventListener('input', draw);
  cat.addEventListener('change', draw);
  era.addEventListener('change', draw);
  draw();
}

/* ── Campaign Atlas: theatre map with conflicts by year ── */
function renderCampaignAtlas(body: HTMLElement) {
  body.innerHTML = `
    <div class="studio-toolbar">
      <label class="atlas-label">Year <span id="wrYearOut" class="atlas-year-out"></span></label>
      <input id="wrYearRange" class="atlas-range" type="range" min="-3300" max="2026" step="1" value="1700" style="flex:1 1 260px" aria-label="Filter conflicts by year" />
      <select class="studio-select" id="wrAtlasEra" aria-label="Quick era">
        <option value="1600">1600 (late medieval)</option><option value="1757">1757 (Plassey era)</option><option value="1857">1857 (Rebellion)</option>
        <option value="1947">1947 (Independence)</option><option value="1971">1971 (Bangladesh war)</option><option value="1999">1999 (Kargil)</option>
      </select>
      <span class="studio-count" id="wrAtlasCount"></span>
    </div>
    <div class="atlas-legend" id="wrAtlasLegend"></div>
    <div id="wrAtlasMap" class="atlas-map" style="height:460px" role="application" aria-label="Campaign atlas map"></div>
    <div class="atlas-uncertainty">Uncertainty: conflict locations are approximate historical theatre indicators, not precise operational footprints. Base geography is modern; historical boundaries are shown schema-approx only in the Historical Atlas section.</div>`;

  const mapEl = body.querySelector('#wrAtlasMap') as HTMLElement;
  const range = body.querySelector('#wrYearRange') as HTMLInputElement;
  const yearOut = body.querySelector('#wrYearOut') as HTMLElement;
  const count = body.querySelector('#wrAtlasCount') as HTMLElement;
  const legend = body.querySelector('#wrAtlasLegend') as HTMLElement;

  const m = L.map(mapEl, { center: [22.5, 80], zoom: 4, minZoom: 3, maxZoom: 10, scrollWheelZoom: false, attributionControl: false, zoomControl: true });
  map = m;
  const baseGroup = L.layerGroup().addTo(m);
  const markerGroup = L.layerGroup().addTo(m);
  loadBaseGeo().then(({ states, outline }) => {
    L.geoJSON(outline, { style: { color: '#DFA840', weight: 1, fillColor: '#0b0d12', fillOpacity: 0.5 }, interactive: false }).addTo(baseGroup);
    L.geoJSON(states, { style: { color: 'rgba(234,227,213,0.2)', weight: 0.5, fill: false }, interactive: false }).addTo(baseGroup);
    m.fitBounds([[6.7, 68.1], [37.1, 97.4]], { padding: [10, 10] });
  }).catch(() => {});
  function drawYear(y: number) {
    yearOut.textContent = yearLabel(y);
    markerGroup.clearLayers();
    const active = ALL_CONFLICTS.filter((c) => {
      const end = c.endYear ?? c.startYear;
      return c.startYear <= y + 15 && end >= y - 15 && locOf(c);
    });
    count.textContent = `${active.length} conflict${active.length === 1 ? '' : 's'} within ±15 years of ${yearLabel(y)}`;
    for (const c of active) {
      const loc = locOf(c)!;
      const color = catOf(c) === 'war' ? '#E05C42' : catOf(c) === 'rebellion' ? '#C982E0' : '#DFA840';
      L.circleMarker([loc.lat, loc.lng], { radius: catOf(c) === 'war' ? 8 : 5, color, weight: 1.5, fillColor: color, fillOpacity: 0.7 })
        .bindPopup(`<div class="atlas-popup"><div class="atlas-popup-kind">${esc(CAT_LABEL[catOf(c)] || catOf(c))} · ${esc(yearLabel(c.startYear))}</div><h4>${esc(c.name)}</h4><p>${esc(c.context || '')}</p><div class="atlas-popup-loc">${esc(loc.name)}</div></div>`)
        .addTo(markerGroup);
    }
    legend.innerHTML = `<span><span class="atlas-dot" style="background:#E05C42"></span> War</span><span><span class="atlas-dot" style="background:#DFA840"></span> Battle / siege / campaign</span><span><span class="atlas-dot" style="background:#C982E0"></span> Rebellion</span>`;
  }
  range.addEventListener('input', () => drawYear(+range.value));
  (body.querySelector('#wrAtlasEra') as HTMLSelectElement).addEventListener('change', (e) => {
    const v = +(e.target as HTMLSelectElement).value;
    range.value = String(v);
    drawYear(v);
  });
  drawYear(+range.value);
}

/* ── Battle Research: category tabs, chronology, resources ── */
function renderBattleResearch(body: HTMLElement) {
  const cats: Array<{ key: string; label: string; items: any[] }> = [
    { key: 'battle', label: 'Battles', items: ALL_CONFLICTS.filter((c) => catOf(c) === 'battle') },
    { key: 'siege', label: 'Sieges', items: ALL_CONFLICTS.filter((c) => catOf(c) === 'siege') },
    { key: 'naval', label: 'Naval battles', items: ALL_CONFLICTS.filter((c) => catOf(c) === 'naval' || /naval|srivijaya|sea/i.test(c.name)) },
    { key: 'rebellion', label: 'Rebellions', items: ALL_CONFLICTS.filter((c) => catOf(c) === 'rebellion') },
    { key: 'campaign', label: 'Campaigns', items: ALL_CONFLICTS.filter((c) => catOf(c) === 'campaign') },
  ];
  body.innerHTML = `
    <p class="studio-note">Separate research categories for battles, sieges, naval battles, rebellions and campaigns. Each entry links to its commanders, strategic context, documented outcome, debates and references.</p>
    ${cats.map((c) => `<div class="wr-catblock"><h4 class="learn-sub">${esc(c.label)} (${c.items.length})</h4><div class="card-grid">${c.items.slice(0, 20).map((x) => `<article class="rec-card"><div class="rec-card-top"><span class="rec-range">${esc(yearLabel(x.startYear))}</span>${statusBadge(x.status)}</div><h4 class="rec-title">${esc(x.name)}</h4><div class="rec-meta">${esc(x.location?.name || x.region)}</div><p class="rec-context">${esc(x.context)}</p>${x.commanders?.length ? `<div class="rec-meta" style="margin-top:.4rem"><strong>Commanders:</strong> ${esc(x.commanders.join(', '))}</div>` : ''}${x.outcome?.summary ? `<div class="outcome-line">${esc(x.outcome.summary)}</div>` : ''}${x.interpretations?.length ? `<details class="interp"><summary>Historical debates</summary><ul>${x.interpretations.map((i: string) => `<li>${esc(i)}</li>`).join('')}</ul></details>` : ''}${sourceList(resolveSources(x.sources))}</article>`).join('')}</div></div>`).join('')}`;
}

/* ── Conflict Comparison: consistent categories across periods ── */
function renderCompare(body: HTMLElement) {
  body.innerHTML = `
    <p class="studio-note">Compare any three conflicts across periods using the same historical categories. Tactical outcomes are distinct from strategic consequences.</p>
    <div class="studio-toolbar">
      <select class="studio-select" id="wrCmpA" aria-label="First conflict"></select>
      <select class="studio-select" id="wrCmpB" aria-label="Second conflict"></select>
      <select class="studio-select" id="wrCmpC" aria-label="Third conflict"></select>
    </div>
    <div id="wrCmpOut"></div>`;
  const opts = ALL_CONFLICTS.map((c) => `<option value="${esc(c.id)}">${esc(c.name)} (${esc(yearLabel(c.startYear))})</option>`).join('');
  for (const id of ['#wrCmpA', '#wrCmpB', '#wrCmpC']) {
    const s = body.querySelector(id) as HTMLSelectElement;
    s.innerHTML = `<option value="">— none —</option>` + opts;
  }
  const A = body.querySelector('#wrCmpA') as HTMLSelectElement;
  const B = body.querySelector('#wrCmpB') as HTMLSelectElement;
  const C = body.querySelector('#wrCmpC') as HTMLSelectElement;
  A.value = 'battle-panipat-3'; B.value = 'battle-plassey'; C.value = 'war-kargil-1999';
  const out = body.querySelector('#wrCmpOut') as HTMLElement;

  function render() {
    const chosen = [A.value, B.value, C.value].map((id) => ALL_CONFLICTS.find((c) => c.id === id)).filter(Boolean) as any[];
    if (!chosen.length) { out.innerHTML = '<p class="studio-note">Pick at least one conflict.</p>'; return; }
    const rows: Array<[string, (c: any) => string]> = [
      ['Date', (c) => yearLabel(c.startYear) + (c.endYear && c.endYear !== c.startYear ? '–' + yearLabel(c.endYear) : '')],
      ['Category', (c) => CAT_LABEL[catOf(c)] || catOf(c)],
      ['Theatre / location', (c) => (c.location?.name || c.region)],
      ['Belligerents', (c) => belligerentNames(c).join(' vs ') || '—'],
      ['Commanders', (c) => (c.commanders || []).join(', ') || '—'],
      ['Documented outcome', (c) => (typeof c.outcome === 'string' ? c.outcome : c.outcome?.summary) || '—'],
      ['Result classification', (c) => c.outcome?.result || 'not classified'],
      ['Significance', (c) => c.significance || '—'],
      ['Historical debates', (c) => (c.interpretations || []).join(' ') || '—'],
    ];
    out.innerHTML = `<div class="compare-scroll"><table class="compare-table">
      <thead><tr><th></th>${chosen.map((c) => `<th>${esc(c.name)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([label, fn]) => `<tr><th>${esc(label)}</th>${chosen.map((c) => `<td>${esc(String(fn(c)))}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>
    <p class="studio-note small">Result classifications reflect documented outcomes; they do not equate tactical victories with strategic consequences.</p>`;
  }
  [A, B, C].forEach((s) => s.addEventListener('change', render));
  render();
}

/* ── War Timeline: synchronized multi-track timeline ── */
function renderTimeline(body: HTMLElement) {
  body.innerHTML = `
    <p class="studio-note">A synchronized timeline across conflicts, dynasties, treaties and diplomatic events. Adjust the range and scroll horizontally.</p>
    <div class="studio-toolbar">
      <select class="studio-select" id="wrTlRange" aria-label="Timeline range">
        <option value="ancient">Ancient (to 600 CE)</option><option value="medieval">600–1526</option><option value="earlymodern">1526–1818</option>
        <option value="colonial">1818–1947</option><option value="modern">1947–present</option><option value="all">All of history</option>
      </select>
    </div>
    <div class="wr-timeline-wrap" id="wrTimeline" role="table" aria-label="Synchronized war timeline"></div>`;

  const sel = body.querySelector('#wrTlRange') as HTMLSelectElement;
  const wrap = body.querySelector('#wrTimeline') as HTMLElement;
  const RANGES: Record<string, [number, number]> = {
    ancient: [-3300, 600], medieval: [600, 1526], earlymodern: [1526, 1818], colonial: [1818, 1947], modern: [1947, 2026], all: [-3300, 2026],
  };
  function draw() {
    const [from, to] = RANGES[sel.value] || RANGES.all;
    const rows: Array<{ label: string; class: string; items: any[] }> = [
      { label: 'Wars', class: 'tl-war', items: WARS.filter((w) => w.startYear >= from && w.startYear <= to).sort((a, b) => a.startYear - b.startYear) },
      { label: 'Battles & sieges', class: 'tl-battle', items: (battles.records as any[]).filter((b) => b.startYear >= from && b.startYear <= to && b.kind !== 'campaign' && b.kind !== 'rebellion').sort((a, b) => a.startYear - b.startYear) },
      { label: 'Rebellions & campaigns', class: 'tl-rebel', items: (battles.records as any[]).filter((b) => b.startYear >= from && b.startYear <= to && (b.kind === 'campaign' || b.kind === 'rebellion')).sort((a, b) => a.startYear - b.startYear) },
      { label: 'Diplomacy & treaties', class: 'tl-dip', items: [...(diplomacy.records as any[]), ...(treaties.records as any[])].filter((d) => d.startYear >= from && d.startYear <= to).sort((a, b) => a.startYear - b.startYear) },
      { label: 'Dynasties & states', class: 'tl-dyn', items: (dynasties.records as any[]).filter((d) => (d.endYear ?? d.startYear) >= from && d.startYear <= to).sort((a, b) => a.startYear - b.startYear) },
    ];
    const span = Math.max(1, to - from);
    wrap.innerHTML = rows.map((r) => `
      <div class="wr-tl-row">
        <div class="wr-tl-label">${esc(r.label)} <span class="studio-count">${r.items.length}</span></div>
        <div class="wr-tl-track">
          ${r.items.slice(0, 120).map((it) => {
            const startPct = Math.max(0, Math.min(100, ((it.startYear - from) / span) * 100));
            const end = it.endYear ?? it.startYear;
            const widthPct = Math.max(0.7, Math.min(100 - startPct, ((end - it.startYear) / span) * 100));
            return `<div class="wr-tl-event ${r.class}" style="left:${startPct.toFixed(2)}%;width:${widthPct.toFixed(2)}%" title="${esc(it.name)} (${esc(yearLabel(it.startYear))})"><span>${esc(it.name)}</span></div>`;
          }).join('')}
        </div>
      </div>`).join('') + `<div class="wr-tl-axis"><span>${esc(yearLabel(from))}</span><span>${esc(yearLabel(to))}</span></div>`;
  }
  sel.addEventListener('change', draw);
  draw();
}
