// Legacy module: features/home/era-grid
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { applyEraTheme, extractYear } from '../../data/era-themes.mjs';
import { ERAS } from '../../data/eras.mjs';
import { queryInput, selectMode } from '../search/gateway.mjs';
import { runQuery } from '../search/run-query.mjs';

const eraGrid=document.getElementById('eraGrid');

ERAS.forEach(era=>{
  const el=document.createElement('div');el.className='era-card';
  el.innerHTML=`<div class="era-range">${era.range}</div><h3 class="era-title-c">${era.title}</h3><p class="era-blurb">${era.blurb}</p><div class="era-tags">${era.tags.map(t=>`<span>${t}</span>`).join('')}</div>`;
  el.addEventListener('click',()=>{
    selectMode('era');queryInput.value=era.title;
    applyEraTheme(extractYear(era.range)); // instant time-travel feel before results even load
    document.getElementById('gateway-sec').scrollIntoView({behavior:'smooth',block:'start'});
    setTimeout(()=>runQuery(era.title,era.wiki),350);
  });
  eraGrid.appendChild(el);
});

export { eraGrid };
