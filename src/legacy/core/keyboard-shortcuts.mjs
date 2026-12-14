// Legacy module: core/keyboard-shortcuts
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { showToast } from './toast.mjs';

document.addEventListener('keydown',e=>{
  // '/' focuses search input
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey){
    const active=document.activeElement;
    if(active&&(active.tagName==='INPUT'||active.tagName==='TEXTAREA'))return;
    e.preventDefault();
    const qi=document.getElementById('queryInput');
    if(qi){qi.focus();qi.select();showToast('⌨ Search focused','/');}
  }
  // 'T' jumps to timeline
  if(e.key==='t'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    const active=document.activeElement;
    if(active&&(active.tagName==='INPUT'||active.tagName==='TEXTAREA'))return;
    document.getElementById('timeline-sec')?.scrollIntoView({behavior:'smooth'});
  }
});
