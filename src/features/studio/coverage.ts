// Research Coverage Control — per-category research status dashboard plus a
// structured research queue. Never claims complete historical coverage.
import {
  dynasties, battles, operations, operationsExtra, rulers, monuments, documents, treaties,
  civilisationsDeep, regions, militaryOrganizations, diplomacy, economicHistory, socialHistory,
  peopleNetwork, resolveSources,
} from '../../services/registry';

interface Cat {
  key: string; label: string; records: any[]; dataset: string; regionOf: (r: any) => string; dateOk: (r: any) => boolean; placeOk: (r: any) => boolean;
}

function mk(key: string, label: string, records: any[], regionOf: (r: any) => string = (r) => r.region || '', dateOk: (r: any) => boolean = (r) => typeof r.startYear === 'number' && (r.endYear === undefined || r.endYear === null || typeof r.endYear === 'number'), placeOk: (r: any) => boolean = (r) => !!(r.location || r.region)): Cat {
  return { key, label, records, dataset: key, regionOf, dateOk, placeOk };
}

export function renderCoverage(container: HTMLElement) {
  const regionNames = (regions.records as any[]).map((r) => r.region);
  const CATS: Cat[] = [
    mk('dynasties', 'Dynasties & kingdoms', dynasties.records as any[]),
    mk('rulers', 'Rulers & personalities', rulers.records as any[]),
    mk('battles', 'Battles & conflicts', battles.records as any[]),
    mk('operations', 'Operations (core + 2.0)', [...(operations.records as any[]), ...(operationsExtra.records as any[])]),
    mk('treaties', 'Treaties', treaties.records as any[]),
    mk('diplomacy', 'Diplomatic history', diplomacy.records as any[]),
    mk('monuments', 'Monuments', monuments.records as any[]),
    mk('documents', 'Primary-source documents', documents.records as any[]),
    mk('civilisationsDeep', 'Civilisation deep profiles', civilisationsDeep.records as any[], (r) => r.region || 'all', () => true, () => true),
    mk('militaryOrganizations', 'Military institutions', militaryOrganizations.records as any[], (r) => r.region || ''),
    mk('economicHistory', 'Economic-history studies', economicHistory.records as any[]),
    mk('socialHistory', 'Social-history studies', socialHistory.records as any[]),
    mk('peopleNetwork', 'Personality-network people', (peopleNetwork as any).records),
  ];

  function stats(c: Cat) {
    const recs = c.records;
    const n = recs.length;
    const verified = recs.filter((r) => r.status === 'verified' || r.status === 'established').length;
    const published = recs.filter((r) => resolveSources(r.sources).length > 0).length;
    const awaiting = n - published;
    const conflicting = recs.filter((r) => r.status === 'disputed' || r.status === 'scholarly-debate' || (r.debates?.length) || (r.disputes?.length)).length;
    const incompleteGeo = recs.filter((r) => !c.placeOk(r)).length;
    const needsReview = recs.filter((r) => r.status === 'needs-review' || r.status === 'draft' || r.status === 'review' || !r.lastReviewed).length;
    return { n, verified, published, awaiting, conflicting, incompleteGeo, needsReview };
  }

  // Research queue: explicit gaps by region for dynasties, battles, operations
  const regionGaps: Array<{ region: string; dynasties: number; battles: number; operations: number; missing: string[] }> = regionNames.map((reg) => {
    const dyn = (dynasties.records as any[]).filter((d) => d.region === reg).length;
    const bat = (battles.records as any[]).filter((b) => b.region === reg).length;
    const ops = [...(operations.records as any[]), ...(operationsExtra.records as any[])].filter((o) => o.region === reg).length;
    const missing: string[] = [];
    if (dyn < 3) missing.push(`dynasties (${dyn})`);
    if (bat < 3) missing.push(`battles (${bat})`);
    if (ops < 2) missing.push(`operations (${ops})`);
    return { region: reg, dynasties: dyn, battles: bat, operations: ops, missing };
  }).filter((x) => x.missing.length > 0);

  const totalRecs = CATS.reduce((a, c) => a + c.records.length, 0);
  const totalPublished = CATS.reduce((a, c) => a + stats(c).published, 0);

  container.innerHTML = `
    <p class="studio-note">Research coverage control across every dataset. These figures measure the <strong>curated archive</strong>, not the totality of Indian history — significant gaps remain and are listed explicitly below.</p>
    <div class="q-stats">
      <div class="q-card"><span class="num">${totalRecs}</span>records tracked</div>
      <div class="q-card"><span class="num">${totalPublished}</span>with cited sources</div>
      <div class="q-card"><span class="num">${CATS.length}</span>datasets</div>
      <div class="q-card warn"><span class="num">${regionGaps.length}</span>regional research gaps</div>
    </div>
    <div class="rev-sec" style="overflow-x:auto">
      <table class="quality-table coverage-table">
        <thead><tr><th>Category</th><th>Discovered</th><th>Verified</th><th>Published (sourced)</th><th>Awaiting sources</th><th>Conflicting dates / debates</th><th>Incomplete geography</th><th>Needs review</th></tr></thead>
        <tbody>${CATS.map((c) => {
          const s = stats(c);
          return `<tr><td><strong>${c.label}</strong></td><td>${s.n}</td><td>${s.verified}</td><td>${s.published}</td><td class="${s.awaiting ? 'warn-cell' : ''}">${s.awaiting}</td><td class="${s.conflicting ? 'warn-cell' : ''}">${s.conflicting}</td><td class="${s.incompleteGeo ? 'warn-cell' : ''}">${s.incompleteGeo}</td><td class="${s.needsReview ? 'warn-cell' : ''}">${s.needsReview}</td></tr>`;
        }).join('')}</tbody>
      </table>
    </div>
    <h4 class="learn-sub">Structured research queue — regional gaps</h4>
    <p class="studio-note small">Regions where the archive currently holds fewer than the reference threshold of records in a category. These are research targets, not historical judgements.</p>
    <div class="rev-sec" style="overflow-x:auto">
      <table class="quality-table">
        <thead><tr><th>Regional track</th><th>Dynasties</th><th>Battles</th><th>Operations</th><th>Research priority gaps</th></tr></thead>
        <tbody>${regionGaps.map((g) => `<tr><td>${g.region}</td><td>${g.dynasties}</td><td>${g.battles}</td><td>${g.operations}</td><td class="warn-cell">${g.missing.join('; ')}</td></tr>`).join('') || '<tr><td colspan="5">No regional gaps below threshold in these three categories.</td></tr>'}</tbody>
      </table>
    </div>
    <div class="uncertainty-note" style="margin-top:1rem"><strong>Not a completeness claim:</strong> this dashboard shows research status for the curated archive. Counts, categories and thresholds are internal editorial references, not a statement that the history of any region is exhausted or complete.</div>`;
}
