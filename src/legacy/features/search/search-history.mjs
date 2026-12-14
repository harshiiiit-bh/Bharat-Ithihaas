// Legacy module: features/search/search-history
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from '../gate/gate-shell.mjs';
import { runQuery } from './run-query.mjs';

const MAX_HISTORY=8;

function getHistory(){ try{return JSON.parse(localStorage.getItem('bharat-history')||'[]');}catch{return[];} }

function addHistory(q){
  if(!q||q.length<2)return;
  let h=getHistory().filter(x=>x.toLowerCase()!==q.toLowerCase());
  h.unshift(q);h=h.slice(0,MAX_HISTORY);
  localStorage.setItem('bharat-history',JSON.stringify(h));
  renderHistory();
}

function renderHistory(){
  const row=document.getElementById('historyRow');
  if(!row)return;
  const h=getHistory();
  if(!h.length){row.innerHTML='';return;}
  row.innerHTML='<span class="history-label">Recent</span>'+h.slice(0,5).map(q=>`<button class="history-chip" data-q="${escH(q)}">${escH(q)}</button>`).join('');
  row.querySelectorAll('.history-chip').forEach(btn=>{
    btn.addEventListener('click',()=>{
      document.getElementById('queryInput').value=btn.dataset.q;
      runQuery(btn.dataset.q);
    });
  });
}

const _origRunQuery=typeof runQuery!=='undefined'?runQuery:null;

setTimeout(()=>{
  const qi=document.getElementById('queryInput');
  const gb=document.getElementById('goBtn');
  if(gb){
    gb.addEventListener('click',()=>{
      const v=(qi?.value||'').trim();
      if(v.length>1) addHistory(v);
    },true);
  }
  if(qi){
    qi.addEventListener('keydown',e=>{
      if(e.key==='Enter'){
        const v=(qi.value||'').trim();
        if(v.length>1) addHistory(v);
      }
    },true);
  }
  renderHistory();
},200);

export { MAX_HISTORY, _origRunQuery, addHistory, getHistory, renderHistory };
