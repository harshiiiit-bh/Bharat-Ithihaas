// Data-quality dashboard: runs the same validation rules as the build-time
// script against the in-memory datasets, shows real counts (never inflated),
// and lists any issues transparently.
import {
  dynasties, battles, operations, rulers, monuments, documents, modern, civilizations, treaties,
  resolveSources,
} from '../../services/registry';
import { esc } from './shared';

interface QualityIssue { dataset: string; id: string; level: 'error' | 'warn'; message: string }

export function computeQuality() {
  const sets: Array<{ key: string; title: string; records: any[] }> = [
    { key: 'dynasties', title: 'Dynasties', records: dynasties.records },
    { key: 'battles', title: 'Battles & conflicts', records: battles.records },
    { key: 'operations', title: 'Military operations', records: operations.records },
    { key: 'rulers', title: 'Ruler profiles', records: rulers.records },
    { key: 'monuments', title: 'Monuments & sites', records: monuments.records },
    { key: 'documents', title: 'Documents', records: documents.records },
    { key: 'modern', title: 'Modern milestones', records: modern.records },
    { key: 'civilizations', title: 'Civilisation comparisons', records: civilizations.records },
    { key: 'treaties', title: 'Treaties & agreements', records: treaties.records },
  ];
  const issues: QualityIssue[] = [];
  const seen = new Set<string>();
  const rows = sets.map((s) => {
    let sourced = 0, uncertain = 0, withDates = 0, withCoords = 0, coordsExpected = 0;
    for (const r of s.records) {
      if (seen.has(r.id)) issues.push({ dataset: s.key, id: r.id, level: 'error', message: 'duplicate id' });
      seen.add(r.id);
      const src = resolveSources(r.sources);
      if (src.length) sourced++;
      else issues.push({ dataset: s.key, id: r.id, level: 'error', message: 'no sources' });
      if (r.status === 'disputed' || r.status === 'scholarly-debate' || r.approximate) uncertain++;
      if (typeof r.startYear === 'number') withDates++;
      else issues.push({ dataset: s.key, id: r.id, level: 'error', message: 'missing startYear' });
      if (typeof r.endYear === 'number' && typeof r.startYear === 'number' && r.endYear < r.startYear) {
        issues.push({ dataset: s.key, id: r.id, level: 'error', message: 'endYear before startYear' });
      }
      if (r.location) {
        coordsExpected++;
        if (typeof r.location.lat === 'number' && typeof r.location.lng === 'number') withCoords++;
        else issues.push({ dataset: s.key, id: r.id, level: 'error', message: 'invalid coordinates' });
      }
      if (!r.lastReviewed) issues.push({ dataset: s.key, id: r.id, level: 'warn', message: 'missing lastReviewed' });
    }
    return { key: s.key, title: s.title, total: s.records.length, sourced, uncertain, withDates, withCoords, coordsExpected };
  });
  const total = rows.reduce((a, r) => a + r.total, 0);
  const sourcedTotal = rows.reduce((a, r) => a + r.sourced, 0);
  const uncertainTotal = rows.reduce((a, r) => a + r.uncertain, 0);
  return { rows, issues, total, sourcedTotal, uncertainTotal };
}

export function renderQuality(container: HTMLElement) {
  const q = computeQuality();
  const errors = q.issues.filter((i) => i.level === 'error');
  const warns = q.issues.filter((i) => i.level === 'warn');
  container.innerHTML = `
    <p class="studio-note">Live validation of the in-memory historical archive: duplicate IDs, bad dates, missing sources, invalid coordinates, missing review dates. Counts reflect only real curated records — nothing is inflated.</p>
    <div class="quality-summary">
      <div class="q-card"><span class="num">${q.total}</span>curated records</div>
      <div class="q-card"><span class="num">${q.sourcedTotal}</span>with cited sources</div>
      <div class="q-card"><span class="num">${q.uncertainTotal}</span>uncertainty-labelled</div>
      <div class="q-card ${errors.length ? 'q-bad' : 'q-good'}"><span class="num">${errors.length}</span>errors</div>
      <div class="q-card"><span class="num">${warns.length}</span>warnings</div>
    </div>
    <table class="quality-table">
      <thead><tr><th>Dataset</th><th>Records</th><th>Sourced</th><th>Uncertainty-labelled</th><th>Coordinates</th></tr></thead>
      <tbody>${q.rows
        .map(
          (r) => `<tr><td>${esc(r.title)}</td><td>${r.total}</td><td>${r.sourced}</td><td>${r.uncertain}</td><td>${
            r.coordsExpected ? `${r.withCoords}/${r.coordsExpected}` : '—'
          }</td></tr>`
        )
        .join('')}</tbody>
    </table>
    ${
      q.issues.length
        ? `<h4 class="learn-sub">Issues (${q.issues.length})</h4><ul class="quality-issues">${q.issues
            .slice(0, 50)
            .map((i) => `<li class="${i.level}"><code>${esc(i.dataset)}/${esc(i.id)}</code> — ${esc(i.message)}</li>`)
            .join('')}</ul>`
        : `<div class="q-ok">✓ All in-memory checks passed — no duplicate IDs, invalid dates, missing sources or bad coordinates.</div>`
    }`;
}
