// Legacy module: features/result/copy-button
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
function addCopyButton(container){
  if(!container)return;
  // Guard: skip if a copy button is already the first child — nothing to do, so no DOM write,
  // so no new mutation record, so the observer below can't re-trigger itself.
  if(container.firstElementChild&&container.firstElementChild.classList.contains('copy-result-btn'))return;
  const existing=container.querySelector('.copy-result-btn');
  if(existing)existing.remove();
  const btn=document.createElement('button');
  btn.className='copy-result-btn';
  btn.innerHTML='📋 Copy Notes';
  btn.addEventListener('click',()=>{
    const text=[...container.querySelectorAll('h2,h3,p,li')].map(el=>el.textContent.trim()).filter(Boolean).join('\n');
    navigator.clipboard.writeText(text).then(()=>{
      btn.textContent='✓ Copied!';btn.classList.add('copied');
      setTimeout(()=>{btn.innerHTML='📋 Copy Notes';btn.classList.remove('copied');},2000);
    });
  });
  // Disconnect while we mutate so inserting the button can never re-trigger this same observer,
  // even on the very first (legitimate) mutation record.
  _resultObs.disconnect();
  container.insertBefore(btn,container.firstChild);
  _resultObs.observe(container,{childList:true,subtree:false});
}

const _resultObs=new MutationObserver(()=>{
  const ra=document.getElementById('resultArea');
  if(ra&&ra.children.length>0) addCopyButton(ra);
});

const ra=document.getElementById('resultArea');

if(ra)_resultObs.observe(ra,{childList:true,subtree:false});

export { _resultObs, addCopyButton, ra };
