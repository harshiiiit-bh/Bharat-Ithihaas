// Legacy module: features/discovery
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from './gate/gate-shell.mjs';
import { queryInput, selectMode } from './search/gateway.mjs';
import { renderJourneyTrail } from './journey.mjs';
import { runQuery } from './search/run-query.mjs';

const DISCOVERY_POOL_TAGGED=[
  {t:"Chandragupta Maurya",tag:"maurya"},{t:"Ashoka the Great",tag:"maurya"},{t:"Kalinga War",tag:"maurya"},
  {t:"Battle of Plassey",tag:"colonial"},{t:"Mahatma Gandhi",tag:"freedom"},{t:"Rani Lakshmibai",tag:"freedom"},
  {t:"Bhagat Singh",tag:"freedom"},{t:"Taj Mahal",tag:"mughal"},{t:"Nalanda University",tag:"south"},
  {t:"Akbar",tag:"mughal"},{t:"Shivaji Maharaj",tag:"maratha"},{t:"Subhas Chandra Bose",tag:"freedom"},
  {t:"Battle of Panipat",tag:"mughal"},{t:"Tipu Sultan",tag:"south"},{t:"Jallianwala Bagh",tag:"colonial"},
  {t:"Quit India Movement",tag:"freedom"},{t:"Gupta Empire",tag:"north"},{t:"Delhi Sultanate",tag:"north"},
  {t:"Vijayanagara Empire",tag:"south"},{t:"Chola Dynasty",tag:"south"},{t:"Battle of the Ten Kings",tag:"north"},
  {t:"Aurangzeb",tag:"mughal"},{t:"Maratha Empire",tag:"maratha"},{t:"Indus Valley Civilization",tag:"north"},
  {t:"Revolt of 1857",tag:"colonial"},{t:"Battle of Buxar",tag:"colonial"},
  {t:"Harshavardhana",tag:"north"},{t:"Rashtrakuta Dynasty",tag:"south"},{t:"Pala Empire",tag:"north"},
  {t:"Maharaja Ranjit Singh",tag:"north"},{t:"Krishnadevaraya",tag:"south"},{t:"Razia Sultana",tag:"north"},
  {t:"Ellora Caves",tag:"south"},{t:"Ajanta Caves",tag:"south"},{t:"Fatehpur Sikri",tag:"mughal"},
  {t:"Charminar",tag:"south"},{t:"Battle of Talikota",tag:"south"},{t:"Bal Gangadhar Tilak",tag:"freedom"},
  {t:"Lala Lajpat Rai",tag:"freedom"},{t:"Dr. B.R. Ambedkar",tag:"freedom"},{t:"Jaisalmer Fort",tag:"north"},
  {t:"Third Battle of Panipat",tag:"maratha"},{t:"Mangal Pandey",tag:"colonial"},{t:"Partition of India",tag:"colonial"},
  {t:"Chanakya",tag:"maurya"},{t:"Babur",tag:"mughal"},
  {t:"Rani Durgavati",tag:"north"},{t:"Battle of Saraighat",tag:"north"},{t:"Guru Nanak",tag:"north"},
  {t:"Battle of Haldighati",tag:"mughal"},{t:"Humayun",tag:"mughal"},{t:"Sher Shah Suri",tag:"mughal"},
  {t:"Velu Nachiyar",tag:"south"},{t:"Hampi",tag:"south"},{t:"Pallava Dynasty",tag:"south"},
  {t:"Sarojini Naidu",tag:"freedom"},{t:"Aruna Asaf Ali",tag:"freedom"},{t:"Indian National Army",tag:"freedom"},
  {t:"Siege of Seringapatam",tag:"colonial"},{t:"Jallianwala Bagh Massacre",tag:"colonial"},
  {t:"Baji Rao I",tag:"maratha"},{t:"Battle of Assaye",tag:"maratha"}
];

const DISCOVERY_POOL=DISCOVERY_POOL_TAGGED.map(e=>e.t);

const DISCOVERY_TAGS=[{key:'all',label:'Any Region'},{key:'north',label:'North India'},{key:'south',label:'South India'},{key:'mughal',label:'Mughal Era'},{key:'maratha',label:'Maratha Empire'},{key:'freedom',label:'Freedom Struggle'},{key:'colonial',label:'Colonial Era'}];

let _discoveryFilter='all';

function pickDiscoveryTopic(){
  const pool=_discoveryFilter==='all'?DISCOVERY_POOL_TAGGED:DISCOVERY_POOL_TAGGED.filter(e=>e.tag===_discoveryFilter);
  const useable=pool.length?pool:DISCOVERY_POOL_TAGGED;
  return useable[Math.floor(Math.random()*useable.length)].t;
}

document.getElementById('discoverCard').addEventListener('click',()=>{
  const topic=pickDiscoveryTopic();
  selectMode('topic');
  queryInput.value=topic;
  document.getElementById('gateway-sec').scrollIntoView({behavior:'smooth',block:'start'});
  setTimeout(()=>runQuery(topic,topic),350);
});

(function renderDiscoveryFilters(){
  const card=document.getElementById('discoverCard');
  if(!card)return;
  const wrap=document.createElement('div');
  wrap.className='discovery-filter-row';
  wrap.setAttribute('onclick','event.stopPropagation()');
  wrap.innerHTML=DISCOVERY_TAGS.map(t=>`<button class="discovery-filter-chip${t.key==='all'?' active':''}" data-tag="${t.key}">${escH(t.label)}</button>`).join('');
  card.appendChild(wrap);
  wrap.querySelectorAll('.discovery-filter-chip').forEach(chip=>{
    chip.addEventListener('click',(e)=>{
      e.stopPropagation();
      _discoveryFilter=chip.dataset.tag;
      wrap.querySelectorAll('.discovery-filter-chip').forEach(c=>c.classList.toggle('active',c===chip));
    });
  });
})();

setTimeout(renderJourneyTrail,800);

export { DISCOVERY_POOL, DISCOVERY_POOL_TAGGED, DISCOVERY_TAGS, _discoveryFilter, pickDiscoveryTopic };
