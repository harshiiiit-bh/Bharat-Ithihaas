// Archive views for the Bharat Systems studio: dynasties, rulers, conflicts,
// operations, monuments, documents, comparative civilisations, relations.
import {
  dynasties, rulers, battles, operations, monuments, documents, civilizations, treaties,
  resolveSources, getRecordById, getAllRecords,
} from '../../services/registry';
import { esc, yearLabel, rangeLabel, statusBadge, sourceList } from './shared';

/* ────────────── Dynasty Explorer ────────────── */
export function renderDynasties(container: HTMLElement) {
  const recs = [...dynasties.records].sort((a: any, b: any) => a.startYear - b.startYear);
  const regions = Array.from(new Set(recs.map((r: any) => r.region))).sort();

  function showList() {
    container.innerHTML = `
      <div class="studio-toolbar">
        <input class="studio-search" id="dynSearch" type="search" placeholder="Search dynasties, capitals, regions…" aria-label="Search dynasties" />
        <select class="studio-select" id="dynRegion" aria-label="Filter by region">
          <option value="">All regions</option>
          ${regions.map((r) => `<option value="${esc(r)}">${esc(r)}</option>`).join('')}
        </select>
        <span class="studio-count" id="dynCount"></span>
      </div>
      <div class="card-grid" id="dynGrid"></div>`;
    const grid = container.querySelector('#dynGrid') as HTMLElement;
    const search = container.querySelector('#dynSearch') as HTMLInputElement;
    const region = container.querySelector('#dynRegion') as HTMLSelectElement;
    const count = container.querySelector('#dynCount') as HTMLElement;
    function draw() {
      const q = search.value.trim().toLowerCase();
      const rg = region.value;
      const filtered = recs.filter((r: any) => {
        if (rg && r.region !== rg) return false;
        if (!q) return true;
        return (r.name + ' ' + (r.altNames || []).join(' ') + ' ' + (r.capital || []).join(' ') + ' ' + (r.context || '')).toLowerCase().includes(q);
      });
      count.textContent = `${filtered.length} of ${recs.length} dynasties`;
      grid.innerHTML = filtered
        .map(
          (r: any) => `<article class="rec-card" tabindex="0" data-id="${esc(r.id)}">
            <div class="rec-card-top"><span class="rec-range">${esc(rangeLabel(r.startYear, r.endYear))}</span>${statusBadge(r.status)}</div>
            <h4 class="rec-title">${esc(r.name)}</h4>
            <div class="rec-meta">${esc((r.capital || []).join(' · ') || r.region)}</div>
            <p class="rec-context">${esc(r.context)}</p>
            <div class="rec-foot"><span class="rec-region">${esc(r.region)}</span><span class="rec-more">Open dossier →</span></div>
          </article>`
        )
        .join('');
      grid.querySelectorAll('.rec-card').forEach((card) => {
        const open = () => showDossier(String((card as HTMLElement).dataset.id));
        card.addEventListener('click', open);
        card.addEventListener('keydown', (e) => {
          if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') { e.preventDefault(); open(); }
        });
      });
    }
    search.addEventListener('input', draw);
    region.addEventListener('change', draw);
    draw();
  }

  function showDossier(id: string) {
    const r: any = recs.find((x: any) => x.id === id);
    if (!r) return;
    container.innerHTML = `
      <button class="studio-back" id="dynBack">← Back to dynasties</button>
      <article class="dossier">
        <div class="dossier-head">
          <div class="rec-range">${esc(rangeLabel(r.startYear, r.endYear))}${r.approximate ? ' · approximate' : ''}</div>
          <h3 class="dossier-title">${esc(r.name)}</h3>
          ${r.altNames?.length ? `<div class="dossier-alts">Also known as: ${esc(r.altNames.join(', '))}</div>` : ''}
          <div class="dossier-badges">${statusBadge(r.status)}<span class="st-badge st-region">${esc(r.region)}</span></div>
        </div>
        <p class="dossier-lede">${esc(r.context)}</p>
        ${r.background ? field('Background', r.background) : ''}
        ${r.capital?.length ? field('Capital(s)', r.capital.join(', ')) : ''}
        ${r.administration ? field('Administration', r.administration) : ''}
        ${r.expansion ? field('Expansion & extent', r.expansion) : ''}
        ${Array.isArray(r.developments) && r.developments.length ? listField('Developments', r.developments) : ''}
        ${r.decline ? field('Decline', r.decline) : ''}
        ${Array.isArray(r.consequences) && r.consequences.length ? listField('Consequences', r.consequences) : ''}
        ${Array.isArray(r.contemporaries) && r.contemporaries.length ? field('Contemporary powers', r.contemporaries.join(', ')) : ''}
        ${Array.isArray(r.rulers) && r.rulers.length ? `<div class="dossier-block"><h5>Notable rulers</h5><ul class="rulers-list">${r.rulers.map((x: any) => `<li><strong>${esc(x.name)}</strong> <span>${esc(x.reign || '')}</span></li>`).join('')}</ul></div>` : ''}
        ${r.territoryNote ? `<div class="uncertainty-note">${esc(r.territoryNote)}</div>` : ''}
        ${sourceList(resolveSources(r.sources))}
        <div class="dossier-reviewed">Last reviewed: ${esc(r.lastReviewed)}</div>
      </article>`;
    (container.querySelector('#dynBack') as HTMLElement).addEventListener('click', showList);
    container.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  showList();
}

function field(label: string, value: string) {
  return `<div class="dossier-block"><h5>${esc(label)}</h5><p>${esc(value)}</p></div>`;
}
function listField(label: string, items: string[]) {
  return `<div class="dossier-block"><h5>${esc(label)}</h5><ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
}

/* ────────────── Ruler Intelligence Profiles ────────────── */
export function renderRulers(container: HTMLElement) {
  const recs = [...rulers.records].sort((a: any, b: any) => a.startYear - b.startYear);
  container.innerHTML = `
    <p class="studio-note">Structured intelligence profiles: military, administration, diplomacy, culture, achievements and scholarly debates — each with sourced records.</p>
    <div class="ruler-list" id="rulerList"></div>`;
  const list = container.querySelector('#rulerList') as HTMLElement;
  let openId: string | null = null;
  function draw() {
    list.innerHTML = recs
      .map((r: any) => {
        const isOpen = openId === r.id;
        return `<article class="ruler-card ${isOpen ? 'is-open' : ''}">
          <button class="ruler-head" aria-expanded="${isOpen}" data-id="${esc(r.id)}">
            <span class="ruler-name">${esc(r.name)}</span>
            <span class="ruler-dyn">${esc(r.dynasty || '')}</span>
            <span class="ruler-reign">${esc(r.reign || rangeLabel(r.reignStart ?? r.startYear, r.reignEnd ?? r.endYear))}</span>
            <span class="ruler-chev">${isOpen ? '−' : '+'}</span>
          </button>
          ${
            isOpen
              ? `<div class="ruler-body">
                  <p class="dossier-lede">${esc(r.context)}</p>
                  <div class="intel-grid">
                    ${r.military ? intel('Military', r.military) : ''}
                    ${r.administration ? intel('Administration', r.administration) : ''}
                    ${r.diplomacy ? intel('Diplomacy', r.diplomacy) : ''}
                    ${r.culture ? intel('Culture & patronage', r.culture) : ''}
                  </div>
                  ${Array.isArray(r.achievements) && r.achievements.length ? listField('Key achievements', r.achievements) : ''}
                  ${Array.isArray(r.debates) && r.debates.length ? `<div class="uncertainty-note"><strong>Scholarly debates:</strong> ${esc(r.debates.join(' '))}</div>` : ''}
                  ${sourceList(resolveSources(r.sources))}
                </div>`
              : ''
          }
        </article>`;
      })
      .join('');
    list.querySelectorAll('.ruler-head').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = String((btn as HTMLElement).dataset.id);
        openId = openId === id ? null : id;
        draw();
      });
    });
  }
  function intel(label: string, value: string) {
    return `<div class="intel-cell"><div class="intel-label">${esc(label)}</div><p>${esc(value)}</p></div>`;
  }
  draw();
}

/* ────────────── Conflict Comparison Studio ────────────── */
export function renderConflicts(container: HTMLElement) {
  const recs = [...battles.records].sort((a: any, b: any) => a.startYear - b.startYear);
  const kinds = ['battle', 'war', 'campaign', 'siege', 'rebellion'];
  container.innerHTML = `
    <div class="studio-toolbar">
      <input class="studio-search" id="cfSearch" type="search" placeholder="Search conflicts, armies, commanders…" aria-label="Search conflicts" />
      <select class="studio-select" id="cfKind" aria-label="Filter by type">
        <option value="">All types</option>
        ${kinds.map((k) => `<option value="${esc(k)}">${esc(k)}</option>`).join('')}
      </select>
      <span class="studio-count" id="cfCount"></span>
    </div>
    <div class="compare-pick" id="comparePick" hidden></div>
    <div class="conflict-grid" id="cfGrid"></div>
    <div class="compare-tray" id="compareTray" hidden></div>`;
  const grid = container.querySelector('#cfGrid') as HTMLElement;
  const search = container.querySelector('#cfSearch') as HTMLInputElement;
  const kindSel = container.querySelector('#cfKind') as HTMLSelectElement;
  const count = container.querySelector('#cfCount') as HTMLElement;
  const tray = container.querySelector('#compareTray') as HTMLElement;
  const picked: string[] = [];

  function draw() {
    const q = search.value.trim().toLowerCase();
    const k = kindSel.value;
    const filtered = recs.filter((r: any) => {
      if (k && r.kind !== k) return false;
      if (!q) return true;
      return (r.name + ' ' + (r.context || '') + ' ' + (r.commanders || []).join(' ') + ' ' + (r.tags || []).join(' ')).toLowerCase().includes(q);
    });
    count.textContent = `${filtered.length} of ${recs.length} conflicts`;
    grid.innerHTML = filtered
      .map(
        (r: any) => `<article class="conflict-card" data-id="${esc(r.id)}">
          <div class="rec-card-top">
            <span class="rec-range">${esc(yearLabel(r.startYear))}</span>
            <span class="kind-chip kind-${esc(r.kind)}">${esc(r.kind)}</span>
          </div>
          <h4 class="rec-title">${esc(r.name)}</h4>
          <div class="rec-meta">${esc(r.location?.name || r.region)}</div>
          <p class="rec-context">${esc(r.context)}</p>
          ${r.belligerents?.length ? `<div class="belligerents">${r.belligerents.map((x: any) => `<span>${esc(x.side || x.name || x)}</span>`).join('<em>vs</em>')}</div>` : ''}
          ${r.outcome?.summary ? `<div class="outcome-line"><strong>Outcome:</strong> ${esc(r.outcome.summary)}</div>` : ''}
          ${r.outcome?.result ? `<div class="outcome-result">${esc(resultLabel(r.outcome.result))}</div>` : ''}
          <div class="conflict-actions">
            <button class="mini-btn compare-btn" data-id="${esc(r.id)}" aria-pressed="${picked.includes(r.id)}">${picked.includes(r.id) ? '✓ Selected' : 'Compare'}</button>
            ${Array.isArray(r.interpretations) && r.interpretations.length ? `<span class="debate-chip">Scholarly debate</span>` : ''}
          </div>
          ${Array.isArray(r.interpretations) && r.interpretations.length ? `<details class="interp"><summary>Interpretations</summary><ul>${r.interpretations.map((x: string) => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}
          ${sourceList(resolveSources(r.sources))}
        </article>`
      )
      .join('');
    grid.querySelectorAll('.compare-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = String((btn as HTMLElement).dataset.id);
        const idx = picked.indexOf(id);
        if (idx >= 0) picked.splice(idx, 1);
        else if (picked.length < 3) picked.push(id);
        drawCompareTray();
        draw();
      });
    });
  }

  function drawCompareTray() {
    if (!picked.length) { tray.hidden = true; tray.innerHTML = ''; return; }
    tray.hidden = false;
    const recsPicked = picked.map((id) => recs.find((r: any) => r.id === id)).filter(Boolean) as any[];
    const rows: Array<[string, (r: any) => string]> = [
      ['Date', (r) => yearLabel(r.startYear)],
      ['Type', (r) => r.kind],
      ['Location', (r) => r.location?.name || r.region],
      ['Belligerents', (r) => (r.belligerents || []).map((x: any) => x.side || x.name || x).join(' vs ')],
      ['Commanders', (r) => (r.commanders || []).join(', ')],
      ['Outcome', (r) => r.outcome?.summary || '—'],
      ['Result', (r) => resultLabel(r.outcome?.result)],
      ['Significance', (r) => r.significance || '—'],
    ];
    tray.innerHTML = `
      <div class="tray-head"><h4>Comparison (${recsPicked.length})</h4><button class="mini-btn" id="clearCompare">Clear</button></div>
      <div class="compare-scroll"><table class="compare-table">
        <thead><tr><th></th>${recsPicked.map((r) => `<th>${esc(r.name)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(([label, fn]) => `<tr><th>${esc(label)}</th>${recsPicked.map((r) => `<td>${esc(fn(r))}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>
      <p class="studio-note small">Tactical outcome is not equated with strategic victory; read the result and significance together.</p>`;
    (tray.querySelector('#clearCompare') as HTMLElement).addEventListener('click', () => { picked.length = 0; drawCompareTray(); draw(); });
  }

  function resultLabel(res?: string) {
    const map: Record<string, string> = {
      victory: 'Victory', defeat: 'Defeat', inconclusive: 'Inconclusive', pyrrhic: 'Pyrrhic / contested',
      tactical: 'Tactical outcome', strategic: 'Strategic outcome', negotiated: 'Negotiated settlement', ongoing: 'Ongoing',
    };
    return res ? map[res] || res : '—';
  }

  search.addEventListener('input', draw);
  kindSel.addEventListener('change', draw);
  draw();
}

/* ────────────── Military Operations Archive ────────────── */
export function renderOperations(container: HTMLElement) {
  const recs = [...operations.records].sort((a: any, b: any) => b.startYear - a.startYear);
  const types = Array.from(new Set(recs.map((r: any) => r.recordType))).sort();
  container.innerHTML = `
    <p class="studio-note">Documented operations, deployments, campaigns, battles, mobilisations and humanitarian missions across the armed forces and central armed police forces. Contemporary operations include only safely published information.</p>
    <div class="studio-toolbar">
      <input class="studio-search" id="opSearch" type="search" placeholder="Search operations, services, theatre…" aria-label="Search operations" />
      <select class="studio-select" id="opType" aria-label="Filter by record type">
        <option value="">All record types</option>
        ${types.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}
      </select>
      <span class="studio-count" id="opCount"></span>
    </div>
    <div class="ops-grid" id="opGrid"></div>`;
  const grid = container.querySelector('#opGrid') as HTMLElement;
  const search = container.querySelector('#opSearch') as HTMLInputElement;
  const typeSel = container.querySelector('#opType') as HTMLSelectElement;
  const count = container.querySelector('#opCount') as HTMLElement;

  function draw() {
    const q = search.value.trim().toLowerCase();
    const t = typeSel.value;
    const filtered = recs.filter((r: any) => {
      if (t && r.recordType !== t) return false;
      if (!q) return true;
      return (r.name + ' ' + (r.officialName || '') + ' ' + (r.context || '') + ' ' + (r.services || []).join(' ') + ' ' + (r.theatre || '') + ' ' + (r.tags || []).join(' ')).toLowerCase().includes(q);
    });
    count.textContent = `${filtered.length} of ${recs.length} records`;
    grid.innerHTML = filtered
      .map(
        (r: any) => `<article class="op-card">
          <div class="rec-card-top">
            <span class="rec-range">${esc(rangeLabel(r.startYear, r.endYear))}</span>
            <span class="kind-chip rec-${esc(r.recordType)}">${esc(r.recordType)}</span>
          </div>
          <h4 class="rec-title">${esc(r.name)}</h4>
          <div class="rec-meta">${esc(r.theatre || r.region)} · ${esc((r.services || []).join(', '))}</div>
          <p class="rec-context">${esc(r.context)}</p>
          ${r.objectives?.length ? `<div class="op-objectives"><strong>Objectives</strong><ul>${r.objectives.map((o: string) => `<li>${esc(o)}</li>`).join('')}</ul></div>` : ''}
          ${r.outcome ? `<div class="outcome-line"><strong>Outcome:</strong> ${esc(r.outcome)}</div>` : ''}
          ${r.strategicConsequences?.length ? `<div class="dossier-block"><h5>Strategic consequences</h5><ul>${r.strategicConsequences.map((x: string) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
          ${r.controversies?.length ? `<div class="uncertainty-note"><strong>Controversies & debates:</strong> ${esc(r.controversies.join(' '))}</div>` : ''}
          ${sourceList(resolveSources(r.sources))}
        </article>`
      )
      .join('');
  }
  search.addEventListener('input', draw);
  typeSel.addEventListener('change', draw);
  draw();
}

/* ────────────── Monument & Archaeology Explorer ────────────── */
export function renderMonuments(container: HTMLElement) {
  const recs = [...monuments.records].sort((a: any, b: any) => a.startYear - b.startYear);
  const types = Array.from(new Set(recs.map((r: any) => r.type))).sort();
  container.innerHTML = `
    <div class="studio-toolbar">
      <input class="studio-search" id="mnSearch" type="search" placeholder="Search monuments, builders, cities…" aria-label="Search monuments" />
      <select class="studio-select" id="mnType" aria-label="Filter by type">
        <option value="">All types</option>
        ${types.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}
      </select>
      <label class="studio-toggle"><input type="checkbox" id="mnUnesco"> UNESCO only</label>
      <span class="studio-count" id="mnCount"></span>
    </div>
    <div class="card-grid" id="mnGrid"></div>`;
  const grid = container.querySelector('#mnGrid') as HTMLElement;
  const search = container.querySelector('#mnSearch') as HTMLInputElement;
  const typeSel = container.querySelector('#mnType') as HTMLSelectElement;
  const unescoCb = container.querySelector('#mnUnesco') as HTMLInputElement;
  const count = container.querySelector('#mnCount') as HTMLElement;

  function draw() {
    const q = search.value.trim().toLowerCase();
    const t = typeSel.value;
    const un = unescoCb.checked;
    const filtered = recs.filter((r: any) => {
      if (t && r.type !== t) return false;
      if (un && !r.unesco) return false;
      if (!q) return true;
      return (r.name + ' ' + (r.location?.name || '') + ' ' + (r.builtBy || '') + ' ' + (r.context || '') + ' ' + (r.period || '')).toLowerCase().includes(q);
    });
    count.textContent = `${filtered.length} of ${recs.length} monuments`;
    grid.innerHTML = filtered
      .map(
        (r: any) => `<article class="rec-card mon-card">
          <div class="rec-card-top">
            <span class="rec-range">${esc(rangeLabel(r.startYear, r.endYear))}</span>
            ${r.unesco ? '<span class="st-badge st-unesco">UNESCO</span>' : ''}
          </div>
          <h4 class="rec-title">${esc(r.name)}</h4>
          <div class="rec-meta">${esc(r.location?.name || r.region)}${r.builtBy ? ' · ' + esc(r.builtBy) : ''}</div>
          <p class="rec-context">${esc(r.context)}</p>
          ${r.architecture ? `<details class="interp"><summary>Architecture</summary><p>${esc(r.architecture)}</p></details>` : ''}
          ${r.significance ? `<div class="outcome-line">${esc(r.significance)}</div>` : ''}
          ${sourceList(resolveSources(r.sources))}
        </article>`
      )
      .join('');
  }
  search.addEventListener('input', draw);
  typeSel.addEventListener('change', draw);
  unescoCb.addEventListener('change', draw);
  draw();
}

/* ────────────── Document Library ────────────── */
export function renderDocuments(container: HTMLElement) {
  const recs = [...documents.records].sort((a: any, b: any) => a.startYear - b.startYear);
  const docTypes = Array.from(new Set(recs.map((r: any) => r.docType))).sort();
  container.innerHTML = `
    <div class="studio-toolbar">
      <input class="studio-search" id="dcSearch" type="search" placeholder="Search documents, repositories, excerpts…" aria-label="Search documents" />
      <select class="studio-select" id="dcType" aria-label="Filter by document type">
        <option value="">All document types</option>
        ${docTypes.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}
      </select>
      <span class="studio-count" id="dcCount"></span>
    </div>
    <div class="doc-list" id="dcList"></div>`;
  const list = container.querySelector('#dcList') as HTMLElement;
  const search = container.querySelector('#dcSearch') as HTMLInputElement;
  const typeSel = container.querySelector('#dcType') as HTMLSelectElement;
  const count = container.querySelector('#dcCount') as HTMLElement;

  function draw() {
    const q = search.value.trim().toLowerCase();
    const t = typeSel.value;
    const filtered = recs.filter((r: any) => {
      if (t && r.docType !== t) return false;
      if (!q) return true;
      return (r.name + ' ' + (r.context || '') + ' ' + (r.repository || '') + ' ' + (r.excerpt || '')).toLowerCase().includes(q);
    });
    count.textContent = `${filtered.length} of ${recs.length} documents`;
    list.innerHTML = filtered
      .map(
        (r: any) => `<article class="doc-card">
          <div class="doc-side">
            <span class="doc-year">${esc(yearLabel(r.startYear))}</span>
            <span class="kind-chip doc-${esc(r.docType)}">${esc(r.docType)}</span>
          </div>
          <div class="doc-main">
            <h4 class="rec-title">${esc(r.name)}</h4>
            <p class="rec-context">${esc(r.context)}</p>
            ${r.excerpt ? `<blockquote class="doc-quote">${esc(r.excerpt)}</blockquote>` : ''}
            <div class="doc-meta"><strong>Repository:</strong> ${esc(r.repository || '—')}</div>
            ${r.accessUrl ? `<div class="doc-meta"><a href="${esc(r.accessUrl)}" target="_blank" rel="noopener noreferrer">Access the record ↗</a></div>` : ''}
            ${sourceList(resolveSources(r.sources))}
          </div>
        </article>`
      )
      .join('');
  }
  search.addEventListener('input', draw);
  typeSel.addEventListener('change', draw);
  draw();
}

/* ────────────── Comparative Civilisation Explorer ────────────── */
export function renderCivilizations(container: HTMLElement) {
  const recs = civilizations.records;
  container.innerHTML = `
    <p class="studio-note">Chronologically matched comparisons between Indian civilisations and their contemporaries elsewhere in the world — highlighting parallels and differences without flattening them.</p>
    <div class="civ-list" id="civList"></div>`;
  const list = container.querySelector('#civList') as HTMLElement;
  let selected: string | null = null;
  function draw() {
    list.innerHTML = recs
      .map((r: any) => {
        const isOpen = selected === r.id;
        return `<article class="civ-card ${isOpen ? 'is-open' : ''}">
          <button class="civ-head" aria-expanded="${isOpen}" data-id="${esc(r.id)}">
            <span class="civ-pair"><strong>${esc(r.india)}</strong> <em>⟷</em> <strong>${esc(r.other)}</strong></span>
            <span class="civ-range">${esc(rangeLabel(r.startYear, r.endYear))}</span>
            <span class="ruler-chev">${isOpen ? '−' : '+'}</span>
          </button>
          ${isOpen ? `<div class="civ-body"><p>${esc(r.comparison)}</p>${sourceList(resolveSources(r.sources))}</div>` : ''}
        </article>`;
      })
      .join('');
    list.querySelectorAll('.civ-head').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = String((btn as HTMLElement).dataset.id);
        selected = selected === id ? null : id;
        draw();
      });
    });
  }
  draw();
}

/* ────────────── Historical Relationship Network ────────────── */
export function renderRelations(container: HTMLElement) {
  const all = getAllRecords().filter((r) => r.dataset !== 'documents').slice(0, 90);
  const byId = new Map(all.map((r) => [r.id, r]));
  const edges: Array<{ a: string; b: string; label: string }> = [];
  const eras = (y: number) => (y < -200 ? 'ancient' : y < 600 ? 'classical' : y < 1200 ? 'early-medieval' : y < 1700 ? 'medieval' : y < 1947 ? 'colonial' : 'modern');
  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j];
      if (a.dataset === b.dataset) continue;
      const aEnd = (a as any).endYear ?? a.startYear + 100;
      const bStart = b.startYear, bEnd = (b as any).endYear ?? b.startYear + 100;
      const overlap = a.startYear <= bEnd && bStart <= aEnd;
      const sharedTag = (a.tags || []).some((t) => (b.tags || []).includes(t) && !['ancient', 'medieval'].includes(t));
      const person = (a.personalities || []).some((p) => (b.personalities || []).includes(p));
      if (overlap || sharedTag || person) {
        const label = person ? 'shared people' : overlap ? 'contemporary' : 'shared theme';
        edges.push({ a: a.id, b: b.id, label });
        if (edges.length > 220) break;
      }
    }
    if (edges.length > 220) break;
  }
  container.innerHTML = `
    <p class="studio-note">Connections between records across dynasties, conflicts, rulers and monuments — contemporaneity, shared people and shared themes. Drag nodes to explore; click a node to focus.</p>
    <div class="rel-legend"><span class="rel-key rel-contemporary"></span> contemporary <span class="rel-key rel-person"></span> shared people <span class="rel-key rel-theme"></span> shared theme</div>
    <div class="rel-wrap"><svg id="relSvg" class="rel-svg" viewBox="0 0 960 560" role="img" aria-label="Relationship network graph"></svg></div>
    <div class="rel-info" id="relInfo" aria-live="polite">Select a node to see its connections.</div>`;

  const svg = container.querySelector('#relSvg') as unknown as SVGSVGElement;
  const info = container.querySelector('#relInfo') as HTMLElement;
  const nodes = all.map((r, i) => {
    const angle = (i / all.length) * Math.PI * 2;
    const rad = 190 + (i % 5) * 18;
    return { id: r.id, rec: r, x: 480 + Math.cos(angle) * rad, y: 280 + Math.sin(angle) * rad, vx: 0, vy: 0 };
  });
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const colorFor = (dataset: string) =>
    ({ dynasties: '#DFA840', battles: '#E05C42', operations: '#2EC4B6', rulers: '#9B7BE0', monuments: '#5AA9E6', modern: '#8BC34A' } as Record<string, string>)[dataset] || '#aaa';

  const svgNS = 'http://www.w3.org/2000/svg';
  const edgeEls: SVGLineElement[] = [];
  for (const e of edges) {
    const line = document.createElementNS(svgNS, 'line');
    line.setAttribute('stroke', e.label === 'shared people' ? 'rgba(155,123,224,0.4)' : e.label === 'contemporary' ? 'rgba(223,168,64,0.28)' : 'rgba(90,169,230,0.25)');
    line.setAttribute('stroke-width', '1');
    svg.appendChild(line);
    edgeEls.push(line);
  }
  const nodeEls: SVGCircleElement[] = [];
  for (const n of nodes) {
    const c = document.createElementNS(svgNS, 'circle');
    c.setAttribute('r', n.rec.dataset === 'dynasties' ? '9' : '6');
    c.setAttribute('fill', colorFor(n.rec.dataset));
    c.setAttribute('stroke', '#0b0d12');
    c.setAttribute('stroke-width', '1.5');
    c.style.cursor = 'pointer';
    c.setAttribute('tabindex', '0');
    c.setAttribute('role', 'button');
    c.setAttribute('aria-label', n.rec.name);
    const t = document.createElementNS(svgNS, 'title');
    t.textContent = n.rec.name;
    c.appendChild(t);
    c.addEventListener('click', () => focusNode(n.id));
    c.addEventListener('keydown', (ev) => { if ((ev as KeyboardEvent).key === 'Enter') focusNode(n.id); });
    // drag
    let dragging = false;
    c.addEventListener('pointerdown', (ev) => {
      dragging = true;
      const move = (mv: PointerEvent) => {
        if (!dragging) return;
        const rect = svg.getBoundingClientRect();
        n.x = ((mv.clientX - rect.left) / rect.width) * 960;
        n.y = ((mv.clientY - rect.top) / rect.height) * 560;
        n.vx = 0; n.vy = 0;
        render();
      };
      const up = () => { dragging = false; window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      ev.preventDefault();
    });
    svg.appendChild(c);
    nodeEls.push(c);
  }

  function focusNode(id: string) {
    const n = nodeMap.get(id);
    if (!n) return;
    const conns = edges.filter((e) => e.a === id || e.b === id);
    const names = conns.slice(0, 12).map((e) => {
      const other = byId.get(e.a === id ? e.b : e.a);
      return other ? `${esc(other.name)} (${esc(e.label)})` : '';
    }).filter(Boolean);
    info.innerHTML = `<strong>${esc(n.rec.name)}</strong> · ${esc(n.rec.dataset)} · ${esc(yearLabel(n.rec.startYear))}<br>${names.length ? 'Connections: ' + names.join(', ') : 'No direct connections in this view.'}`;
    nodeEls.forEach((el, i) => {
      const isConn = conns.some((e) => e.a === nodes[i].id || e.b === nodes[i].id) || nodes[i].id === id;
      el.setAttribute('opacity', isConn ? '1' : '0.28');
      el.setAttribute('r', nodes[i].id === id ? '13' : nodes[i].rec.dataset === 'dynasties' ? '9' : '6');
    });
    edgeEls.forEach((el, i) => {
      const e = edges[i];
      el.setAttribute('opacity', e.a === id || e.b === id ? '1' : '0.15');
    });
  }

  let raf = 0;
  let ticks = 0;
  function simulate() {
    // simple force layout — runs a fixed number of iterations on first render
    const k = 0.02;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        let dx = b.x - a.x, dy = b.y - a.y;
        const d2 = dx * dx + dy * dy || 1;
        if (d2 < 9000) {
          const f = 140 / d2;
          a.vx -= dx * f; a.vy -= dy * f; b.vx += dx * f; b.vy += dy * f;
        }
      }
    }
    for (const e of edges) {
      const a = nodeMap.get(e.a), b = nodeMap.get(e.b);
      if (!a || !b) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      a.vx += dx * k * 0.15; a.vy += dy * k * 0.15;
      b.vx -= dx * k * 0.15; b.vy -= dy * k * 0.15;
    }
    for (const n of nodes) {
      n.vx += (480 - n.x) * 0.0008;
      n.vy += (280 - n.y) * 0.0008;
      n.vx *= 0.86; n.vy *= 0.86;
      n.x += n.vx; n.y += n.vy;
      n.x = Math.max(30, Math.min(930, n.x));
      n.y = Math.max(30, Math.min(530, n.y));
    }
  }
  function render() {
    edgeEls.forEach((el, i) => {
      const e = edges[i];
      const a = nodeMap.get(e.a), b = nodeMap.get(e.b);
      if (!a || !b) return;
      el.setAttribute('x1', String(a.x)); el.setAttribute('y1', String(a.y));
      el.setAttribute('x2', String(b.x)); el.setAttribute('y2', String(b.y));
    });
    nodeEls.forEach((el, i) => {
      el.setAttribute('cx', String(nodes[i].x)); el.setAttribute('cy', String(nodes[i].y));
    });
  }
  function step() {
    if (ticks++ > 140) { render(); return; }
    simulate();
    render();
    raf = requestAnimationFrame(step);
  }
  step();
  window.addEventListener('beforeunload', () => cancelAnimationFrame(raf));
}


/* ────────────── Treaties & political agreements ────────────── */
export function renderTreaties(container: HTMLElement) {
  const recs = [...treaties.records].sort((a: any, b: any) => a.startYear - b.startYear);
  container.innerHTML = `
    <p class="studio-note">Structured records of treaties and political agreements involving Indian polities and colonial powers — parties, signatories, terms and consequences.</p>
    <div class="studio-toolbar">
      <input class="studio-search" id="trSearch" type="search" placeholder="Search treaties, parties, terms…" aria-label="Search treaties" />
      <span class="studio-count" id="trCount"></span>
    </div>
    <div class="conflict-grid" id="trGrid"></div>`;
  const grid = container.querySelector('#trGrid') as HTMLElement;
  const search = container.querySelector('#trSearch') as HTMLInputElement;
  const count = container.querySelector('#trCount') as HTMLElement;
  function draw() {
    const q = search.value.trim().toLowerCase();
    const filtered = recs.filter((r: any) => {
      if (!q) return true;
      return (r.name + ' ' + (r.parties || []).join(' ') + ' ' + (r.terms || []).join(' ') + ' ' + (r.context || '')).toLowerCase().includes(q);
    });
    count.textContent = `${filtered.length} of ${recs.length} treaties`;
    grid.innerHTML = filtered
      .map(
        (r: any) => `<article class="conflict-card">
          <div class="rec-card-top"><span class="rec-range">${esc(yearLabel(r.startYear))}</span>${statusBadge(r.status)}</div>
          <h4 class="rec-title">${esc(r.name)}</h4>
          ${r.parties?.length ? `<div class="belligerents">${r.parties.map((x: string) => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
          <p class="rec-context">${esc(r.context)}</p>
          ${r.signatories?.length ? `<div class="outcome-line"><strong>Signatories:</strong> ${esc(r.signatories.join(', '))}</div>` : ''}
          ${r.terms?.length ? `<div class="dossier-block"><h5>Key terms</h5><ul>${r.terms.map((x: string) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
          ${r.consequences?.length ? `<div class="dossier-block"><h5>Consequences</h5><ul>${r.consequences.map((x: string) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
          ${sourceList(resolveSources(r.sources))}
        </article>`
      )
      .join('');
  }
  search.addEventListener('input', draw);
  draw();
}
