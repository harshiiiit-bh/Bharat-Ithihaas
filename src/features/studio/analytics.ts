// Data & Statistical Analytics Studio — interactive charts derived from real
// curated records. Every visualisation states its source, unit, period,
// estimated-vs-established status, methodology and limitations.
import {
  dynasties, battles, operations, operationsExtra, monuments, documents, treaties,
  civilisationsDeep, regions, militaryOrganizations, diplomacy, economicHistory,
  socialHistory, peopleNetwork, resolveSources,
} from '../../services/registry';
import { PERIODS } from '../../data/periods';
import { esc, yearLabel } from './shared';

interface ChartDef {
  id: string;
  title: string;
  unit: string;
  period: string;
  source: string;
  status: 'established' | 'estimated' | 'mixed';
  methodology: string;
  limitations: string;
  kind: 'bar' | 'donut' | 'timeline';
  data: Array<{ label: string; value: number; note?: string }>;
}

function recordsByCount(labels: string[], keyFn: (r: any) => string, recs: any[]): Array<{ label: string; value: number }> {
  return labels.map((l) => ({ label: l, value: recs.filter((r) => keyFn(r) === l).length })).filter((d) => d.value > 0);
}

function buildCharts(): ChartDef[] {
  const dyn = dynasties.records as any[];
  const bat = battles.records as any[];
  const ops = [...(operations.records as any[]), ...(operationsExtra.records as any[])];
  const mon = monuments.records as any[];
  const doc = documents.records as any[];
  const dip = diplomacy.records as any[];

  const ERAS: Array<[string, (y: number) => boolean]> = [
    ['Ancient (to 600 CE)', (y) => y <= 600],
    ['Early medieval (600–1206)', (y) => y > 600 && y <= 1206],
    ['Sultanate & Vijayanagara (1206–1526)', (y) => y > 1206 && y <= 1526],
    ['Early modern (1526–1818)', (y) => y > 1526 && y <= 1818],
    ['Colonial (1818–1947)', (y) => y > 1818 && y <= 1947],
    ['Independent India (1947–)', (y) => y > 1947],
  ];
  const eraCounts = ERAS.map(([label, fn]) => ({ label, value: bat.filter((b) => fn(b.startYear)).length }));

  const dynLengths = dyn
    .filter((d) => typeof d.endYear === 'number' && d.endYear > d.startYear && d.endYear - d.startYear > 20)
    .map((d) => ({ label: d.name, value: d.endYear - d.startYear, note: `${yearLabel(d.startYear)}–${yearLabel(d.endYear)}` }))
    .sort((a, b) => b.value - a.value).slice(0, 12);

  const regionCounts = (regions.records as any[]).map((r) => ({ label: r.name, value: dyn.filter((d) => d.region === r.region && d.startYear >= r.startYear && d.startYear <= r.endYear).length + bat.filter((b) => b.region === r.region && b.startYear >= r.startYear && b.startYear <= r.endYear).length + mon.filter((m) => m.region === r.region && m.startYear >= r.startYear && m.startYear <= r.endYear).length + doc.filter((x) => (x.region || '') === r.region).length })).sort((a, b) => b.value - a.value);

  const opTypeCounts = recordsByCount(Array.from(new Set(ops.map((o) => o.recordType || 'operation'))), (r) => r.recordType || 'operation', ops);
  const docTypeCounts = recordsByCount(Array.from(new Set(doc.map((d) => d.docType || 'document'))), (r) => r.docType || 'document', doc).sort((a, b) => b.value - a.value);
  const orgTypeCounts = recordsByCount(Array.from(new Set((militaryOrganizations.records as any[]).map((o) => o.orgType))), (r) => r.orgType, militaryOrganizations.records as any[]);
  const dipTypeCounts = recordsByCount(Array.from(new Set(dip.map((d) => d.recordType))), (r) => r.recordType, dip);

  const eraDoc = ERAS.map(([label, fn]) => ({ label, value: doc.filter((d) => fn(d.startYear)).length }));
  const eraMon = ERAS.map(([label, fn]) => ({ label, value: mon.filter((m) => fn(m.startYear)).length }));
  const eraOps = ERAS.map(([label, fn]) => ({ label, value: ops.filter((o) => fn(o.startYear)).length })).filter((x) => x.value > 0);

  return [
    {
      id: 'battles-by-era', title: 'Recorded conflicts by era', kind: 'bar', unit: 'conflicts (count of curated records)', period: 'Ancient to present',
      source: 'Battles & conflicts dataset, battles.json', status: 'mixed', methodology: 'Counted by start year of each curated conflict record against era buckets.', limitations: 'Research coverage is uneven across eras; ancient conflicts are under-represented relative to colonial and modern ones. Counts reflect archival coverage, not historical frequency.',
      data: eraCounts,
    },
    {
      id: 'dynasty-duration', title: 'Longest dynasties & states (recorded duration)', kind: 'bar', unit: 'years (endYear − startYear of curated record)', period: 'All periods',
      source: 'Dynasties dataset, dynasties.json', status: 'mixed', methodology: 'Duration computed from curated conventional start/end years for dynasties with dated spans > 20 years.', limitations: 'Many ancient dates are conventional/approximate and may be disputed; several dynasties have open end dates and are excluded. Dynasty duration ≠ continuous rule.',
      data: dynLengths,
    },
    {
      id: 'region-research', title: 'Research records by region', kind: 'bar', unit: 'curated record count', period: 'All periods',
      source: 'Across all datasets, general corpus', status: 'established', methodology: 'Total count of curated records (dynasties, battles, monuments, documents) associated with each regional track.', limitations: 'Regional complexity varies greatly; this reflects research coverage of the archive, not historical importance.',
      data: regionCounts,
    },
    {
      id: 'operations-by-type', title: 'Military & humanitarian operations by type', kind: 'donut', unit: 'operation records (count)', period: '1947–present (publicly documented)',
      source: 'Operations datasets, operations.json + operations-extra.json', status: 'established', methodology: 'Grouped by recordType field of curated records.', limitations: 'Public coverage only; many operations remain classified or undocumented. Counts are a research subset.',
      data: opTypeCounts,
    },
    {
      id: 'documents-by-type', title: 'Primary-source documents by type', kind: 'donut', unit: 'documents (count)', period: 'Ancient to present',
      source: 'Documents dataset, documents.json', status: 'established', methodology: 'Grouped by docType field of curated document records.', limitations: 'Document types reflect the curated archive; some types are well represented (e.g. treaties) and others sparse.',
      data: docTypeCounts,
    },
    {
      id: 'military-org-types', title: 'Military institutions by organisational type', kind: 'donut', unit: 'institutions (count)', period: 'Ancient to present',
      source: 'Military organisations dataset, military-organizations.json', status: 'established', methodology: 'Grouped by orgType field.', limitations: 'Covers institutional histories, not unit-level details. Some organisations have multiple organisational phases.',
      data: orgTypeCounts,
    },
    {
      id: 'diplomacy-by-type', title: 'Diplomatic records by type', kind: 'donut', unit: 'diplomatic records (count)', period: 'Ancient to present',
      source: 'Diplomacy dataset, diplomacy.json', status: 'established', methodology: 'Grouped by recordType.', limitations: 'Many historical diplomatic exchanges are informal or undocumented and are not represented.',
      data: dipTypeCounts,
    },
    {
      id: 'monuments-by-era', title: 'Monuments by era', kind: 'bar', unit: 'monuments (count)', period: 'All periods',
      source: 'Monuments dataset, monuments.json', status: 'established', methodology: 'Counted by documented start year against era buckets.', limitations: 'Survival bias: earlier monuments have lower survival rates.',
      data: eraMon.filter((x) => x.value > 0),
    },
    {
      id: 'documents-by-era', title: 'Primary sources by era', kind: 'bar', unit: 'documents (count)', period: 'All periods',
      source: 'Documents dataset, documents.json', status: 'established', methodology: 'Counted by start year against era buckets.', limitations: 'Written records are far more numerous in the late medieval and modern periods; ancient documentary survival is limited.',
      data: eraDoc.filter((x) => x.value > 0),
    },
    {
      id: 'ops-by-era', title: 'Operations by era', kind: 'bar', unit: 'operations (count)', period: 'Ancient to present',
      source: 'Operations datasets', status: 'established', methodology: 'Counted by start year against era buckets.', limitations: 'Contemporary military coverage is limited to publicly documented deployments.',
      data: eraOps,
    },
    {
      id: 'people-network-types', title: 'Relationships in the personality network', kind: 'donut', unit: 'relations (count)', period: 'All periods',
      source: 'People network dataset, people-network.json', status: 'established', methodology: 'Grouped by relation type in the curated kinship/alliance dataset.', limitations: 'The network is a curated subset of notable relations, not a complete genealogical database.',
      data: recordsByCount(Array.from(new Set((peopleNetwork as any).relations.map((r: any) => r.type))), (r: any) => r.type, (peopleNetwork as any).relations),
    },
  ];
}

function drawBar(data: Array<{ label: string; value: number; note?: string }>): string {
  const max = Math.max(...data.map((d) => d.value), 1);
  return `<div class="chart-bars">${data.map((d) => `<div class="chart-bar-row"><div class="chart-bar-label" title="${esc(d.label)}">${esc(d.label)}</div><div class="chart-bar-track"><div class="chart-bar-fill" style="width:${(d.value / max) * 100}%"></div></div><div class="chart-bar-val">${d.value}${d.note ? `<span title="${esc(d.note)}"></span>` : ''}</div></div>`).join('')}</div>`;
}

function drawDonut(data: Array<{ label: string; value: number }>): string {
  const total = data.reduce((a, d) => a + d.value, 0) || 1;
  const colors = ['#DFA840', '#E05C42', '#2EC4B6', '#9B7BE0', '#5AD0A0', '#5AA9E6', '#C982E0', '#E0A040', '#D9C27A', '#8BC34A'];
  let offset = 0;
  const r = 60, C = 2 * Math.PI * r;
  const segs = data.map((d, i) => {
    const frac = d.value / total;
    const dash = frac * C;
    const seg = `<circle r="${r}" cx="90" cy="90" fill="none" stroke="${colors[i % colors.length]}" stroke-width="22" stroke-dasharray="${dash.toFixed(2)} ${(C - dash).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 90 90)" />`;
    offset += dash;
    return seg;
  }).join('');
  return `<div class="chart-donut"><svg viewBox="0 0 180 180" width="180" height="180" role="img" aria-label="Donut chart">${segs}<text x="90" y="95" text-anchor="middle" class="chart-donut-total" font-size="22">${total}</text></svg>
    <div class="chart-donut-legend">${data.map((d, i) => `<div class="chart-donut-item"><span class="chart-donut-dot" style="background:${colors[i % colors.length]}"></span><span>${esc(d.label)}</span><span class="chart-donut-val">${d.value} (${Math.round((d.value / total) * 100)}%)</span></div>`).join('')}</div></div>`;
}

export function renderAnalytics(container: HTMLElement) {
  const charts = buildCharts();
  container.innerHTML = `
    <p class="studio-note">Interactive analytics derived only from curated archive records. Each chart states its source, unit, period, methodology and limitations — and never presents coverage counts as historical totals.</p>
    <div class="studio-toolbar">
      <select class="studio-select" id="anChartSel" aria-label="Select a chart">${charts.map((c) => `<option value="${esc(c.id)}">${esc(c.title)}</option>`).join('')}</select>
    </div>
    <div id="anChart"></div>`;
  const sel = container.querySelector('#anChartSel') as HTMLSelectElement;
  const out = container.querySelector('#anChart') as HTMLElement;
  function draw() {
    const c = charts.find((x) => x.id === sel.value) || charts[0];
    out.innerHTML = `<article class="an-chart">
      <h4 class="an-title">${esc(c.title)}</h4>
      <div class="an-viz">${c.kind === 'bar' ? drawBar(c.data) : drawDonut(c.data)}</div>
      <dl class="an-meta">
        <dt>Unit</dt><dd>${esc(c.unit)}</dd>
        <dt>Period covered</dt><dd>${esc(c.period)}</dd>
        <dt>Source</dt><dd>${esc(c.source)}</dd>
        <dt>Status</dt><dd>${c.status === 'established' ? 'Established records' : c.status === 'estimated' ? 'Estimated' : 'Mixed — some records approximate'}</dd>
        <dt>Methodology</dt><dd>${esc(c.methodology)}</dd>
        <dt>Limitations</dt><dd>${esc(c.limitations)}</dd>
      </dl>
    </article>`;
  }
  sel.addEventListener('change', draw);
  draw();
}
