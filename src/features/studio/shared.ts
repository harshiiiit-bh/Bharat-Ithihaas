export function esc(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function yearLabel(y: number | undefined | null): string {
  if (typeof y !== 'number' || Number.isNaN(y)) return '—';
  return y < 0 ? `${Math.abs(y)} BCE` : `${y} CE`;
}

export function rangeLabel(a?: number, b?: number): string {
  if (typeof a !== 'number') return '—';
  if (typeof b !== 'number' || b === a) return yearLabel(a);
  return `${yearLabel(a)} – ${yearLabel(b)}`;
}

export const STATUS_LABEL: Record<string, string> = {
  verified: 'Verified in curated sources',
  documented: 'Documented',
  'scholarly-debate': 'Scholarly debate',
  traditional: 'Traditional account',
  approximate: 'Approximate',
  disputed: 'Disputed',
};

export function statusBadge(status?: string): string {
  if (!status) return '';
  const label = STATUS_LABEL[status] || status;
  return `<span class="st-badge st-${esc(status)}">${esc(label)}</span>`;
}

export interface SourceLike { citation: string; url?: string }

export function sourceList(sources: SourceLike[]): string {
  if (!sources.length) return '';
  const items = sources
    .map((s) =>
      s.url
        ? `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.citation)}</a>`
        : `<span>${esc(s.citation)}</span>`
    )
    .join(' · ');
  return `<div class="src-line"><span class="src-label">Sources</span>${items}</div>`;
}

export function setActive(container: HTMLElement, selector: string, activeBtn: HTMLElement) {
  container.querySelectorAll(selector).forEach((el) => el.classList.remove('is-active'));
  activeBtn.classList.add('is-active');
}

export function listOf(items: string[]): string {
  return `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
}
