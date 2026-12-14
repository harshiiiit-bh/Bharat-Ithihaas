// Legacy module: features/search/run-query
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { applyEraTheme } from '../../data/era-themes.mjs';
import { escH } from '../gate/gate-shell.mjs';
import { goBtn, mode, queryInput, resultArea } from './gateway.mjs';
import { getLastGood } from '../../services/dossier-cache.mjs';
import { addToJourney, bumpDailyStreak, recordRabbitHoleStep, renderJourneyTrail, setLocationHash } from '../journey.mjs';
import { buildDateDossier, buildDossier } from '../../services/dossier-builder.mjs';
import { renderResult, renderShortNotes } from '../result/render.mjs';
import { openTopicHub } from '../topic-hub.mjs';

let _queryToken=0;

let _activeAbort=null;

async function runQuery(rawQ,preset){
  const q=(rawQ||'').trim();if(!q)return;
  const myToken=++_queryToken;
  // cancel any still-in-flight previous search outright, instead of just discarding its result
  if(_activeAbort) _activeAbort.abort();
  const ctrl=new AbortController();
  _activeAbort=ctrl;
  goBtn.disabled=true;
  resultArea.innerHTML=`<div class="loading-row"><span class="ck spin" style="width:1.4rem;height:1.4rem;color:var(--gold-b)"><svg viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="44" stroke="currentColor" stroke-width="9"/></svg></span>&nbsp;Consulting the archives for "<em>${escH(q)}</em>"…</div>`;
  try{
    const r=mode==='date'?await buildDateDossier(q):await buildDossier(q,preset,ctrl.signal);
    if(myToken!==_queryToken)return; // a newer search has already started — discard this stale result
    if(mode==='notes'){ renderShortNotes(r); }
    else{ renderResult(r); if(mode!=='date') openTopicHub(r); }
    if(r.yearNum!=null) applyEraTheme(r.yearNum);
    addToJourney(r.title);
    renderJourneyTrail();
    recordRabbitHoleStep(r.title,preset?'related':'search');
    if(mode!=='date') setLocationHash(r.title);
    bumpDailyStreak();
    resultArea.scrollIntoView({behavior:'smooth',block:'start'});
  }catch(err){
    if(myToken!==_queryToken)return;
    if(err.name==='AbortError')return; // superseded by a newer search — nothing to show
    // Offline/failure fallback: if we have a previously successful result for this exact query, show it
    const fallback=mode!=='date'?getLastGood(q):null;
    if(fallback){
      renderResult(fallback);
      if(mode!=='date') openTopicHub(fallback);
      if(fallback.yearNum!=null) applyEraTheme(fallback.yearNum);
      const banner=document.createElement('div');
      banner.className='offline-fallback-banner';
      banner.innerHTML='⚠ Could not reach the archive just now — showing your last saved version of this entry.';
      resultArea.prepend(banner);
    }else{
      const suggHtml=(err.suggestions&&err.suggestions.length)
        ?`<div class="error-suggestions">${err.suggestions.map(s=>`<button class="error-sugg-btn" onclick="relClick('${escH(s).replace(/'/g,"\\'")}')">${escH(s)}</button>`).join('')}</div>`
        :'';
      resultArea.innerHTML=`<div class="error-box">⚠ ${escH(err.message||'Something went wrong.')}</div>${suggHtml}`;
    }
  }finally{
    if(myToken===_queryToken){goBtn.disabled=false;_activeAbort=null;}
  }
}

export function relClick(t){queryInput.value=t;runQuery(t,t);document.getElementById('searchPanel').scrollIntoView({behavior:'smooth',block:'nearest'});}

export { _activeAbort, _queryToken, relClick, runQuery };
