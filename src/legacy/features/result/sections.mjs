// Legacy module: features/result/sections
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
function mkSec(iconSvg,h4,html){return`<div class="res-section"><div class="res-section-head"><div class="sec-icon">${iconSvg}</div><h4>${h4}</h4></div>${html}</div><div class="fact-divider"></div>`;}

const ICO_OV=`<svg viewBox="0 0 22 22" fill="none"><circle cx="11" cy="11" r="9" stroke="var(--gold-b)" stroke-width="1.8"/><line x1="11" y1="7" x2="11" y2="11" stroke="var(--gold-b)" stroke-width="1.8" stroke-linecap="round"/><circle cx="11" cy="14" r="1" fill="var(--gold-b)"/></svg>`;

const ICO_EV=`<svg viewBox="0 0 22 22" fill="none"><path d="M4 11h14M11 4l7 7-7 7" stroke="var(--ember-b)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const ICO_FG=`<svg viewBox="0 0 22 22" fill="none"><circle cx="11" cy="8" r="4" stroke="var(--gold-b)" stroke-width="1.8"/><path d="M3 19c0-4 3.6-7 8-7s8 3 8 7" stroke="var(--gold-b)" stroke-width="1.8" stroke-linecap="round"/></svg>`;

const ICO_LG=`<svg viewBox="0 0 22 22" fill="none"><path d="M11 2l2.4 7h7.2l-5.8 4.2 2.2 6.8L11 16l-6 4 2.2-6.8L1.4 9H8.6z" stroke="var(--gold-b)" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

const ICO_RL=`<svg viewBox="0 0 22 22" fill="none"><circle cx="11" cy="11" r="3" stroke="var(--teal-b)" stroke-width="1.8"/><circle cx="4" cy="5" r="2" stroke="var(--teal-b)" stroke-width="1.5"/><circle cx="18" cy="5" r="2" stroke="var(--teal-b)" stroke-width="1.5"/><circle cx="4" cy="17" r="2" stroke="var(--teal-b)" stroke-width="1.5"/><circle cx="18" cy="17" r="2" stroke="var(--teal-b)" stroke-width="1.5"/><line x1="6" y1="6.5" x2="8.5" y2="9" stroke="var(--teal-b)" stroke-width="1.3"/><line x1="15.5" y1="6.5" x2="13.5" y2="9" stroke="var(--teal-b)" stroke-width="1.3"/><line x1="6" y1="15.5" x2="8.5" y2="13" stroke="var(--teal-b)" stroke-width="1.3"/><line x1="15.5" y1="15.5" x2="13.5" y2="13" stroke="var(--teal-b)" stroke-width="1.3"/></svg>`;

const ICO_BG=`<svg viewBox="0 0 22 22" fill="none"><path d="M3 17l5-7 4 5 3-4 4 6" stroke="var(--gold-b)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const ICO_CONS=`<svg viewBox="0 0 22 22" fill="none"><path d="M11 3v9M11 12l4 4M11 12l-4 4" stroke="var(--ember-b)" stroke-width="1.8" stroke-linecap="round"/><circle cx="11" cy="17.5" r="1.4" fill="var(--ember-b)"/></svg>`;

const ICO_DATE=`<svg viewBox="0 0 22 22" fill="none"><rect x="3" y="5" width="16" height="14" rx="2" stroke="var(--teal-b)" stroke-width="1.6"/><line x1="3" y1="9" x2="19" y2="9" stroke="var(--teal-b)" stroke-width="1.6"/><line x1="7" y1="3" x2="7" y2="6.5" stroke="var(--teal-b)" stroke-width="1.6" stroke-linecap="round"/><line x1="15" y1="3" x2="15" y2="6.5" stroke="var(--teal-b)" stroke-width="1.6" stroke-linecap="round"/></svg>`;

export { ICO_BG, ICO_CONS, ICO_DATE, ICO_EV, ICO_FG, ICO_LG, ICO_OV, ICO_RL, mkSec };
