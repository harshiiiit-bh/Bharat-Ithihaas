// Legacy module: features/search/gateway
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from '../gate/gate-shell.mjs';
import { wF } from '../../services/wikipedia-api.mjs';
import { runQuery } from './run-query.mjs';

const gwCards=document.querySelectorAll('.gw-card');

const searchPanel=document.getElementById('searchPanel');

const panelLabel=document.getElementById('panelLabel');

const queryInput=document.getElementById('queryInput');

const goBtn=document.getElementById('goBtn');

const resultArea=document.getElementById('resultArea');

const chipRow=document.getElementById('chipRow');

let mode=null;

const MODE={
  era:{label:'🏛 Era Explorer — type an era, dynasty, or age',placeholder:'e.g. Gupta Empire, Delhi Sultanate, Maratha Empire…',chips:['Maurya Empire','Gupta Empire','Delhi Sultanate','Mughal Empire','Maratha Empire','Vijayanagara Empire','Indian Freedom Struggle','Indus Valley Civilization','Vedic Period','Chola Dynasty','British Raj','Independent India']},
  topic:{label:'📜 Topic Search — any person, event, place, or concept',placeholder:'e.g. Chandragupta Maurya, Battle of Panipat, Quit India Movement…',chips:['Chandragupta Maurya','Battle of Plassey','Ashoka the Great','Mahatma Gandhi','Rani Lakshmibai','Bhagat Singh','Taj Mahal','Nalanda University','Battle of the Ten Kings','Akbar','Shivaji Maharaj','Subhas Chandra Bose','Battle of Panipat','Tipu Sultan','Jallianwala Bagh','Quit India Movement']},
  date:{label:'📅 Date Lookup — enter a date with or without year',placeholder:'e.g. 15 August 1947, 23 March 1931, or just 1857…',chips:['15 August 1947','26 January 1950','23 March 1931','13 April 1919','1857','Today','1526','1761','1947','1942','9 August 1925']},
  notes:{label:'📋 Short Notes — get any topic as quick bullet points',placeholder:'e.g. Mughal Empire, Battle of Plassey, Mahatma Gandhi…',chips:['Mughal Empire','Battle of Plassey','Mahatma Gandhi','Maurya Empire','Indian Independence Movement','Akbar','Shivaji Maharaj']}
};

function shuffleSlice(arr,n){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,n);}

export function selectMode(m){
  mode=m;
  gwCards.forEach(c=>c.classList.toggle('active',c.dataset.mode===m));
  const info=MODE[m];
  panelLabel.textContent=info.label;
  queryInput.placeholder=info.placeholder;
  const shownChips=shuffleSlice(info.chips,7);
  chipRow.innerHTML=shownChips.map(c=>`<button class="chip" type="button">${c}</button>`).join('');
  chipRow.querySelectorAll('.chip').forEach(chip=>{chip.addEventListener('click',()=>{queryInput.value=chip.textContent;runQuery(chip.textContent);});});
  searchPanel.classList.add('visible');
  setTimeout(()=>queryInput.focus(),50);
}

gwCards.forEach(c=>{
  if(!c.dataset.mode) return;
  c.addEventListener('click',()=>{selectMode(c.dataset.mode);searchPanel.scrollIntoView({behavior:'smooth',block:'nearest'});});
});

goBtn.addEventListener('click',()=>runQuery(queryInput.value));

queryInput.addEventListener('keydown',e=>{
  const sugBox=document.getElementById('searchSuggestions');
  const items=[...sugBox.querySelectorAll('.search-sugg-item')];
  let activeIdx=items.findIndex(i=>i.classList.contains('is-active'));
  if(e.key==='ArrowDown'&&items.length){
    e.preventDefault();
    activeIdx=(activeIdx+1)%items.length;
    items.forEach((it,i)=>it.classList.toggle('is-active',i===activeIdx));
    items[activeIdx].scrollIntoView({block:'nearest'});
    return;
  }
  if(e.key==='ArrowUp'&&items.length){
    e.preventDefault();
    activeIdx=activeIdx<=0?items.length-1:activeIdx-1;
    items.forEach((it,i)=>it.classList.toggle('is-active',i===activeIdx));
    items[activeIdx].scrollIntoView({block:'nearest'});
    return;
  }
  if(e.key==='Enter'){
    if(activeIdx>=0&&items[activeIdx]){ queryInput.value=items[activeIdx].textContent; hideSuggestions(); }
    runQuery(queryInput.value);
    return;
  }
  if(e.key==='Escape'){ hideSuggestions(); }
});

function hideSuggestions(){
  const box=document.getElementById('searchSuggestions');
  box.classList.remove('show'); box.innerHTML='';
  queryInput.setAttribute('aria-expanded','false');
}

let _suggestDebounce=null,_suggestAbort=null;

queryInput.addEventListener('input',()=>{
  clearTimeout(_suggestDebounce);
  if(_suggestAbort)_suggestAbort.abort();
  const val=queryInput.value.trim();
  if((mode!=='topic'&&mode!=='notes')||val.length<2){ hideSuggestions(); return; }
  _suggestDebounce=setTimeout(async()=>{
    const ctrl=new AbortController(); _suggestAbort=ctrl;
    try{
      const d=await wF({action:'opensearch',search:val,limit:6,namespace:0},ctrl.signal);
      const list=(d&&d[1])||[];
      const box=document.getElementById('searchSuggestions');
      if(!list.length){ hideSuggestions(); return; }
      box.innerHTML=list.map(s=>`<div class="search-sugg-item" role="option">${escH(s)}</div>`).join('');
      box.classList.add('show');
      queryInput.setAttribute('aria-expanded','true');
      box.querySelectorAll('.search-sugg-item').forEach(item=>{
        item.addEventListener('mousedown',(e)=>{ e.preventDefault(); queryInput.value=item.textContent; hideSuggestions(); runQuery(item.textContent); });
      });
    }catch(e){ /* aborted or failed — just leave suggestions empty, no error needed */ }
  },300);
});

document.addEventListener('click',(e)=>{
  if(!e.target.closest('.sp-row')) hideSuggestions();
});

export { MODE, _suggestAbort, _suggestDebounce, chipRow, goBtn, gwCards, hideSuggestions, mode, panelLabel, queryInput, resultArea, searchPanel, selectMode, shuffleSlice };
