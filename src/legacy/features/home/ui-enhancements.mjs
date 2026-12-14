// Legacy module: features/home/ui-enhancements
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { showToast } from '../../core/toast.mjs';

(function(){
  const obs=new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target);}
    });
  },{threshold:0.12,rootMargin:'0px 0px -40px 0px'});
  function observe(){
    document.querySelectorAll('.section,.era-card,.mon-card,.gw-card,.stat-pill,.section-head').forEach(el=>{
      if(!el.classList.contains('reveal')&&!el.classList.contains('reveal-left')){
        el.classList.add('reveal');
      }
      obs.observe(el);
    });
  }
  // observe on site show (after gate)
  const origGate=document.getElementById('gateForm');
  if(origGate){
    origGate.addEventListener('submit',()=>setTimeout(observe,1200));
  }
  observe();
})();

(function(){
  const btn=document.getElementById('backToTop');
  if(!btn)return;
  window.addEventListener('scroll',()=>{
    btn.classList.toggle('show',window.scrollY>600);
  },{passive:true});
  btn.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
})();

(function(){
  const btn=document.getElementById('themeToggle');
  if(!btn)return;
  const saved=localStorage.getItem('bharat-theme')||'dark';
  if(saved==='light'){
    document.body.classList.add('light-mode');
    btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  }
  btn.addEventListener('click',()=>{
    const isLight=document.body.classList.toggle('light-mode');
    localStorage.setItem('bharat-theme',isLight?'light':'dark');
    btn.innerHTML=isLight
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
    showToast(isLight?'☀ Light mode on':'🌙 Dark mode on');
  });
})();
