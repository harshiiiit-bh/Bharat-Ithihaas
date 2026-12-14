// Legacy module: core/overlay
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
function trapFocus(container){
  function handler(e){
    if(e.key!=='Tab')return;
    const focusables=[...container.querySelectorAll('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(el=>!el.disabled&&el.offsetParent!==null);
    if(!focusables.length)return;
    const first=focusables[0],last=focusables[focusables.length-1];
    if(e.shiftKey&&document.activeElement===first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey&&document.activeElement===last){ e.preventDefault(); first.focus(); }
  }
  container.addEventListener('keydown',handler);
  return ()=>container.removeEventListener('keydown',handler);
}

const _overlayUntraps=new Map();

const _overlayStack=[];

let _suppressPopHandling=false;

function activateOverlay(id,closeFn){
  const el=document.getElementById(id);
  if(!el)return;
  el.classList.add('active');
  if(_overlayUntraps.has(id))_overlayUntraps.get(id)();
  const untrap=trapFocus(el);
  const escHandler=(e)=>{ if(e.key==='Escape'&&el.classList.contains('active')&&closeFn)closeFn(); };
  document.addEventListener('keydown',escHandler);
  _overlayUntraps.set(id,()=>{ untrap(); document.removeEventListener('keydown',escHandler); });
  const firstFocusable=el.querySelector('button,a[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
  if(firstFocusable)setTimeout(()=>firstFocusable.focus(),50);
  // record this overlay on the back-button stack (skip if already top, e.g. re-render of same overlay)
  if(_overlayStack.length===0||_overlayStack[_overlayStack.length-1].id!==id){
    _overlayStack.push({id,closeFn});
    try{ history.pushState({bhOverlay:id,bhDepth:_overlayStack.length},''); }catch{}
  }else{
    _overlayStack[_overlayStack.length-1].closeFn=closeFn; // keep closeFn fresh
  }
}

function deactivateOverlay(id){
  const el=document.getElementById(id);
  if(el)el.classList.remove('active');
  if(_overlayUntraps.has(id)){ _overlayUntraps.get(id)(); _overlayUntraps.delete(id); }
  const idx=_overlayStack.findIndex(o=>o.id===id);
  if(idx!==-1){
    _overlayStack.splice(idx,1);
    // if this close happened via UI (✕/Escape/click), not via back button, unwind one history
    // entry to keep history length in sync with the overlay stack so back-presses don't pile up.
    if(!_suppressPopHandling){
      try{ history.back(); }catch{}
    }
  }
}

window.addEventListener('popstate',()=>{
  if(_overlayStack.length>0){
    _suppressPopHandling=true;
    const top=_overlayStack.pop();
    try{ if(top&&typeof top.closeFn==='function')top.closeFn(); }catch{}
    _suppressPopHandling=false;
  }
});

export { _overlayStack, _overlayUntraps, _suppressPopHandling, activateOverlay, deactivateOverlay, trapFocus };
