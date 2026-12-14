// Legacy module: features/home/category-explore
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from '../gate/gate-shell.mjs';
import { queryInput, selectMode } from '../search/gateway.mjs';
import { runQuery } from '../search/run-query.mjs';

const CATEGORY_TOPICS={
  symbols:["Emblem of India","Flag of India","Ashoka Chakra","Lion Capital of Ashoka"],
  freedom:["Mahatma Gandhi","Quit India Movement","Subhas Chandra Bose","Jallianwala Bagh massacre","Bhagat Singh","Bal Gangadhar Tilak","Dr. B.R. Ambedkar"],
  temples:["Brihadeeswarar Temple","Taj Mahal","Khajuraho Group of Monuments","Konark Sun Temple","Ellora Caves","Meenakshi Amman Temple"],
  battles:["Battle of Plassey","Third Battle of Panipat","Kalinga War","Battle of the Ten Kings","Battle of Haldighati","Battle of Talikota"],
  empires:["Maurya Empire","Mughal Empire","Gupta Empire","Maratha Empire","Vijayanagara Empire","Sikh Empire","Rashtrakuta Dynasty"],
};

document.querySelectorAll('#categoryRow .deco-emblem').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const cat=btn.dataset.cat;
    const pool=CATEGORY_TOPICS[cat]||[];
    if(!pool.length) return;
    const topic=pool[Math.floor(Math.random()*pool.length)];
    selectMode('topic');
    queryInput.value=topic;
    runQuery(topic,topic);
  });
});

const DECO_JUMPS=[
  {label:"3300 BCE · Indus Valley",topic:"Indus Valley Civilisation"},
  {label:"321 BCE · Maurya",topic:"Maurya Empire"},
  {label:"320 CE · Gupta",topic:"Gupta Empire"},
  {label:"606 CE · Harsha's Realm",topic:"Harshavardhana"},
  {label:"1206 · Delhi Sultanate",topic:"Delhi Sultanate"},
  {label:"1526 · Mughal Empire",topic:"Mughal Empire"},
  {label:"1674 · Maratha",topic:"Maratha Empire"},
  {label:"1757 · Battle of Plassey",topic:"Battle of Plassey"},
  {label:"1801 · Sikh Empire",topic:"Sikh Empire"},
  {label:"1947 · Independence",topic:"Indian independence movement"},
];

(function(){
  const strip=document.getElementById('decoJumpStrip');
  if(!strip) return;
  strip.innerHTML=DECO_JUMPS.map((j,i)=>`<span class="jump-yr" data-topic="${escH(j.topic)}">${escH(j.label)}</span>${i<DECO_JUMPS.length-1?'<span class="deco-jump-sep">·</span>':''}`).join('');
  strip.querySelectorAll('.jump-yr').forEach(el=>{
    el.addEventListener('click',()=>{
      const topic=el.dataset.topic;
      selectMode('era');
      queryInput.value=topic;
      document.getElementById('gateway-sec').scrollIntoView({behavior:'smooth',block:'start'});
      setTimeout(()=>runQuery(topic),350);
    });
  });
})();

export { CATEGORY_TOPICS, DECO_JUMPS };
