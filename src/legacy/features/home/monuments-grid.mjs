// Legacy module: features/home/monuments-grid
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from '../gate/gate-shell.mjs';
import { MONUMENTS } from '../../data/monuments.mjs';
import { queryInput, selectMode } from '../search/gateway.mjs';
import { getThumb } from '../../services/wikipedia-api.mjs';
import { runQuery } from '../search/run-query.mjs';

const monGrid=document.getElementById('monGrid');

if(monGrid){
  MONUMENTS.forEach(m=>{
    const el=document.createElement('div');el.className='mon-card';
    el.setAttribute('role','button');
    el.setAttribute('tabindex','0');
    el.setAttribute('aria-label','Explore '+m.title);
    el.innerHTML=`<div class="mon-card-img placeholder" data-wiki="${escH(m.wiki)}" aria-hidden="true">🏛</div>
      <div class="mon-card-body">
        <div class="mon-card-cat">${m.cat}</div>
        <h3 class="mon-card-title">${escH(m.title)}</h3>
        <p class="mon-card-blurb">${escH(m.blurb)}</p>
      </div>`;
    const activate=()=>{
      selectMode('topic');queryInput.value=m.title;
      document.getElementById('gateway-sec').scrollIntoView({behavior:'smooth',block:'start'});
      setTimeout(()=>runQuery(m.title,m.wiki),350);
    };
    el.addEventListener('click',activate);
    el.addEventListener('keydown',(e)=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); activate(); } });
    monGrid.appendChild(el);
  });

  // "Search More" tile — lets the user look up any other monument/temple/fort not in the curated list,
  // routed through the exact same buildDossier/runQuery pipeline as every other search on the site.
  const moreEl=document.createElement('div');
  moreEl.className='mon-card-more';
  moreEl.id='monSearchMoreCard';
  moreEl.innerHTML=`
    <div class="mm-cta">
      <div class="mm-icon"><svg viewBox="0 0 52 52" fill="none"><circle cx="22" cy="22" r="14" stroke="currentColor" stroke-width="2.4"/><line x1="32" y1="32" x2="45" y2="45" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><line x1="17" y1="22" x2="27" y2="22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><line x1="22" y1="17" x2="22" y2="27" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></div>
      <h3>Search More</h3>
      <p>Looking for a different temple, fort, palace, or monument? Search the full archive.</p>
    </div>
    <div class="mon-search-box" id="monSearchBox">
      <input type="text" id="monSearchInput" placeholder="e.g. Jagannath Temple, Agra Fort, Lal Qila…">
      <button type="button" id="monSearchGo">Reveal</button>
      <span class="mon-search-hint">Searches the same archive as the rest of the site</span>
    </div>`;
  monGrid.appendChild(moreEl);

  const mmCta=moreEl.querySelector('.mm-cta');
  const monSearchBox=moreEl.querySelector('#monSearchBox');
  const monSearchInput=moreEl.querySelector('#monSearchInput');
  const monSearchGo=moreEl.querySelector('#monSearchGo');
  function revealMonSearch(){
    mmCta.style.display='none';
    monSearchBox.classList.add('active');
    monSearchInput.focus();
  }
  function runMonSearch(){
    const val=(monSearchInput.value||'').trim();
    if(!val)return;
    selectMode('topic');queryInput.value=val;
    document.getElementById('gateway-sec').scrollIntoView({behavior:'smooth',block:'start'});
    setTimeout(()=>runQuery(val),350);
  }
  moreEl.addEventListener('click',(e)=>{
    if(!monSearchBox.classList.contains('active')) revealMonSearch();
  });
  monSearchInput.addEventListener('click',e=>e.stopPropagation());
  monSearchInput.addEventListener('keydown',e=>{if(e.key==='Enter'){e.stopPropagation();runMonSearch();}});
  monSearchGo.addEventListener('click',(e)=>{e.stopPropagation();runMonSearch();});
  // Genuinely lazy: only fetch a thumbnail once its card scrolls near the viewport, instead of
  // firing every fetch for all 16 monuments the instant the page loads.
  requestAnimationFrame(()=>{
    if(typeof getThumb!=='function') return;
    const loadThumb=async(imgHolder)=>{
      const wiki=imgHolder.dataset.wiki;
      if(!wiki||imgHolder._loaded)return;
      imgHolder._loaded=true;
      try{
        const src=await getThumb(wiki);
        if(src){
          const img=document.createElement('img');
          img.className='mon-card-img';img.loading='lazy';img.alt=wiki;img.src=src;
          imgHolder.replaceWith(img);
        }
      }catch(e){/* keep placeholder on failure */}
    };
    if(typeof IntersectionObserver==='function'){
      const thumbObs=new IntersectionObserver((entries)=>{
        entries.forEach(entry=>{
          if(entry.isIntersecting){ loadThumb(entry.target); thumbObs.unobserve(entry.target); }
        });
      },{rootMargin:'200px 0px'});
      monGrid.querySelectorAll('.mon-card-img[data-wiki]').forEach(el=>thumbObs.observe(el));
    }else{
      // fallback for environments without IntersectionObserver
      monGrid.querySelectorAll('.mon-card-img[data-wiki]').forEach(loadThumb);
    }
  });
}

export { monGrid };
