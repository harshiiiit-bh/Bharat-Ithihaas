// Research-oriented studio views: civilisation deep profiles, regional history,
// military heritage archive, operations 2.0 archive with completeness tracker,
// diplomacy, economic history, social history.
import {
  civilisationsDeep, regions, militaryOrganizations, operationsExtra, diplomacy,
  economicHistory, socialHistory, operations, resolveSources,
} from '../../services/registry';
import { esc, yearLabel, rangeLabel, statusBadge, sourceList, listOf } from './shared';
import { getEntity, getNeighborsByType, relationLabel } from '../../services/knowledge-graph';

const bullets = (items: string[] | string) => `<ul>${(Array.isArray(items) ? items : [items]).map((i) => `<li>${esc(String(i))}</li>`).join('')}</ul>`;

/* ── Civilisation Deep-Research System ── */
export function renderCivilisationsDeep(container: HTMLElement) {
  const recs = civilisationsDeep.records as any[];
  container.innerHTML = `
    <p class="studio-note">Deep profiles of Indian civilisational development: archaeology, material evidence, chronology notes, centres, developments, scholarly debates and primary sources. Chronologies are presented with their debates intact.</p>
    <div class="card-stack" id="cdList"></div>`;
  const list = container.querySelector('#cdList') as HTMLElement;
  let open: string | null = recs[0]?.id || null;
  function draw() {
    list.innerHTML = recs.map((r) => {
      const isOpen = open === r.id;
      return `<article class="civ-deep ${isOpen ? 'is-open' : ''}">
        <button class="civ-deep-head" aria-expanded="${isOpen}" data-id="${esc(r.id)}">
          <span class="civ-pair"><strong>${esc(r.name)}</strong></span>
          <span class="civ-range">${esc(rangeLabel(r.startYear, r.endYear))}</span>
          <span class="ruler-chev">${isOpen ? '−' : '+'}</span>
        </button>
        ${isOpen ? `<div class="civ-deep-body">
          <p class="dossier-lede">${esc(r.context)}</p>
          <div class="dossier-block"><h5>Archaeology</h5><p>${esc(r.archaeology || '—')}</p></div>
          ${r.materialEvidence?.length ? `<div class="dossier-block"><h5>Material evidence</h5>${bullets(r.materialEvidence)}</div>` : ''}
          ${r.chronologyNote ? `<div class="dossier-block"><h5>Chronology note</h5><p>${esc(r.chronologyNote)}</p></div>` : ''}
          ${r.centres?.length ? `<div class="dossier-block"><h5>Important centres</h5><p>${esc(r.centres.join(' · '))}</p></div>` : ''}
          ${r.developments?.length ? `<div class="dossier-block"><h5>Key developments</h5>${bullets(r.developments)}</div>` : ''}
          ${r.debates?.length ? `<div class="uncertainty-note"><strong>Scholarly debates:</strong> ${esc(r.debates.join(' '))}</div>` : ''}
          ${sourceList(resolveSources(r.sources))}
        </div>` : ''}
      </article>`;
    }).join('');
    list.querySelectorAll('.civ-deep-head').forEach((btn) => btn.addEventListener('click', () => {
      const id = String((btn as HTMLElement).dataset.id);
      open = open === id ? null : id;
      draw();
    }));
  }
  draw();
}

/* ── Complete Regional History Project ── */
export function renderRegions(container: HTMLElement) {
  const recs = regions.records as any[];
  let activeRegion = recs[0]?.id || '';
  container.innerHTML = `
    <p class="studio-note">Independent regional research tracks covering every major Indian region. Historical geography is distinguished from present-day political boundaries; cross-border historical regions are treated as historical, not political.</p>
    <div class="region-tabs" id="regionTabs"></div>
    <div id="regionDetail"></div>`;
  const tabs = container.querySelector('#regionTabs') as HTMLElement;
  const detail = container.querySelector('#regionDetail') as HTMLElement;
  function drawTabs() {
    tabs.innerHTML = recs.map((r) => `<button class="region-tab ${r.id === activeRegion ? 'is-active' : ''}" data-id="${esc(r.id)}">${esc(r.name)}</button>`).join('');
    tabs.querySelectorAll('.region-tab').forEach((t) => t.addEventListener('click', () => { activeRegion = String((t as HTMLElement).dataset.id); drawTabs(); drawDetail(); }));
  }
  function drawDetail() {
    const r = recs.find((x) => x.id === activeRegion);
    if (!r) { detail.innerHTML = ''; return; }
    detail.innerHTML = `
      <article class="dossier">
        <div class="dossier-head">
          <div class="rec-range">${esc(rangeLabel(r.startYear, r.endYear))}</div>
          <h3 class="dossier-title">${esc(r.name)}</h3>
          <div class="dossier-badges"><span class="st-badge st-region">${esc(r.region)}</span>${statusBadge(r.status)}</div>
        </div>
        <p class="dossier-lede">${esc(r.context)}</p>
        ${r.periods?.length ? `<div class="dossier-block"><h5>Periods</h5><div class="region-periods">${r.periods.map((p: any) => `<div class="region-period"><div class="rp-head"><strong>${esc(p.name)}</strong><span class="rp-range">${esc(p.range)}</span></div><p>${esc(p.summary)}</p></div>`).join('')}</div></div>` : ''}
        ${r.keyPolities?.length ? `<div class="dossier-block"><h5>Key polities</h5>${bullets(r.keyPolities)}</div>` : ''}
        ${r.landmarks?.length ? `<div class="dossier-block"><h5>Landmarks</h5><p>${esc(r.landmarks.join(' · '))}</p></div>` : ''}
        ${(r.keyEvents || []).length ? `<div class="dossier-block"><h5>Key linked events</h5><div class="region-events">${(r.keyEvents as string[]).map((ev) => {
          const n = getEntity(ev);
          return n ? `<a class="region-event" href="#regEvt-${esc(ev)}" data-ev="${esc(ev)}"><span class="re-name">${esc(n.name)}</span><span class="re-meta">${esc(yearLabel(n.startYear))} · ${esc(n.kind)}</span></a>` : '';
        }).join('')}</div></div>` : ''}
        <div class="region-graph">${(() => {
          const node = getEntity(r.id);
          if (!node) return '';
          const groups = getNeighborsByType(r.id);
          if (!groups.length) return '';
          return `<h5 class="learn-sub">Connections in the knowledge graph</h5><div class="ie-groups">${groups.map((g) => `<div class="ie-group"><div class="ie-group-head"><span class="ie-rel">${esc(relationLabel(g.type))}</span><span class="ie-count">${g.items.length}</span></div><div class="ie-chips">${g.items.slice(0, 10).map((x) => `<span class="ie-chip">${esc(x.node.name)}</span>`).join('')}</div></div>`).join('')}</div>`;
        })()}</div>
        ${r.notes ? `<div class="uncertainty-note">${esc(r.notes)}</div>` : ''}
        ${sourceList(resolveSources(r.sources))}
      </article>`;
    detail.querySelectorAll('.region-event').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      const id = String((a as HTMLElement).dataset.ev);
      const btn = document.querySelector('.studio-tab[data-tab="intelligence"]') as HTMLElement | null;
      if (btn) { btn.click(); setTimeout(() => { const input = document.querySelector('#ieSearch') as HTMLInputElement | null; if (input) { input.value = getEntity(id)?.name || ''; input.dispatchEvent(new Event('input')); } }, 60); }
    }));
  }
  drawTabs();
  drawDetail();
}

/* ── Indian Military Heritage Archive ── */
export function renderMilitaryHeritage(container: HTMLElement) {
  const recs = militaryOrganizations.records as any[];
  const types = Array.from(new Set(recs.map((r) => r.orgType))).sort();
  const TYPE_LABEL: Record<string, string> = {
    'ancient-institution': 'Ancient institutions', 'early-modern-institution': 'Early modern institutions',
    'colonial-institution': 'Colonial institutions', 'freedom-struggle-institution': 'Freedom-struggle institutions',
    'military-service': 'Armed forces', 'central-armed-police': 'Central Armed Police Forces',
    paramilitary: 'Paramilitary', 'specialised-unit': 'Specialised units', 'international-institution': 'International',
    'disaster-response-institution': 'Disaster response',
  };
  container.innerHTML = `
    <p class="studio-note">Institutional evolution of Indian military and security organisations — central armed police forces, armed services, specialised units and international commitments are distinguished by their correct type.</p>
    <div class="studio-toolbar">
      <input class="studio-search" id="mhSearch" type="search" placeholder="Search institutions, responsibilities, milestones…" aria-label="Search military heritage" />
      <select class="studio-select" id="mhType" aria-label="Filter by institutional type"><option value="">All institution types</option>${types.map((t) => `<option value="${t}">${esc(TYPE_LABEL[t] || t)}</option>`).join('')}</select>
      <span class="studio-count" id="mhCount"></span>
    </div>
    <div class="stock-grid" id="mhGrid"></div>`;
  const grid = container.querySelector('#mhGrid') as HTMLElement;
  const search = container.querySelector('#mhSearch') as HTMLInputElement;
  const type = container.querySelector('#mhType') as HTMLSelectElement;
  const count = container.querySelector('#mhCount') as HTMLElement;
  function draw() {
    const q = search.value.trim().toLowerCase(), t = type.value;
    const f = recs.filter((r) => (!t || r.orgType === t) && (!q || (r.name + ' ' + (r.context || '') + ' ' + (r.responsibilities || []).join(' ') + ' ' + (r.personalities || []).join(' ')).toLowerCase().includes(q)));
    count.textContent = `${f.length} of ${recs.length} institutions`;
    grid.innerHTML = f.map((r) => `<article class="stock-card">
      <div class="rec-card-top"><span class="rec-range">${r.startYear < 0 ? esc(yearLabel(r.startYear)) : esc(r.startYear)}${r.endYear && r.endYear !== r.startYear && r.endYear < 2026 ? '–' + esc(r.endYear) : '–present'}</span><span class="kind-chip">${esc(TYPE_LABEL[r.orgType] || r.orgType)}</span></div>
      <h4 class="rec-title">${esc(r.name)}</h4>
      <p class="rec-context">${esc(r.context)}</p>
      ${r.establishmentNote ? `<div class="outcome-line"><strong>Establishment:</strong> ${esc(r.establishmentNote)}</div>` : ''}
      ${r.responsibilities?.length ? `<div class="dossier-block"><h5>Historical responsibilities</h5>${bullets(r.responsibilities)}</div>` : ''}
      ${r.milestones?.length ? `<div class="dossier-block"><h5>Significant milestones</h5>${bullets(r.milestones)}</div>` : ''}
      ${r.personalities?.length ? `<div class="outcome-line"><strong>Notable personalities:</strong> ${esc(r.personalities.join(', '))}</div>` : ''}
      ${sourceList(resolveSources(r.sources))}
    </article>`).join('') || '<p class="studio-note">No institutions match.</p>';
  }
  search.addEventListener('input', draw);
  type.addEventListener('change', draw);
  draw();
}

/* ── Operations Research System 2.0 + archive-completeness tracker ── */
export function renderOperationsArchive(container: HTMLElement) {
  const base = operations.records as any[];
  const extra = operationsExtra.records as any[];
  const all = [...base, ...extra];
  const types = Array.from(new Set(all.map((r) => r.recordType || 'operation'))).sort();
  const services = Array.from(new Set(all.flatMap((r) => r.services || []))).sort();
  container.innerHTML = `
    <p class="studio-note">Research-grade operations archive: operations, deployments, battles, campaigns, mobilisations, humanitarian and peacekeeping missions. Includes a transparent archive-completeness tracker — coverage is incomplete and gaps are disclosed, not hidden.</p>
    <div class="studio-toolbar">
      <input class="studio-search" id="oaSearch" type="search" placeholder="Search operations, services, theatres, years…" aria-label="Search operations archive" />
      <select class="studio-select" id="oaType" aria-label="Operation type"><option value="">All record types</option>${types.map((t) => `<option value="${t}">${esc(t)}</option>`).join('')}</select>
      <select class="studio-select" id="oaService" aria-label="Service"><option value="">All services</option>${services.map((t) => `<option value="${t}">${esc(t)}</option>`).join('')}</select>
      <select class="studio-select" id="oaEra" aria-label="Era"><option value="">All eras</option><option value="pre1947">Pre-1947</option><option value="1947">1947–1990</option><option value="1990">1990–present</option></select>
      <span class="studio-count" id="oaCount"></span>
    </div>
    <details class="rev-sec" style="margin-bottom:1rem"><summary>Archive-completeness tracker</summary>${completenessHtml(all)}</details>
    <div class="ops-grid" id="oaGrid"></div>`;
  const grid = container.querySelector('#oaGrid') as HTMLElement;
  const search = container.querySelector('#oaSearch') as HTMLInputElement;
  const type = container.querySelector('#oaType') as HTMLSelectElement;
  const svc = container.querySelector('#oaService') as HTMLSelectElement;
  const era = container.querySelector('#oaEra') as HTMLSelectElement;
  const count = container.querySelector('#oaCount') as HTMLElement;
  function inEra(y: number, e: string) {
    if (!e) return true;
    if (e === 'pre1947') return y < 1947;
    if (e === '1947') return y >= 1947 && y < 1990;
    return y >= 1990;
  }
  function draw() {
    const q = search.value.trim().toLowerCase();
    const t = type.value, s = svc.value, e = era.value;
    const f = all.filter((r) => {
      if (t && (r.recordType || 'operation') !== t) return false;
      if (s && !(r.services || []).includes(s)) return false;
      if (!inEra(r.startYear, e)) return false;
      if (!q) return true;
      return (r.name + ' ' + (r.officialName || '') + ' ' + (r.context || '') + ' ' + (r.theatre || '') + ' ' + (r.services || []).join(' ') + ' ' + (r.tags || []).join(' ')).toLowerCase().includes(q);
    });
    count.textContent = `${f.length} of ${all.length} records`;
    grid.innerHTML = f.map((r) => `<article class="op-card">
      <div class="rec-card-top"><span class="rec-range">${esc(rangeLabel(r.startYear, r.endYear ?? r.startYear))}</span><span class="kind-chip rec-${esc(r.recordType || 'operation')}">${esc(r.recordType || 'operation')}</span></div>
      <h4 class="rec-title">${esc(r.name)}</h4>
      <div class="rec-meta">${esc(r.theatre || r.region)} · ${esc((r.services || []).join(', '))}</div>
      <p class="rec-context">${esc(r.context)}</p>
      ${r.objectives?.length ? `<div class="op-objectives"><strong>Publicly documented objectives</strong><ul>${r.objectives.map((o: string) => `<li>${esc(o)}</li>`).join('')}</ul></div>` : ''}
      ${r.outcome ? `<div class="outcome-line"><strong>Outcome:</strong> ${esc(typeof r.outcome === 'string' ? r.outcome : r.outcome.summary || '')}</div>` : ''}
      ${r.strategicConsequences?.length ? `<div class="dossier-block"><h5>Strategic consequences</h5>${bullets(r.strategicConsequences)}</div>` : ''}
      ${r.controversies?.length ? `<div class="uncertainty-note"><strong>Controversies &amp; disputed information:</strong> ${esc(Array.isArray(r.controversies) ? r.controversies.join(' ') : String(r.controversies))}</div>` : ''}
      ${sourceList(resolveSources(r.sources))}
    </article>`).join('') || '<p class="studio-note">No records match.</p>';
  }
  search.addEventListener('input', draw);
  type.addEventListener('change', draw);
  svc.addEventListener('change', draw);
  era.addEventListener('change', draw);
  draw();
}

function completenessHtml(all: any[]): string {
  // Transparent completeness tracker: for each major service, show documented
  // count and flag gaps.
  const SERVICES = ['Indian Army', 'Indian Navy', 'Indian Air Force', 'Indian Coast Guard', 'BSF', 'CRPF', 'CISF', 'ITBP', 'SSB', 'Assam Rifles', 'NSG', 'MARCOS', 'Garud', 'Paramilitary', 'UN'];
  const rows = SERVICES.map((s) => {
    const count = all.filter((r) => (r.services || []).some((x: string) => x.toLowerCase().includes(s.toLowerCase())) || (r.tags || []).includes(s.toLowerCase())).length;
    return { s, count };
  });
  const ERAS = [
    ['Ancient & medieval (pre-1600)', (r: any) => r.startYear < 1600],
    ['Early modern (1600–1857)', (r: any) => r.startYear >= 1600 && r.startYear < 1857],
    ['Colonial & world wars (1857–1947)', (r: any) => r.startYear >= 1857 && r.startYear < 1947],
    ['Post-independence (1947–1990)', (r: any) => r.startYear >= 1947 && r.startYear < 1990],
    ['Contemporary (1990–present)', (r: any) => r.startYear >= 1990],
  ];
  const eraRows = ERAS.map(([label, fn]) => ({ label: label as string, count: all.filter(fn as any).length }));
  return `<div class="dossier-block"><h5>Documented records by service / force</h5><table class="quality-table"><thead><tr><th>Service / force</th><th>Records</th><th>Coverage status</th></tr></thead><tbody>${rows.map((r) => `<tr><td>${esc(r.s)}</td><td>${r.count}</td><td>${r.count === 0 ? '⚠ Gap — research required' : r.count < 3 ? 'Partial — more research needed' : 'Documented (still expanding)'}</td></tr>`).join('')}</tbody></table></div>
  <div class="dossier-block"><h5>Documented records by period</h5><table class="quality-table"><thead><tr><th>Period</th><th>Records</th></tr></thead><tbody>${eraRows.map((r) => `<tr><td>${esc(r.label)}</td><td>${r.count}</td></tr>`).join('')}</tbody></table></div>
  <div class="uncertainty-note">Coverage is <strong>not claimed to be complete</strong>. The archive is a curated, growing subset of publicly documented operations; gaps remain, especially for state police, regional units and classified contemporary operations.</div>`;
}

/* ── Diplomatic History of India ── */
export function renderDiplomacy(container: HTMLElement) {
  const recs = diplomacy.records as any[];
  const types = Array.from(new Set(recs.map((r) => r.recordType))).sort();
  container.innerHTML = `
    <p class="studio-note">India's historical external relations across periods. Each record separates background, participating parties, documented terms, outcome, consequences and historians' interpretations.</p>
    <div class="studio-toolbar">
      <input class="studio-search" id="dpSearch" type="search" placeholder="Search diplomacy: China, Russia, NAM, Indian Ocean…" aria-label="Search diplomacy" />
      <select class="studio-select" id="dpType" aria-label="Record type"><option value="">All record types</option>${types.map((t) => `<option value="${t}">${esc(t)}</option>`).join('')}</select>
      <span class="studio-count" id="dpCount"></span>
    </div>
    <div class="alt-list" id="dpList"></div>`;
  const list = container.querySelector('#dpList') as HTMLElement;
  const search = container.querySelector('#dpSearch') as HTMLInputElement;
  const type = container.querySelector('#dpType') as HTMLSelectElement;
  const count = container.querySelector('#dpCount') as HTMLElement;
  function draw() {
    const q = search.value.trim().toLowerCase(), t = type.value;
    const f = recs.filter((r) => (!t || r.recordType === t) && (!q || (r.name + ' ' + (r.context || '') + ' ' + (r.parties || []).join(' ') + ' ' + (r.terms || []).join(' ') + ' ' + (r.tags || []).join(' ')).toLowerCase().includes(q)));
    count.textContent = `${f.length} of ${recs.length} diplomatic records`;
    list.innerHTML = f.map((r) => `<article class="alt-card">
      <div class="alt-top"><span class="alt-tag">${esc(r.period || 'Diplomacy')} · ${esc(r.recordType || '')}</span><span class="alt-year">${esc(rangeLabel(r.startYear, r.endYear ?? r.startYear))}</span></div>
      <h4 class="rec-title">${esc(r.name)}</h4>
      <p class="dossier-lede">${esc(r.context)}</p>
      <div class="alt-grid">
        <div><div class="intel-label">Historical background</div><p>${esc(r.background || '—')}</p></div>
        <div><div class="intel-label">Participating parties</div><p>${esc((r.parties || []).join(', ') || '—')}</p></div>
      </div>
      ${r.terms?.length ? `<div class="dossier-block"><h5>Documented terms</h5>${bullets(r.terms)}</div>` : ''}
      ${r.outcome ? `<div class="dossier-block"><h5>Outcome</h5><p>${esc(r.outcome)}</p></div>` : ''}
      ${r.consequences?.length ? `<div class="dossier-block"><h5>Subsequent consequences</h5>${bullets(r.consequences)}</div>` : ''}
      ${r.interpretation ? `<div class="uncertainty-note"><strong>Historians' interpretations:</strong> ${esc(r.interpretation)}</div>` : ''}
      ${sourceList(resolveSources(r.sources))}
    </article>`).join('') || '<p class="studio-note">No diplomatic records match.</p>';
  }
  search.addEventListener('input', draw);
  type.addEventListener('change', draw);
  draw();
}

/* ── Economic & Social History divisions ── */
export function renderEconomicSocial(container: HTMLElement) {
  container.innerHTML = `
    <p class="studio-note">Two research divisions: economic history and social history. Records list developments, evidence and scholarly debates; no invented statistics are shown.</p>
    <div class="es-tabs" role="tablist">
      <button class="learn-tab is-active" data-es="econ" role="tab">Economic History</button>
      <button class="learn-tab" data-es="social" role="tab">Social History</button>
    </div>
    <div id="esBody"></div>`;
  const body = container.querySelector('#esBody') as HTMLElement;
  let mode = 'econ';
  function draw() {
    const recs = (mode === 'econ' ? economicHistory.records : socialHistory.records) as any[];
    body.innerHTML = `<div class="card-grid">${recs.map((r) => `<article class="rec-card es-card">
      <div class="rec-card-top"><span class="rec-range">${esc(rangeLabel(r.startYear, r.endYear))}</span><span class="kind-chip">${esc(r.period || mode)}</span></div>
      <h4 class="rec-title">${esc(r.name)}</h4>
      <p class="rec-context">${esc(r.context)}</p>
      ${r.developments?.length ? `<details class="interp" open><summary>Developments</summary><ul>${r.developments.map((d: string) => `<li>${esc(d)}</li>`).join('')}</ul></details>` : ''}
      ${r.evidence?.length ? `<details class="interp"><summary>Evidence</summary><ul>${r.evidence.map((d: string) => `<li>${esc(d)}</li>`).join('')}</ul></details>` : ''}
      ${r.debates?.length ? `<div class="uncertainty-note"><strong>Debates:</strong> ${esc(r.debates.join(' '))}</div>` : ''}
      ${sourceList(resolveSources(r.sources))}
    </article>`).join('')}</div>`;
  }
  container.querySelectorAll('.es-tabs .learn-tab').forEach((b) => b.addEventListener('click', () => {
    container.querySelectorAll('.es-tabs .learn-tab').forEach((x) => x.classList.remove('is-active'));
    b.classList.add('is-active');
    mode = String((b as HTMLElement).dataset.es);
    draw();
  }));
  draw();
}
