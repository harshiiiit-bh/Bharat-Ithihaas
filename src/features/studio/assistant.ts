// Historical Research Assistant panel — answers questions using only verified
// curated records and linked references, distinguishing established evidence,
// scholarly interpretation, uncertainty and hypotheticals.
import { answerQuestion, type AssistantAnswer } from '../../services/research-assistant';
import { esc, yearLabel, sourceList } from './shared';

const CERT_STYLE: Record<string, { label: string; cls: string }> = {
  established: { label: 'Established evidence', cls: 'cert-established' },
  interpretation: { label: 'Scholarly interpretation', cls: 'cert-interpretation' },
  uncertain: { label: 'Uncertain / disputed', cls: 'cert-uncertain' },
  hypothetical: { label: 'Hypothetical', cls: 'cert-hypothetical' },
  'not-found': { label: 'Not found in archive', cls: 'cert-notfound' },
};

const EXAMPLES = [
  'What kingdoms existed alongside the Mauryas?',
  'Which battles occurred during the reign of Akbar?',
  'How did the Chola maritime network evolve?',
  'Which diplomatic developments preceded the Kargil War?',
  'What happened in Bengal in the 18th century?',
  'How did administration change over time?',
  'Who was Shivaji?',
  'What if the British had lost at Plassey?',
];

export function renderAssistant(container: HTMLElement) {
  container.innerHTML = `
    <p class="studio-note">Ask a question about Indian history. The Assistant answers only from curated, sourced archive records. It never invents an answer or a source; every answer is labelled by certainty.</p>
    <div class="as-form">
      <input class="studio-search as-input" id="asQ" type="search" placeholder="Ask about rulers, battles, diplomacy, regions, administration…" aria-label="Ask a historical question" autocomplete="off" />
      <button class="mini-btn primary" id="asAsk">Ask</button>
    </div>
    <div class="as-examples">${EXAMPLES.map((e) => `<button class="as-example" data-q="${esc(e)}">${esc(e)}</button>`).join('')}</div>
    <div id="asOut" aria-live="polite"></div>`;
  const input = container.querySelector('#asQ') as HTMLInputElement;
  const out = container.querySelector('#asOut') as HTMLElement;
  const ask = () => {
    const q = input.value.trim();
    if (!q) { out.innerHTML = ''; return; }
    const a: AssistantAnswer = answerQuestion(q);
    const cert = CERT_STYLE[a.certainty] || CERT_STYLE['not-found'];
    out.innerHTML = `<article class="as-answer">
      <div class="as-top"><span class="as-cert ${cert.cls}">${esc(cert.label)}</span><span class="as-intent">intent: ${esc(a.matchedIntent)}</span></div>
      <p class="as-lede">${esc(a.lede)}</p>
      ${a.blocks.map((b) => `<div class="as-block"><h5>${esc(b.label)}</h5><ul>${b.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}
      ${a.records.length ? `<div class="as-records"><h5>Records consulted (${a.records.length})</h5>${a.records.slice(0, 12).map((r) => `<a class="as-rec" href="#studio-${esc(r.dataset.replace('operations-extra', 'operations'))}" data-tab-link="${esc(r.dataset === 'operations-extra' ? 'operations' : r.dataset)}"><span class="as-rec-name">${esc(r.name)}</span><span class="as-rec-meta">${esc(yearLabel(r.startYear))} · ${esc(r.dataset)}</span></a>`).join('')}</div>` : ''}
      ${a.note ? `<div class="uncertainty-note">${esc(a.note)}</div>` : ''}
      <div class="as-disclaimer">The Assistant reports only what curated archive records say. Absence of an answer means the archive lacks a sourced record — not that the historical fact does not exist.</div>
    </article>`;
    out.querySelectorAll('.as-rec').forEach((el) => el.addEventListener('click', (e) => {
      e.preventDefault();
      const tab = String((el as HTMLElement).dataset.tabLink);
      const btn = document.querySelector(`.studio-tab[data-tab="${tab}"]`) as HTMLElement | null;
      if (btn) { btn.click(); document.getElementById('studio-sec')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }));
  };
  (container.querySelector('#asAsk') as HTMLElement).addEventListener('click', ask);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') ask(); });
  container.querySelectorAll('.as-example').forEach((b) => b.addEventListener('click', () => { input.value = String((b as HTMLElement).dataset.q); ask(); }));
}
