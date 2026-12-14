// Timeline Studio — filter the entire curated archive by era, region and type,
// then read a crafted chronological narrative. Complements the legacy slider.
import {
  dynasties, battles, operations, rulers, monuments, documents, modern,
} from '../../services/registry';
import { esc, yearLabel } from './shared';

interface TLItem {
  id: string; name: string; year: number; endYear?: number; kind: string; region: string; blurb: string;
}

export function renderTimelineStudio(container: HTMLElement) {
  const items: TLItem[] = [];
  for (const d of dynasties.records as any[]) items.push({ id: d.id, name: d.name, year: d.startYear, endYear: d.endYear, kind: 'Dynasty', region: d.region, blurb: d.context });
  for (const b of battles.records as any[]) items.push({ id: b.id, name: b.name, year: b.startYear, kind: 'Conflict', region: b.region, blurb: b.context });
  for (const o of operations.records as any[]) items.push({ id: o.id, name: o.name, year: o.startYear, endYear: o.endYear, kind: 'Operation', region: o.region, blurb: o.context });
  for (const m of monuments.records as any[]) items.push({ id: m.id, name: m.name, year: m.startYear, endYear: m.endYear, kind: 'Monument', region: m.region, blurb: m.context });
  for (const doc of documents.records as any[]) items.push({ id: doc.id, name: doc.name, year: doc.startYear, kind: 'Document', region: doc.region, blurb: doc.context });
  for (const md of modern.records as any[]) items.push({ id: md.id, name: md.name, year: md.startYear, endYear: md.endYear, kind: 'Milestone', region: md.region, blurb: md.context });
  items.sort((a, b) => a.year - b.year);

  const ERAS = [
    { id: 'all', label: 'All eras', from: -4000, to: 2100 },
    { id: 'ancient', label: 'Ancient (to 600 CE)', from: -4000, to: 600 },
    { id: 'medieval', label: 'Early medieval (600–1206)', from: 600, to: 1206 },
    { id: 'sultanate', label: 'Sultanate & Vijayanagara (1206–1526)', from: 1206, to: 1526 },
    { id: 'mughal', label: 'Mughal & Maratha (1526–1818)', from: 1526, to: 1818 },
    { id: 'colonial', label: 'Colonial (1818–1947)', from: 1818, to: 1947 },
    { id: 'independent', label: 'Independent India (1947–)', from: 1947, to: 2100 },
  ];
  const KINDS = ['Dynasty', 'Conflict', 'Operation', 'Monument', 'Document', 'Milestone'];

  container.innerHTML = `
    <div class="studio-toolbar">
      <select class="studio-select" id="tlEra" aria-label="Filter by era">${ERAS.map((e) => `<option value="${e.id}">${esc(e.label)}</option>`).join('')}</select>
      <select class="studio-select" id="tlKind" aria-label="Filter by type"><option value="">All types</option>${KINDS.map((k) => `<option value="${k}">${k}</option>`).join('')}</select>
      <input class="studio-search" id="tlSearch" type="search" placeholder="Search milestones…" aria-label="Search timeline" />
      <span class="studio-count" id="tlCount"></span>
    </div>
    <div class="tl-studio" id="tlList"></div>`;
  const era = container.querySelector('#tlEra') as HTMLSelectElement;
  const kind = container.querySelector('#tlKind') as HTMLSelectElement;
  const search = container.querySelector('#tlSearch') as HTMLInputElement;
  const count = container.querySelector('#tlCount') as HTMLElement;
  const list = container.querySelector('#tlList') as HTMLElement;

  function draw() {
    const e = ERAS.find((x) => x.id === era.value) || ERAS[0];
    const k = kind.value;
    const q = search.value.trim().toLowerCase();
    const filtered = items.filter((it) => {
      const overlap = it.year <= e.to && (it.endYear ?? it.year) >= e.from;
      if (!overlap) return false;
      if (k && it.kind !== k) return false;
      if (q && !(it.name + ' ' + it.blurb).toLowerCase().includes(q)) return false;
      return true;
    });
    count.textContent = `${filtered.length} of ${items.length} milestones`;
    const shown = filtered.slice(0, 200);
    list.innerHTML = shown
      .map(
        (it) => `<div class="tl-item tl-${it.kind.toLowerCase()}">
          <div class="tl-year">${esc(yearLabel(it.year))}</div>
          <div class="tl-dot"></div>
          <div class="tl-body">
            <div class="tl-kind">${esc(it.kind)} · ${esc(it.region)}</div>
            <h4>${esc(it.name)}</h4>
            <p>${esc(it.blurb)}</p>
          </div>
        </div>`
      )
      .join('') || '<p class="studio-note">No milestones match these filters.</p>';
  }
  era.addEventListener('change', draw);
  kind.addEventListener('change', draw);
  search.addEventListener('input', draw);
  draw();
}
