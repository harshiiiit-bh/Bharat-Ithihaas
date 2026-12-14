// Legacy module: features/gate/gate-behavior
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH, gate, site } from './gate-shell.mjs';
import { showWelcomePopup } from './welcome-popup.mjs';
import { queryInput, selectMode } from '../search/gateway.mjs';
import { safeStore } from '../../services/storage.mjs';
import { bumpDailyStreak, parseLocationHash, renderContinueBanner, renderFavoritesList, renderStreakBadge } from '../journey.mjs';
import { runQuery } from '../search/run-query.mjs';
import { loadOnThisDay } from '../on-this-day.mjs';

(function initGateDeviceHint(){
  const backdrop=document.getElementById('gateDeviceHintBackdrop');
  const hint=document.getElementById('gateDeviceHint');
  if(!backdrop||!hint)return;
  let dismissed=false;
  function dismiss(){
    if(dismissed)return;
    dismissed=true;
    hint.classList.add('closing');
    backdrop.classList.add('closing');
    setTimeout(()=>{ backdrop.style.display='none'; },300);
  }
  document.getElementById('gateDeviceHintClose')?.addEventListener('click',dismiss);
  backdrop.addEventListener('click',(e)=>{ if(e.target===backdrop)dismiss(); });
  setTimeout(dismiss,10000);
})();

document.getElementById('nameInput').addEventListener('input',function(){
  const v=this.value.trim();
  document.getElementById('gatePreview').innerHTML=v?`The chronicle awaits, <strong class="gp-spark">${escH(v)}</strong>`:'&nbsp;';
  this.closest('.gate-input-wrap')?.classList.remove('invalid');
});

document.getElementById('gateForm').addEventListener('submit',function(e){
  e.preventDefault();
  const nameInputEl=document.getElementById('nameInput');
  const raw=(nameInputEl.value||'').trim();
  if(!raw){
    const wrap=nameInputEl.closest('.gate-input-wrap');
    wrap?.classList.add('invalid');
    nameInputEl.focus();
    setTimeout(()=>wrap?.classList.remove('invalid'),500);
    return;
  }
  const name=raw||'Scholar';
  document.getElementById('greetingName').textContent=name;
  document.title=name+"'s Chronicle — Bhārat Itihās";
  safeStore.set('bharat-visitor-name',name);
  gate.classList.add('opening');
  setTimeout(()=>{
    gate.style.display='none';
    site.style.display='block';
    document.body.style.overflow='';
    document.documentElement.style.overflow='';
    window.scrollTo(0,0);
    showWelcomePopup(name);
  },1100);
});

document.getElementById('gateForm').addEventListener('submit',function(){
  setTimeout(()=>{
    bumpDailyStreak();
    renderStreakBadge();
    renderFavoritesList();
    renderContinueBanner();
    loadOnThisDay();
    const deepTitle=parseLocationHash();
    if(deepTitle){
      selectMode('topic');
      queryInput.value=deepTitle;
      runQuery(deepTitle,deepTitle);
    }
  },1150);
});

(function(){
  const w=document.getElementById('gateGlyphs');
  if(!w)return;
  const GLYPH_PATHS=[
    // simple lotus
    '<path d="M50 70c-16 0-28-12-28-26 10 0 20 8 28 18 8-10 18-18 28-18 0 14-12 26-28 26Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M50 70V40" stroke="currentColor" stroke-width="2"/>',
    // simple arch/gateway (Gateway of India-ish silhouette)
    '<path d="M20 85h60M30 85V50a20 20 0 0 1 40 0v35" fill="none" stroke="currentColor" stroke-width="2"/><path d="M38 85V60M62 85V60" stroke="currentColor" stroke-width="1.6"/>',
    // dome/stupa silhouette
    '<path d="M22 82h56M30 82c0-22 8-34 20-34s20 12 20 34M44 48v-8h12v8" fill="none" stroke="currentColor" stroke-width="2"/>',
    // diya / lamp flame
    '<path d="M50 30c5 8 5 14 0 18-5-4-5-10 0-18Z" fill="currentColor" stroke="none"/><path d="M22 70c0-8 12-12 28-12s28 4 28 12-12 10-28 10-28-2-28-10Z" fill="none" stroke="currentColor" stroke-width="2"/>',
    // ashoka pillar capital (simplified)
    '<circle cx="50" cy="40" r="14" fill="none" stroke="currentColor" stroke-width="2"/><path d="M30 40h40M50 54v30M38 84h24" stroke="currentColor" stroke-width="2"/>',
  ];
  const n=window.innerWidth<700?6:11;
  for(let i=0;i<n;i++){
    const el=document.createElement('div');el.className='gate-glyph';
    const sz=22+Math.random()*26;
    el.style.cssText=`left:${4+Math.random()*92}%;bottom:-8%;width:${sz}px;height:${sz}px;animation-duration:${16+Math.random()*14}s;animation-delay:-${Math.random()*22}s;`;
    el.innerHTML=`<svg viewBox="0 0 100 100">${GLYPH_PATHS[i%GLYPH_PATHS.length]}</svg>`;
    w.appendChild(el);
  }
})();

(function(){
  const banner=document.getElementById('gateReturnBanner');
  const nameSpan=document.getElementById('gateReturnName');
  const yesBtn=document.getElementById('gateReturnYes');
  if(!banner)return;
  let lastName=null;
  try{ const v=localStorage.getItem('bharat-visitor-name'); lastName=v?JSON.parse(v):null; }catch{}
  if(lastName){
    nameSpan.textContent=', '+lastName;
    banner.classList.add('show');
    yesBtn.addEventListener('click',()=>{
      document.getElementById('nameInput').value=lastName;
      document.getElementById('nameInput').dispatchEvent(new Event('input'));
      document.getElementById('gateForm').requestSubmit ? document.getElementById('gateForm').requestSubmit() : document.getElementById('gateForm').dispatchEvent(new Event('submit',{cancelable:true}));
    });
  }
})();

(function(){
  const btn=document.getElementById('gateAmbientToggle');
  const label=document.getElementById('gateAmbientLabel');
  if(!btn)return;
  let on=false;
  btn.addEventListener('click',()=>{
    on=!on;
    btn.classList.toggle('on',on);
    btn.setAttribute('aria-pressed',String(on));
    label.textContent='Ambient glow: '+(on?'on':'off');
    document.querySelectorAll('.nebula').forEach(n=>{n.style.filter=on?'brightness(1.6) saturate(1.25)':'';});
    document.getElementById('embers')?.style.setProperty('opacity',on?'1':'');
  });
})();
