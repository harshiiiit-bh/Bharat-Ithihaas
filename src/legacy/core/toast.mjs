// Legacy module: core/toast
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
function showToast(msg,icon){
  const wrap=document.getElementById('toastWrap');
  if(!wrap)return;
  const t=document.createElement('div');t.className='toast';
  t.innerHTML=(icon?`<span class="toast-icon">${icon}</span>`:'')+'<span>'+msg+'</span>';
  wrap.appendChild(t);
  setTimeout(()=>{t.classList.add('removing');setTimeout(()=>t.remove(),300);},2400);
}

export { showToast };
