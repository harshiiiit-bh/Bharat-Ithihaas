// Legacy module: features/explore-more
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { ERAS } from '../data/eras.mjs';
import { QUOTES } from '../data/quotes.mjs';
import { escH } from './gate/gate-shell.mjs';
import { fetchLazyData } from '../services/lazy-data.mjs';
import { EMPIRE_TIMELINE_DATA } from '../data/empire-timeline.mjs';
import { TIMELINE_BANDS } from '../data/timeline-bands.mjs';
import { queryInput, selectMode } from './search/gateway.mjs';
import { safeStore } from '../services/storage.mjs';
import { getThumb } from '../services/wikipedia-api.mjs';
import { switchToTopicAndSearch } from './journey.mjs';
import { runQuery } from './search/run-query.mjs';
import { closeTopicHub } from './topic-hub.mjs';
import { closeStoryMode } from './story/story-mode.mjs';
import { shuffleArr } from './quiz/guess-mode.mjs';
import { showToast } from '../core/toast.mjs';

(function(){

/* ---------- THEME SWITCHER ---------- */
const THEME_CYCLE=['default','sepia','manuscript','dark'];
function applyStoredTheme(){
  const t=safeStore.get('site-theme-pref','default');
  document.body.classList.remove('theme-sepia','theme-manuscript','theme-dark');
  if(t!=='default')document.body.classList.add('theme-'+t);
}
applyStoredTheme();
const themeBtn=document.getElementById('themeSwitchBtn');
if(themeBtn)themeBtn.addEventListener('click',()=>{
  const cur=safeStore.get('site-theme-pref','default');
  const next=THEME_CYCLE[(THEME_CYCLE.indexOf(cur)+1)%THEME_CYCLE.length];
  safeStore.set('site-theme-pref',next);
  applyStoredTheme();
  showToast('Theme: '+next.charAt(0).toUpperCase()+next.slice(1),'🌓');
});

/* ---------- TAB SWITCHING ---------- */
const emTabs=document.getElementById('emTabs');
if(emTabs){
  emTabs.querySelectorAll('.em-tab').forEach(tab=>{
    tab.addEventListener('click',()=>{
      emTabs.querySelectorAll('.em-tab').forEach(t=>t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.em-panel').forEach(p=>p.classList.remove('active'));
      const panel=document.querySelector(`.em-panel[data-panel="${tab.dataset.tab}"]`);
      if(panel)panel.classList.add('active');
    });
  });
}

/* ---------- COMPARE EMPIRES ---------- */
function fmtYr(y){ return y<0?Math.abs(y)+' BCE':y+' CE'; }
function bandsForEra(name){
  return (typeof TIMELINE_BANDS!=='undefined'?TIMELINE_BANDS:[]).filter(b=>
    (b.empires||[]).some(e=>e.toLowerCase().includes(name.toLowerCase().split(' ')[0]))
  );
}
function renderCompareCard(d){
  const bands=bandsForEra(d.name);
  const rulers=bands.flatMap(b=>b.rulers||[]).slice(0,4);
  const events=bands.flatMap(b=>b.events||[]).slice(0,3);
  return `<div class="cmp-card" style="border-color:${d.color}55">
    <h3 style="color:${d.color}">${escH(d.name)}</h3>
    <div class="cmp-stat"><span>Span</span><strong>${fmtYr(d.from)} – ${fmtYr(d.to)}</strong></div>
    <div class="cmp-stat"><span>Duration</span><strong>${d.to-d.from} years</strong></div>
    ${rulers.length?`<div class="cmp-stat"><span>Key rulers</span><strong>${escH(rulers.slice(0,3).join(', '))}</strong></div>`:''}
    <div class="cmp-note">${escH(d.note)}</div>
    ${events.length?`<div class="cmp-note"><strong style="color:var(--bone)">Notable:</strong> ${escH(events.join(' · '))}</div>`:''}
    <button class="builder-btn" style="margin-top:.8rem" onclick="selectMode('era');queryInput.value='${escH(d.name).replace(/'/g,"\\'")}';document.getElementById('gateway-sec').scrollIntoView({behavior:'smooth'});setTimeout(()=>runQuery('${escH(d.name).replace(/'/g,"\\'")}'),350);">Read full dossier →</button>
  </div>`;
}
function initCompare(){
  const data=(typeof EMPIRE_TIMELINE_DATA!=='undefined')?EMPIRE_TIMELINE_DATA:[];
  const selA=document.getElementById('cmpSelA'), selB=document.getElementById('cmpSelB');
  if(!selA||!selB||!data.length)return;
  const opts=data.map((d,i)=>`<option value="${i}">${escH(d.name)}</option>`).join('');
  selA.innerHTML=opts; selB.innerHTML=opts;
  selA.value=2; selB.value=8; // Maurya vs Mughal by default
  function update(){
    const a=data[+selA.value], b=data[+selB.value];
    document.getElementById('cmpResult').innerHTML=renderCompareCard(a)+renderCompareCard(b);
  }
  selA.addEventListener('change',update); selB.addEventListener('change',update);
  update();
}

/* ---------- FAMILY TREES ---------- */
const FAMILY_TREES={
  "Maurya Empire":{name:"Chandragupta Maurya",years:"r. 321–297 BCE",role:"Founder of the Empire",children:[
    {name:"Bindusara",years:"r. 297–273 BCE",role:"Son & successor",children:[
      {name:"Ashoka the Great",years:"r. 268–232 BCE",role:"Son — greatest Mauryan emperor",children:[
        {name:"Kunala",years:"successor, blinded per legend",role:"Son of Ashoka"},
        {name:"Dasharatha Maurya",years:"r. 232–224 BCE",role:"Grandson of Ashoka"},
      ]},
    ]},
  ]},
  "Gupta Empire":{name:"Sri Gupta",years:"founder, c. 240 CE",role:"Founder of the dynasty",children:[
    {name:"Chandragupta I",years:"r. c. 319–335 CE",role:"Grandson — first Gupta emperor",children:[
      {name:"Samudragupta",years:"r. c. 335–375 CE — 'Napoleon of India'",role:"Son & successor",children:[
        {name:"Chandragupta II (Vikramaditya)",years:"r. c. 375–415 CE",role:"Son — golden-age ruler",children:[
          {name:"Kumaragupta I",years:"r. c. 415–455 CE",role:"Son & successor",children:[
            {name:"Skandagupta",years:"r. c. 455–467 CE — repelled Huna invasions",role:"Son & successor"},
          ]},
        ]},
      ]},
    ]},
  ]},
  "Mughal Empire":{name:"Babur",years:"r. 1526–1530",role:"Founder of the Empire",children:[
    {name:"Humayun",years:"r. 1530–1556 (with exile interruption)",role:"Son & successor",children:[
      {name:"Akbar the Great",years:"r. 1556–1605",role:"Son — empire's greatest expansion",children:[
        {name:"Jahangir",years:"r. 1605–1627",role:"Son & successor",children:[
          {name:"Shah Jahan",years:"r. 1628–1658 — built the Taj Mahal",role:"Son & successor",children:[
            {name:"Aurangzeb",years:"r. 1658–1707",role:"Son — seized the throne"},
            {name:"Dara Shikoh",years:"heir apparent, executed by Aurangzeb",role:"Son — passed over heir"},
          ]},
        ]},
      ]},
    ]},
  ]},
  "Chola Dynasty":{name:"Vijayalaya Chola",years:"r. c. 848–871 CE",role:"Founder of the revival",children:[
    {name:"Parantaka I",years:"r. 907–950 CE",role:"Descendant & successor",children:[
      {name:"Rajaraja Chola I",years:"r. 985–1014 CE",role:"Descendant — empire builder",children:[
        {name:"Rajendra Chola I",years:"r. 1014–1044 CE — naval expeditions to Southeast Asia",role:"Son & successor",children:[
          {name:"Rajadhiraja Chola",years:"r. 1044–1054 CE",role:"Son & successor"},
        ]},
      ]},
    ]},
  ]},
  "Maratha Confederacy":{name:"Shahaji Bhonsle",years:"d. 1664, father of Shivaji",role:"Founder of the Bhonsle line",children:[
    {name:"Shivaji Maharaj",years:"r. 1674–1680 — founded the Maratha kingdom",role:"Son — founded the kingdom",children:[
      {name:"Sambhaji",years:"r. 1681–1689",role:"Son & successor"},
      {name:"Rajaram I",years:"r. 1689–1700",role:"Son — continued the resistance"},
    ]},
    {name:"(Peshwa line)",years:"administrative power shifts to the Peshwas after 1700",role:"Power shifts to chief ministers",children:[
      {name:"Balaji Vishwanath",years:"1st Peshwa, 1713–1720",role:"1st Peshwa"},
      {name:"Baji Rao I",years:"Peshwa 1720–1740",role:"2nd Peshwa"},
    ]},
  ]},
  "Vijayanagara Empire":{name:"Harihara I",years:"r. 1336–1356",role:"Co-founder of the Empire",children:[
    {name:"Bukka Raya I",years:"r. 1356–1377",role:"Brother & co-founder",children:[
      {name:"Harihara II",years:"r. 1377–1404",role:"Son & successor",children:[
        {name:"Deva Raya II",years:"r. 1424–1446 — height of Sangama power",role:"Grandson, peak of the first dynasty"},
      ]},
    ]},
    {name:"(Tuluva dynasty, from 1505)",years:"power passes to a new line",role:"Dynastic transition",children:[
      {name:"Krishnadevaraya",years:"r. 1509–1529 — empire's golden age",role:"Greatest Vijayanagara emperor"},
    ]},
  ]},
  "Delhi Sultanate":{name:"Qutb-ud-din Aibak",years:"r. 1206–1210",role:"Founder, Mamluk (Slave) dynasty",children:[
    {name:"Iltutmish",years:"r. 1211–1236",role:"Son-in-law & successor",children:[
      {name:"Razia Sultana",years:"r. 1236–1240 — first woman to rule Delhi",role:"Daughter & successor"},
    ]},
    {name:"(Khilji dynasty, from 1290)",years:"power passes to a new line",role:"Dynastic transition",children:[
      {name:"Alauddin Khilji",years:"r. 1296–1316 — repelled Mongol invasions",role:"2nd Khilji Sultan"},
    ]},
    {name:"(Tughlaq dynasty, from 1320)",years:"power passes again",role:"Dynastic transition",children:[
      {name:"Muhammad bin Tughluq",years:"r. 1325–1351",role:"2nd Tughlaq Sultan"},
      {name:"Firuz Shah Tughlaq",years:"r. 1351–1388",role:"Cousin & successor"},
    ]},
  ]},
  "Vardhana Dynasty":{name:"Prabhakaravardhana",years:"r. c. 580–605 CE",role:"Founder of the dynasty",children:[
    {name:"Rajyavardhana",years:"r. 605–606 CE",role:"Son & successor"},
    {name:"Harshavardhana",years:"r. 606–647 CE — unified North India, patron of Xuanzang",role:"Son — empire's peak ruler"},
  ]},
  "Rashtrakuta Dynasty":{name:"Dantidurga",years:"r. c. 735–756 CE",role:"Founder of the dynasty",children:[
    {name:"Krishna I",years:"r. 756–774 CE — built the Kailasa Temple, Ellora",role:"Uncle & successor",children:[
      {name:"Dhruva Dharavarsha",years:"r. 780–793 CE",role:"Grandson & successor",children:[
        {name:"Govinda III",years:"r. 793–814 CE — peak military expansion",role:"Son & successor",children:[
          {name:"Amoghavarsha I",years:"r. 814–878 CE — patron of Kannada literature",role:"Son & successor"},
        ]},
      ]},
    ]},
  ]},
  "Sikh Empire":{name:"Maharaja Ranjit Singh",years:"r. 1801–1839",role:"Founder, 'Lion of Punjab'",children:[
    {name:"Kharak Singh",years:"r. 1839–1840",role:"Son & successor"},
    {name:"Nau Nihal Singh",years:"r. 1840 (briefly)",role:"Grandson & successor"},
    {name:"Sher Singh",years:"r. 1841–1843",role:"Son of Ranjit Singh"},
    {name:"Duleep Singh",years:"r. 1843–1849 — last Maharaja, exiled after annexation",role:"Youngest son, last ruler"},
  ]},
  "Pala Empire":{name:"Gopala I",years:"r. c. 750–770 CE",role:"Founder, elected by regional chiefs",children:[
    {name:"Dharmapala",years:"r. c. 770–810 CE — founded Vikramashila University",role:"Son & successor",children:[
      {name:"Devapala",years:"r. c. 810–850 CE — empire's greatest territorial extent",role:"Son & successor"},
    ]},
  ]},
  "Pallava Dynasty":{name:"Simhavishnu",years:"r. c. 575–600 CE",role:"Restored Pallava power after Kalabhra interregnum",children:[
    {name:"Mahendravarman I",years:"r. c. 600–630 CE — poet, architect, convert to Shaivism",role:"Son & successor",children:[
      {name:"Narasimhavarman I (Mamalla)",years:"r. 630–668 CE — sacked the Chalukya capital Vatapi",role:"Son — empire's military peak",children:[
        {name:"Narasimhavarman II (Rajasimha)",years:"r. c. 700–728 CE — built the Shore Temple",role:"Descendant — golden age of Pallava art"},
      ]},
    ]},
  ]},
  "Pandya Dynasty":{name:"Kadungon",years:"r. c. 590–620 CE",role:"Revived Pandya power after the Kalabhra interregnum",children:[
    {name:"(Later Pandyas, from 13th century)",years:"dynastic revival after centuries of Chola dominance",role:"Resurgence under new line",children:[
      {name:"Jatavarman Sundara Pandyan I",years:"r. 1251–1268 CE — empire's greatest territorial extent",role:"Descendant — height of the Second Pandyan Empire",children:[
        {name:"Maravarman Kulasekara Pandyan I",years:"r. 1268–1308 CE",role:"Son & successor, presided over the dynasty's decline"},
      ]},
    ]},
  ]},
  "Kakatiya Dynasty":{name:"Prola II",years:"r. c. 1116–1157 CE",role:"Established Kakatiya autonomy from the Western Chalukyas",children:[
    {name:"Ganapati Deva",years:"r. c. 1199–1262 CE — greatest territorial expansion",role:"Descendant & successor",children:[
      {name:"Rudrama Devi",years:"r. c. 1262–1289 CE — one of India's few reigning queens",role:"Daughter — ruled in her own right",children:[
        {name:"Prataparudra II",years:"r. c. 1289–1323 CE — last Kakatiya ruler, defeated by the Delhi Sultanate",role:"Grandson — dynasty's fall"},
      ]},
    ]},
  ]},
  "Ahom Dynasty":{name:"Sukaphaa",years:"r. 1228–1268 CE",role:"Founder, established the kingdom in Assam",children:[
    {name:"(Line of Ahom kings, 1228–1826)",years:"nearly 600 years of continuous rule",role:"Six centuries of dynastic continuity",children:[
      {name:"Pratap Singha",years:"r. 1603–1641 CE — consolidated administration and military strength",role:"Major reforming king"},
      {name:"Gadadhar Singha",years:"r. 1681–1696 CE — reigned after defeating Mughal incursions at Saraighat",role:"Post-Saraighat consolidator"},
    ]},
  ]},
  "Asaf Jahi Dynasty (Hyderabad)":{name:"Asaf Jah I (Nizam-ul-Mulk)",years:"r. 1724–1748",role:"Founder, former Mughal viceroy of the Deccan",children:[
    {name:"(Line of Nizams, 1724–1948)",years:"seven Nizams ruled Hyderabad for over two centuries",role:"Longest-surviving princely dynasty in India",children:[
      {name:"Mir Osman Ali Khan",years:"r. 1911–1948 — last Nizam, reputedly one of the richest men in the world",role:"7th and final Nizam, acceded to India in 1948"},
    ]},
  ]},
};
function renderTreeNode(n,depth){
  const hasKids=n.children&&n.children.length;
  const isFounder=depth===0;
  const isPlaceholder=n.name.startsWith('(');
  const cardInner=`
      <span class="tree-card-portrait">${isFounder?'♛':'◆'}</span>
      <span class="tree-card-body">
        <span class="tree-name">${escH(n.name)}</span>
        ${n.role?`<span class="tree-role">${escH(n.role)}</span>`:''}
        <span class="tree-years">${escH(n.years||'')}</span>
      </span>
      ${isPlaceholder?'':'<span class="tree-card-go">View profile →</span>'}`;
  const card=isPlaceholder
    ?`<div class="tree-card placeholder">${cardInner}</div>`
    :`<button type="button" class="tree-card${isFounder?' founder':''}" data-name="${escH(n.name)}">${cardInner}</button>`;
  return `<div class="tree-node" style="--depth:${depth}" data-nodename="${escH(n.name)}">
    ${card}
    ${hasKids?`<div class="tree-children">${n.children.map(c=>renderTreeNode(c,depth+1)).join('')}</div>`:''}
  </div>`;
}
/* Flat searchable index of every person across every dynasty tree, built once. */
function buildTreeSearchIndex(){
  const idx=[];
  Object.keys(FAMILY_TREES).forEach((dynastyKey,dynastyI)=>{
    (function walk(node){
      if(!node.name.startsWith('(')){
        idx.push({name:node.name,role:node.role||'',dynasty:dynastyKey,dynastyI});
      }
      (node.children||[]).forEach(walk);
    })(FAMILY_TREES[dynastyKey]);
  });
  return idx;
}
function initFamilyTrees(){
  const pickers=document.getElementById('treePickers');
  const result=document.getElementById('treeResult');
  const searchInput=document.getElementById('treeSearchInput');
  const searchResults=document.getElementById('treeSearchResults');
  if(!pickers||!result)return;
  const names=Object.keys(FAMILY_TREES);
  const searchIndex=buildTreeSearchIndex();
  pickers.innerHTML=names.map((n,i)=>`<button data-i="${i}" class="${i===0?'active':''}">${escH(n.replace(' Empire','').replace(' Dynasty','').replace(' Confederacy',''))}</button>`).join('');

  function wireCards(){
    result.querySelectorAll('.tree-card[data-name]').forEach(card=>{
      card.addEventListener('click',()=>switchToTopicAndSearch(card.dataset.name));
    });
  }
  function show(i,highlightName){
    pickers.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('active',j===i));
    result.innerHTML=`<p class="tree-hint">Tap any name to open its full profile — pulled live from our search archive.</p>${renderTreeNode(FAMILY_TREES[names[i]],0)}`;
    wireCards();
    if(highlightName){
      const node=[...result.querySelectorAll('.tree-node')].find(el=>el.dataset.nodename===highlightName);
      if(node){
        node.scrollIntoView({behavior:'smooth',block:'center'});
        const card=node.querySelector('.tree-card');
        card.classList.add('jumped');
        setTimeout(()=>card.classList.remove('jumped'),2200);
      }
    }
  }

  function closeSearchResults(){ searchResults.innerHTML=''; searchResults.classList.remove('open'); }

  function runSearch(q){
    const query=q.trim().toLowerCase();
    if(!query){ closeSearchResults(); return; }
    const matches=searchIndex.filter(p=>p.name.toLowerCase().includes(query)).slice(0,8);
    if(matches.length){
      searchResults.innerHTML=matches.map(m=>`<button type="button" class="tree-search-hit" data-dynasty-i="${m.dynastyI}" data-name="${escH(m.name)}">
          <span class="tsh-name">${escH(m.name)}</span>
          <span class="tsh-meta">${escH(m.role||'')} · ${escH(m.dynasty)}</span>
        </button>`).join('');
      searchResults.classList.add('open');
    }else{
      searchResults.innerHTML=`<button type="button" class="tree-search-hit fallback" id="treeSearchFallback">
          <span class="tsh-name">"${escH(q.trim())}" isn't in our drawn family trees yet</span>
          <span class="tsh-meta">Look them up in the live archive instead →</span>
        </button>`;
      searchResults.classList.add('open');
    }
  }

  searchInput.addEventListener('input',()=>runSearch(searchInput.value));
  searchInput.addEventListener('focus',()=>{ if(searchInput.value.trim())runSearch(searchInput.value); });
  document.addEventListener('click',(e)=>{
    if(!searchResults.contains(e.target)&&e.target!==searchInput)closeSearchResults();
  });
  searchResults.addEventListener('click',(e)=>{
    const hit=e.target.closest('.tree-search-hit');
    if(!hit)return;
    if(hit.id==='treeSearchFallback'){
      switchToTopicAndSearch(searchInput.value.trim());
    }else{
      const i=+hit.dataset.dynastyI;
      const nm=hit.dataset.name;
      show(i,nm);
    }
    closeSearchResults();
    searchInput.value='';
  });

  pickers.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{closeSearchResults();show(+b.dataset.i);}));
  show(0);
}


/* ---------- MYSTERY ARTIFACT ---------- */
function initMystery(){
  const box=document.getElementById('mysteryBox');
  const nextBtn=document.getElementById('mysteryNextBtn');
  if(!box||typeof EMPIRE_TIMELINE_DATA==='undefined')return;
  const pool=EMPIRE_TIMELINE_DATA.filter(d=>!/Republic of India/.test(d.name));
  async function loadMystery(){
    box.innerHTML=`<div class="mystery-clue">Consulting the archive…</div>`;
    const answer=pool[Math.floor(Math.random()*pool.length)];
    let wrong=pool.filter(d=>d.name!==answer.name).sort(()=>Math.random()-0.5).slice(0,3);
    const options=[answer,...wrong].sort(()=>Math.random()-0.5);
    let imgHtml='';
    try{
      const src=typeof getThumb==='function'?await getThumb(answer.name):null;
      if(src)imgHtml=`<img src="${src}" alt="">`;
    }catch(e){}
    box.innerHTML=`${imgHtml}<div class="mystery-clue">Active ${fmtYr(answer.from)} – ${fmtYr(answer.to)}. Clue: "${escH(answer.note)}"<br>Which empire or era is this?</div>
      <div class="mystery-options">${options.map(o=>`<button class="mystery-opt" data-name="${escH(o.name)}">${escH(o.name)}</button>`).join('')}</div>`;
    box.querySelectorAll('.mystery-opt').forEach(btn=>{
      btn.addEventListener('click',()=>{
        box.querySelectorAll('.mystery-opt').forEach(b=>b.disabled=true);
        if(btn.dataset.name===answer.name){ btn.classList.add('correct'); showToast('Correct! 🏺','✅'); }
        else{
          btn.classList.add('wrong');
          box.querySelectorAll('.mystery-opt').forEach(b=>{ if(b.dataset.name===answer.name)b.classList.add('correct'); });
        }
      });
    });
  }
  nextBtn.addEventListener('click',loadMystery);
  loadMystery();
}

/* ---------- WHAT IF EXPLORER ---------- */
const WHATIF_DATA={
  "Battle of the Hydaspes (326 BCE)":[
    {h:"Alexander pushes deeper into the Gangetic plains",t:"Had Alexander's exhausted army not mutinied at the Hyphasis, a Macedonian satrapy might have reached Magadha — likely triggering an earlier, more direct fusion of Hellenistic and Indian art and administration, decades before the Indo-Greek kingdoms actually formed."},
    {h:"Porus forges a lasting alliance",t:"Alexander reinstated Porus as a client king after defeat. In a world where this alliance held longer, a Greek-Indian buffer state in the Punjab could have altered the rise of the Maurya Empire itself."},
  ],
  "Battle of Panipat, 1761":[
    {h:"The Marathas hold the field",t:"Had the Maratha Confederacy decisively won the Third Battle of Panipat instead of suffering catastrophic losses, a Maratha-led pan-Indian polity might have pre-empted British expansion in the north by decades."},
    {h:"Afghan withdrawal comes earlier",t:"A swifter Maratha-Afghan peace could have preserved more of the Maratha army for the power vacuum after, potentially changing how the East India Company expanded in Bengal and the Deccan."},
  ],
  "Battle of Plassey, 1757":[
    {h:"Siraj ud-Daulah's generals stay loyal",t:"Without Mir Jafar's betrayal, the East India Company's small force likely loses to Bengal's army — delaying British territorial rule in India by a generation or more, and changing the whole trajectory of colonial expansion in South Asia."},
    {h:"A negotiated trade settlement instead of conquest",t:"Bengal could have remained a wealthy independent or tributary state trading with multiple European powers, rather than becoming the base for Company rule."},
  ],
  "1857 Rebellion":[
    {h:"The rebellion succeeds in the north",t:"A coordinated rebel victory across Delhi, Awadh, and Central India might have restored a weakened Mughal figurehead — though most historians think Company/Crown resources would still eventually prevail; the political map of princely loyalties would look very different."},
    {h:"Crown rule arrives without the rebellion",t:"Had reforms addressed sepoy grievances earlier, the Company might have transitioned to Crown rule gradually rather than through violent suppression, possibly softening some of the harshest colonial policies that followed."},
  ],
  "Partition of India, 1947":[
    {h:"A federal united India is negotiated instead",t:"Had the Cabinet Mission Plan's federal structure been accepted by all major parties, India might have remained a single state with strong provincial autonomy — avoiding Partition's mass displacement, though communal tensions would likely still have required careful management."},
    {h:"Partition happens later, with more planning",t:"A delayed, better-resourced transition with clearer boundary commissions and security arrangements might have substantially reduced (though probably not eliminated) the violence of 1947."},
  ],
  "Battle of Talikota, 1565":[
    {h:"Vijayanagara's confederacy holds together",t:"Had the Deccan sultanates not united against Vijayanagara, the empire's wealth and Hampi's grandeur might have persisted for generations longer, possibly altering the balance of power across the southern peninsula well into the Mughal era."},
    {h:"A negotiated truce instead of total defeat",t:"A partial settlement rather than the sack of Hampi could have preserved the city as a living capital rather than a ruin, changing how South Indian art and temple architecture developed afterward."},
  ],
  "Third Anglo-Mysore War, 1790–92":[
    {h:"Tipu Sultan secures French backing in time",t:"Had French reinforcements arrived before the war's conclusion, Mysore might have checked Company expansion in the south for decades, reshaping how British power consolidated across the peninsula."},
    {h:"The Triple Alliance fractures earlier",t:"If the Marathas and Hyderabad had not joined the British-led coalition against Mysore, Tipu Sultan's kingdom might have survived intact, altering the later Anglo-Mysore Wars entirely."},
  ],
  "Death of Aurangzeb, 1707":[
    {h:"A single strong successor avoids the war of succession",t:"The bitter succession struggle among Aurangzeb's sons drained Mughal treasuries and armies. A smoother transition might have given the empire another generation of central strength before regional powers like the Marathas and Sikhs broke away."},
    {h:"Aurangzeb's policies are reversed sooner",t:"Earlier reconciliation with Rajput and Maratha powers, rather than continued military pressure, might have preserved more of the empire's reach into the 18th century."},
  ],
  "Quit India Movement, 1942":[
    {h:"The British grant immediate dominion status",t:"Had London responded to Congress's wartime demand for self-rule rather than mass arrests, India's path to independence might have been negotiated years earlier — possibly with a different, less rushed Partition process."},
    {h:"The movement achieves a unified national strike",t:"Had repression not fractured the leadership so completely, a more sustained campaign might have forced earlier constitutional concessions rather than waiting for the war's end."},
  ],
  "Battle of Haldighati, 1576":[
    {h:"Maharana Pratap wins the field decisively",t:"Though the battle was tactically inconclusive and Pratap continued resisting from the hills, a clear Rajput victory might have slowed Mughal consolidation of Mewar for a generation, changing how Akbar's empire managed Rajasthan."},
    {h:"Akbar secures a negotiated submission instead",t:"Had Pratap accepted vassalage like other Rajput houses, Mewar might have kept more autonomy under Mughal overlordship rather than fighting on in exile, but Pratap's defiance became a lasting symbol of resistance that a quieter settlement would not have produced."},
  ],
  "Arab Conquest of Sindh, 712 CE":[
    {h:"The Sindh frontier holds against the Caliphate",t:"Had local rulers repelled Muhammad bin Qasim's campaign, the first sustained Muslim foothold in South Asia might have been delayed by centuries, potentially altering the entire later trajectory of Islamic dynasties in the subcontinent."},
    {h:"Sindh becomes a stable frontier province sooner",t:"A quicker, more settled integration of Sindh into the wider Islamic world could have made it an earlier hub of trade and scholarship between the Arab world and India, rather than a contested military frontier for generations."},
  ],
  "Mangal Pandey's Mutiny Fails to Spread, 1857":[
    {h:"Local containment prevents wider revolt",t:"Had British officers acted decisively to isolate the Barrackpore unrest, the chain of events leading to the Meerut mutiny six weeks later might never have gathered the same momentum — delaying any large-scale challenge to Company rule."},
    {h:"Sepoy grievances are addressed administratively",t:"Reform of the cartridge issue and broader religious sensitivities, handled early and visibly, might have defused tension well before it could escalate into the subcontinent-wide revolt that followed."},
  ],
  "Sino-Indian War, 1962":[
    {h:"India accepts an earlier diplomatic settlement",t:"Had border negotiations in the late 1950s produced a mutually acceptable line, the war's military humiliation might have been avoided entirely, sparing Nehru's final years and reshaping India's non-aligned foreign policy with more confidence intact."},
    {h:"Indian forces are better prepared logistically",t:"With improved high-altitude supply lines and earlier military modernization, a more even contest might have produced a negotiated rather than one-sided outcome, changing the speed of India's subsequent defense buildup."},
  ],
  "Krishnadevaraya Lives Another Twenty Years":[
    {h:"Vijayanagara's golden age extends",t:"Had Krishnadevaraya not died in 1529, his administrative reforms and Deccan campaigns might have consolidated Vijayanagara's dominance so thoroughly that the catastrophic defeat at Talikota in 1565 — three reigns later — may never have happened in the same way."},
    {h:"A stronger succession avoids later fragmentation",t:"The succession disputes that weakened Vijayanagara after his death might have been avoided with a longer reign and a clearer heir, potentially preserving Hampi as a living capital well into the 17th century."},
  ],
};
function initWhatIf(){
  const pickers=document.getElementById('whatifPickers');
  const result=document.getElementById('whatifResult');
  if(!pickers||!result)return;
  const keys=Object.keys(WHATIF_DATA);
  pickers.innerHTML=keys.map((k,i)=>`<button data-i="${i}" class="${i===0?'active':''}">${escH(k)}</button>`).join('');
  function show(i){
    pickers.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('active',j===i));
    result.innerHTML=WHATIF_DATA[keys[i]].map(b=>`<div class="whatif-branch"><h4>${escH(b.h)}</h4><p>${escH(b.t)}</p></div>`).join('')+
      `<p style="text-align:center;font-size:.72rem;color:var(--bone-d);margin-top:.4rem;">Speculative scenarios for reflection — not historical fact.</p>`;
  }
  pickers.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>show(+b.dataset.i)));
  show(0);
}

/* ---------- ORDER THE ERAS (drag builder game) ---------- */
function initBuilder(){
  const list=document.getElementById('builderList');
  const shuffleBtn=document.getElementById('builderShuffleBtn');
  const checkBtn=document.getElementById('builderCheckBtn');
  const result=document.getElementById('builderResult');
  if(!list||typeof EMPIRE_TIMELINE_DATA==='undefined')return;
  let items=[];
  function populate(){
    items=EMPIRE_TIMELINE_DATA.filter(d=>!/Republic of India/.test(d.name)).slice(0,8).sort(()=>Math.random()-0.5);
    list.innerHTML=items.map((d,i)=>`<li draggable="true" data-name="${escH(d.name)}">${escH(d.name)}<span style="color:var(--bone-d);font-size:.75rem">⠿ drag</span></li>`).join('');
    result.textContent='';
    attachDrag();
  }
  function attachDrag(){
    let dragEl=null;
    list.querySelectorAll('li').forEach(li=>{
      li.addEventListener('dragstart',()=>{ dragEl=li; li.classList.add('dragging'); });
      li.addEventListener('dragend',()=>{ li.classList.remove('dragging'); li.classList.remove('correct-pos','wrong-pos'); });
      li.addEventListener('dragover',(e)=>{
        e.preventDefault();
        const bounding=li.getBoundingClientRect();
        const offset=e.clientY-bounding.top-bounding.height/2;
        if(offset<0)li.parentNode.insertBefore(dragEl,li);
        else li.parentNode.insertBefore(dragEl,li.nextSibling);
      });
    });
  }
  shuffleBtn.addEventListener('click',populate);
  checkBtn.addEventListener('click',()=>{
    const order=[...list.querySelectorAll('li')].map(li=>li.dataset.name);
    const correctOrder=[...items].sort((a,b)=>a.from-b.from).map(d=>d.name);
    let right=0;
    list.querySelectorAll('li').forEach((li,i)=>{
      const ok=order[i]===correctOrder[i];
      li.classList.toggle('correct-pos',ok);
      li.classList.toggle('wrong-pos',!ok);
      if(ok)right++;
    });
    result.textContent=`${right} / ${order.length} in correct chronological position`;
    if(right===order.length)showToast('Perfect chronology! 🧩','🏆');
  });
  populate();
}

/* ---------- MINI STICKY SCRUBBER for overlays ---------- */
function injectMiniScrubber(containerEl,onJump){
  if(!containerEl||containerEl.querySelector('.mini-scrubber'))return;
  const bar=document.createElement('div');
  bar.className='mini-scrubber';
  bar.innerHTML=`<span>🕰</span><input type="range" min="-3000" max="2026" value="${typeof currentYear!=='undefined'?currentYear:0}"><span class="mini-year">Now</span>`;
  containerEl.insertBefore(bar,containerEl.firstChild);
  const range=bar.querySelector('input'); const yr=bar.querySelector('.mini-year');
  range.addEventListener('input',()=>{ yr.textContent=fmtYr(+range.value); });
  range.addEventListener('change',()=>{ if(typeof onJump==='function')onJump(+range.value); });
}
// Attach mini-scrubbers to Story Mode and Topic Hub overlays so users can jump eras without closing
const storyModeEl=document.getElementById('storyMode');
const hubEl=document.getElementById('topicHub');
[storyModeEl,hubEl].forEach(el=>{
  if(!el)return;
  const obs=new MutationObserver(()=>{
    if(el.classList.contains('active')){
      injectMiniScrubber(el.firstElementChild&&el.firstElementChild.nodeType===1?el:el,(y)=>{
        if(typeof commitYear==='function'){ closeStoryMode&&closeStoryMode(); closeTopicHub&&closeTopicHub();
          document.getElementById('timeline-sec')?.scrollIntoView({behavior:'smooth'});
          const tl=window.__bharatTimeline;
          if(tl){ tl.setYear(y); tl.positionNode(y); tl.commitYear(y,false); }
        }
      });
    }
  });
  obs.observe(el,{attributes:true,attributeFilter:['class']});
});

/* ---------- INIT ALL ---------- */
initCompare();
initFamilyTrees();
initMystery();
initWhatIf();
initBuilder();

/* ══════════════════════════════════════
   v3 — OCEAN OF KNOWLEDGE MODULES
   ══════════════════════════════════════ */

/* ── EXTENDED QUOTES LIBRARY (200+) ── */
let EXTENDED_QUOTES=[]; // populated lazily by fetchLazyData() the first time the Wisdom Band / quote ticker initializes

/* ── WISDOM BAND INIT ── */
function initWisdomBand(){
  function pickFrom(allQ){
    const picks=[];const seen=new Set();
    while(picks.length<Math.min(20,allQ.length)){
      const r=allQ[Math.floor(Math.random()*allQ.length)];
      if(!seen.has(r.q)){seen.add(r.q);picks.push(r);}
    }
    return picks;
  }
  let picks=pickFrom(QUOTES);
  let cur=0,timer=null,paused=false;
  const qEl=document.getElementById('wbQuote');
  const aEl=document.getElementById('wbAttr');
  const dotsEl=document.getElementById('wbDots');
  if(!qEl)return;
  function buildDots(){
    dotsEl.innerHTML=picks.map((_,i)=>`<span class="wb-dot${i===0?' active':''}" data-i="${i}"></span>`).join('');
    dotsEl.querySelectorAll('.wb-dot').forEach(d=>d.addEventListener('click',()=>jump(+d.dataset.i)));
  }
  buildDots();
  function show(i){
    qEl.classList.add('fade-out'); aEl.classList.add('fade-out');
    setTimeout(()=>{
      qEl.textContent=picks[i].q;
      aEl.textContent='— '+picks[i].a;
      qEl.classList.remove('fade-out'); qEl.classList.add('fade-in');
      aEl.classList.remove('fade-out'); aEl.classList.add('fade-in');
      dotsEl.querySelectorAll('.wb-dot').forEach((d,j)=>d.classList.toggle('active',j===i));
      setTimeout(()=>{qEl.classList.remove('fade-in');aEl.classList.remove('fade-in');},600);
    },350);
  }
  function jump(i){cur=i;show(cur);}
  function advance(){if(paused)return;cur=(cur+1)%picks.length;show(cur);}
  show(0);
  timer=setInterval(advance,6500);
  document.getElementById('wbPrev')?.addEventListener('click',()=>{cur=(cur-1+picks.length)%picks.length;show(cur);});
  document.getElementById('wbNext')?.addEventListener('click',()=>{cur=(cur+1)%picks.length;show(cur);});
  document.getElementById('wisdomBand')?.addEventListener('mouseenter',()=>paused=true);
  document.getElementById('wisdomBand')?.addEventListener('mouseleave',()=>paused=false);
  // quietly enrich the pool with the full quote library once it loads, without disrupting
  // whatever quote is currently being shown
  fetchLazyData('EXTENDED_QUOTES','data-extended-quotes',[]).then(extra=>{
    if(extra.length){
      EXTENDED_QUOTES=extra;
      picks=pickFrom([...QUOTES,...EXTENDED_QUOTES]);
      buildDots();
    }
  });
}

/* ── QUOTE TICKER INIT ── */
function initQuoteTicker(){
  const track=document.getElementById('quoteTickerTrack');
  if(!track)return;
  function render(pool){
    const html=pool.map(p=>`<span class="qt-item"><span class="qt-sep">❖</span>${escH(p.q)}<span class="qt-auth">— ${escH(p.a)}</span></span>`).join('');
    track.innerHTML=html+html; // duplicate for loop
  }
  render([...QUOTES].sort(()=>Math.random()-.5).slice(0,30));
  fetchLazyData('EXTENDED_QUOTES','data-extended-quotes',[]).then(extra=>{
    if(extra.length){
      EXTENDED_QUOTES=extra;
      render([...QUOTES,...EXTENDED_QUOTES].sort(()=>Math.random()-.5).slice(0,30));
    }
  });
}

/* ── PHILOSOPHER DATA ── */
const PHILOSOPHERS=[
  {name:"Adi Shankaracharya",dates:"788–820 CE",era:"Medieval Hindu",bio:"At 32 he walked the entirety of India barefoot, debating scholars, and consolidated Advaita Vedanta — the philosophy that ultimate reality is one, undivided consciousness. He revived a Hinduism in decline and established four mathas at the four corners of the subcontinent.",quote:"Brahma Satyam Jagan Mithya — Brahman is the only truth, the world is illusion.",src:"Vivekachudamani",tags:["Advaita","Vedanta","Philosophy","Sanskrit"],accent:"#DFA840"},
  {name:"Nagarjuna",dates:"c. 150–250 CE",era:"Buddhist Philosopher",bio:"The founder of the Madhyamaka school of Buddhist philosophy, Nagarjuna argued that all phenomena are empty (shunyata) of inherent existence. His Mulamadhyamakakarika remains one of the most analyzed philosophical texts in history — debated by Tibetan, Chinese and Japanese scholars for 1,800 years.",quote:"Everything exists — that is one extreme. Nothing exists — that is another. The middle way is the teaching of the Tathagata.",src:"Mulamadhyamakakarika 15.10",tags:["Buddhism","Madhyamaka","Shunyata","Logic"],accent:"#9B7BE0"},
  {name:"Chanakya (Kautilya)",dates:"c. 375–283 BCE",era:"Mauryan Era",bio:"Prime minister to Chandragupta Maurya and the author of the Arthashastra — the world's most sophisticated ancient manual on statecraft, economics, military strategy, and diplomacy. His system anticipated Machiavelli by 1,800 years. He built the first pan-Indian empire from scratch.",quote:"The king shall consider as good not what pleases himself but what pleases his subjects.",src:"Arthashastra 1.19.34",tags:["Political Philosophy","Arthashastra","Strategy","Economics"],accent:"#E05C42"},
  {name:"Patanjali",dates:"c. 150 BCE",era:"Classical",bio:"Compiler of the Yoga Sutras — 196 aphorisms that define the 8-limbed path of yoga. His framework organized centuries of existing yogic practice into a coherent system that remains the foundational text of classical yoga. His Mahabhashya also revolutionized Sanskrit grammar.",quote:"Yoga is the cessation of the fluctuations of the mind.",src:"Yoga Sutras 1.2",tags:["Yoga","Sanskrit","Samadhi","Grammar"],accent:"#2EC4B6"},
  {name:"Ramanujacharya",dates:"1017–1137 CE",era:"Medieval South India",bio:"Lived to age 120 according to tradition and spent his life arguing against Shankara's pure non-dualism. His Vishishtadvaita philosophy — qualified non-dualism — made devotion (bhakti) philosophically rigorous. His influence on the Bhakti movement that swept medieval India cannot be overstated.",quote:"God is not a concept — He is a reality that transforms the devotee who approaches Him with love.",src:"Sri Bhashya (commentary on Brahma Sutras)",tags:["Bhakti","Vishishtadvaita","Vaishnavism","South India"],accent:"#DFA840"},
  {name:"Kabir",dates:"1440–1518 CE",era:"Bhakti Movement",bio:"Born to a Muslim weaving family, possibly adopted, claimed by both Hindus and Muslims (and neither). His dohas (couplets) attacked caste, religious hypocrisy, and ritual formalism with devastating wit. His followers — the Kabir Panth — still number in the millions.",quote:"I have been thinking of the difference between water and the waves on it. Rising, water's still water, falling back, it is water — will you give me a hint how to tell them apart?",src:"Kabir Doha",tags:["Bhakti","Sufi","Poetry","Doha","Reform"],accent:"#9B7BE0"},
  {name:"Aryabhata",dates:"476–550 CE",era:"Gupta Golden Age",bio:"Born in Kusumapura (modern Patna), he wrote the Aryabhatiya at age 23. He calculated the circumference of the Earth to within 1% accuracy, proposed that the Earth rotates on its axis, and calculated pi to 4 decimal places — all over a thousand years before Copernicus.",quote:"Just as a man in a boat moving forward sees stationary objects as moving backward, so the stars appear to move westward from Lanka.",src:"Aryabhatiya, Golapada 9",tags:["Mathematics","Astronomy","Zero","Gupta"],accent:"#2EC4B6"},
  {name:"Mirabai",dates:"1498–1547 CE",era:"Bhakti Movement",bio:"Rajput princess, mystic poet, and devotee of Krishna who defied every social norm of her era. Abandoned her royal household, refused to observe purdah, sat with saints and singers considered below her caste, and composed over 1,300 bhajans still sung across India today.",quote:"I have loved the dark one since before I can remember, and it has become my life.",src:"Mirabai, Bhajan 24",tags:["Bhakti","Poetry","Women","Rajput","Krishna"],accent:"#E05C42"},
  {name:"Gautama Buddha",dates:"c. 563–483 BCE",era:"Founder, Buddhism",bio:"Born Siddhartha Gautama in Lumbini, he renounced a princely life at 29 to seek the end of suffering. After six years of asceticism he attained enlightenment under the Bodhi tree at Bodh Gaya, formulating the Four Noble Truths and the Eightfold Path — a philosophy that would spread from India to dominate the spiritual life of half of Asia.",quote:"All conditioned things are impermanent. Work out your own salvation with diligence.",src:"Mahaparinibbana Sutta",tags:["Buddhism","Ethics","Middle Way","Dharma"],accent:"#2EC4B6"},
  {name:"Mahavira",dates:"c. 599–527 BCE",era:"Founder, Jainism",bio:"24th Tirthankara of Jainism, born a Kshatriya prince who renounced wealth at 30 for twelve years of extreme asceticism. He systematized ahimsa (non-violence), anekantavada (many-sidedness of truth), and aparigraha (non-possession) — ideas that would echo 2,500 years later in Gandhi's satyagraha.",quote:"Non-violence and kindness to living beings is kindness to oneself.",src:"Acharanga Sutra",tags:["Jainism","Ahimsa","Asceticism","Anekantavada"],accent:"#7A5C22"},
  {name:"Guru Nanak",dates:"1469–1539 CE",era:"Founder, Sikhism",bio:"Founder of Sikhism, born in Talwandi (now Nankana Sahib, Pakistan). Rejected caste, idol worship, and ritualism in favor of one formless God, equality of all humans, and the dignity of honest labour (kirat karo) and sharing (vand chhako). Undertook long udasis (missionary journeys) across India, Tibet, and Arabia.",quote:"There is but One God, His name is Truth, He is the Creator.",src:"Mul Mantar, Guru Granth Sahib",tags:["Sikhism","Equality","Monotheism","Reform"],accent:"#DFA840"},
  {name:"Basava",dates:"1131–1196 CE",era:"Lingayat Reform, Karnataka",bio:"Founder of the Lingayat movement and chief minister at the Kalachuri court of Kalyana. Pioneered the Anubhava Mantapa — an early assembly for open philosophical and social debate where people of all castes, including women, could speak. Rejected caste hierarchy, idol worship, and Brahminical ritualism outright.",quote:"Work is worship. The hands that labour are the hands that pray.",src:"Vachana (Basavanna)",tags:["Lingayat","Social Reform","Vachana","Karnataka"],accent:"#9B7BE0"},
  {name:"Swami Vivekananda",dates:"1863–1902 CE",era:"Modern Hindu Renaissance",bio:"Disciple of Sri Ramakrishna who electrified the 1893 Parliament of Religions in Chicago with his opening words 'Sisters and brothers of America,' introducing Vedanta and Yoga to the West at scale. Founded the Ramakrishna Mission, fusing spiritual practice with social service, and reignited Indian self-confidence during colonial rule.",quote:"Arise, awake, and stop not till the goal is reached.",src:"Complete Works, Vol. 1",tags:["Vedanta","Modern Reform","Yoga","Nationalism"],accent:"#E05C42"},
  {name:"Madhvacharya",dates:"1238–1317 CE",era:"Medieval South India",bio:"Founder of Dvaita Vedanta — the philosophy of strict dualism between the individual soul and a personal, supreme God. Wrote prolifically across logic, scripture commentary and theology, building the third great pillar of Vedantic thought alongside Shankara's Advaita and Ramanuja's Vishishtadvaita.",quote:"The Supreme is forever distinct from the soul; to know this distinction truly is liberation.",src:"Anuvyakhyana",tags:["Dvaita","Vedanta","Dualism","Karnataka"],accent:"#2EC4B6"},
  {name:"Tulsidas",dates:"c.1511–1623 CE",era:"Bhakti Movement",bio:"Author of the Ramcharitmanas, a retelling of the Ramayana in Awadhi that became — and remains — the single most widely read and performed religious text in North India, recited at Ramlila festivals every autumn for over four centuries.",quote:"As is faith, so is the deed; as is the deed, so is the fruit.",src:"Ramcharitmanas, Uttar Kanda",tags:["Bhakti","Ramayana","Awadhi","Poetry"],accent:"#DFA840"},
  {name:"Akka Mahadevi",dates:"c.1130–1160 CE",era:"Lingayat / Vachana Tradition",bio:"A 12th-century Kannada mystic poet who walked away from an arranged marriage and convention itself, wandering as a wandering ascetic devoted to Shiva. Her vachanas (free-verse devotional poems) are landmarks of early Kannada literature and among the boldest expressions of female spiritual autonomy in medieval India.",quote:"Why do I need this dress and bodice? You cover and adorn me with light — why do I need a mortal husband?",src:"Vachana of Akka Mahadevi",tags:["Lingayat","Vachana","Women","Karnataka"],accent:"#9B7BE0"},
  {name:"Sant Tukaram",dates:"1608–1650 CE",era:"Bhakti Movement, Maharashtra",bio:"A Maratha grocer-turned-saint-poet whose abhangs (devotional verses) to Vithoba of Pandharpur made him one of the most beloved figures of the Varkari tradition. His plainspoken Marathi verse reached ordinary peasants and traders directly, bypassing Sanskrit's elite gatekeeping entirely.",quote:"What good is a religion that does not teach us to be human towards other human beings?",src:"Tukaram Gatha",tags:["Bhakti","Varkari","Marathi","Abhang"],accent:"#E05C42"},
  {name:"Charvaka (Ajita Kesakambali)",dates:"c.6th century BCE",era:"Ancient Materialist School",bio:"The Charvaka or Lokayata school — among the world's earliest recorded materialist philosophies — denied the soul, an afterlife, and the authority of the Vedas, holding that only direct sense-perception counted as valid knowledge. Known mainly through the hostile summaries of rival schools, since almost none of its original texts survive.",quote:"There is no other world than this; there is no heaven and no hell.",src:"Quoted via Sarvadarshanasangraha (rival summary)",tags:["Materialism","Skepticism","Lokayata","Ancient"],accent:"#7A5C22"},
  {name:"Andal",dates:"c.8th–9th century CE",era:"Bhakti Movement, Tamil Vaishnavism",bio:"The only woman among the twelve Tamil Alvar saints, Andal composed the Tiruppavai and Nachiyar Tirumozhi — passionate devotional poems addressed to Vishnu as a divine bridegroom. Tradition holds she was found as an infant in a basil garden and is worshipped today as an incarnation of the goddess Bhumi.",quote:"I have made a garland fit for you, O Lord, weaving it with my own hands and my own heart.",src:"Tiruppavai",tags:["Bhakti","Vaishnavism","Tamil","Women"],accent:"#2EC4B6"},
  {name:"Raja Ram Mohan Roy",dates:"1772–1833 CE",era:"Bengal Renaissance",bio:"Often called the 'Father of the Indian Renaissance,' Roy founded the Brahmo Samaj to reform Hindu practice along rationalist, monotheistic lines and campaigned relentlessly — successfully — for the legal abolition of sati in 1829, one of colonial India's first major social-reform victories.",quote:"The present system of Hindu worship is not calculated to promote their political interest.",src:"Letter to Lord Amherst, 1823",tags:["Brahmo Samaj","Reform","Bengal Renaissance","Rationalism"],accent:"#DFA840"},
  {name:"Swami Dayananda Saraswati",dates:"1824–1883 CE",era:"Arya Samaj Reform Movement",bio:"Founder of the Arya Samaj in 1875, he called for a return to the authority of the Vedas alone, rejecting idol worship, caste by birth, and child marriage. His movement became a major engine of Hindu reform, education (the DAV school network), and early nationalist sentiment in Punjab and North India.",quote:"Make this world, which is full of misery due to ignorance, happy through knowledge.",src:"Satyarth Prakash",tags:["Arya Samaj","Vedic Reform","Education","Punjab"],accent:"#E05C42"},
  {name:"Sri Aurobindo",dates:"1872–1950 CE",era:"Modern Synthesis, Integral Yoga",bio:"A Cambridge-educated revolutionary turned mystic, Aurobindo moved from radical anti-colonial politics to founding an ashram in Pondicherry and developing 'Integral Yoga' — a synthesis of Vedanta, evolutionary philosophy, and spiritual practice aimed at the transformation of consciousness itself.",quote:"All life is yoga.",src:"The Synthesis of Yoga",tags:["Integral Yoga","Synthesis","Pondicherry","Modern"],accent:"#9B7BE0"},
  {name:"Srimanta Sankardev",dates:"1449–1568 CE",era:"Bhakti Movement, Assam Neo-Vaishnavism",bio:"A polymath saint, poet, playwright and social reformer who founded the Ekasarana Dharma — devotion to a single god, Krishna, free of caste hierarchy and elaborate ritual. His Naamghars (prayer halls) and Sattras (monasteries) reshaped Assamese society, and his plays and devotional songs remain foundational to Assamese culture today.",quote:"One God, one devotion, one path — none other is needed.",src:"Kirtan Ghosha",tags:["Neo-Vaishnavism","Assam","Bhakti","Social Reform"],accent:"#2EC4B6"},
  {name:"Ramana Maharshi",dates:"1879–1950 CE",era:"Modern Advaita",bio:"A largely silent sage of Tiruvannamalai whose central teaching — self-inquiry through the question 'Who am I?' — attracted seekers from across the world, including Western philosophers and scientists, to his ashram at the foot of Arunachala hill. He wrote almost nothing himself; his teaching survives mainly through disciples' transcriptions of conversations.",quote:"Your own Self-realization is the greatest service you can render the world.",src:"Talks with Sri Ramana Maharshi",tags:["Advaita","Self-Inquiry","Modern","Tamil Nadu"],accent:"#DFA840"},
  {name:"Guru Gobind Singh",dates:"1666–1708 CE",era:"Sikhism, Tenth Guru",bio:"The tenth and final human Guru of Sikhism, who founded the Khalsa order in 1699, giving Sikhs a distinct martial and spiritual identity to resist persecution. He also declared the Guru Granth Sahib the eternal, living Guru of Sikhism after his death, ending the line of human Gurus permanently.",quote:"Recognize all humankind as one.",src:"Akal Ustat",tags:["Sikhism","Khalsa","Punjab","Reform"],accent:"#E05C42"},
  {name:"Swaminarayan",dates:"1781–1830 CE",era:"Bhakti Reform, Gujarat",bio:"Founder of the Swaminarayan Sampraday, a Vaishnava reform movement that campaigned against practices like sati, infanticide, and animal sacrifice while organizing one of India's most extensive networks of temples, social service institutions and educational trusts — a network that continues to expand globally today.",quote:"Where there is true love for God, there is no place for vice.",src:"Shikshapatri",tags:["Vaishnavism","Social Reform","Gujarat","Modern Institution-Building"],accent:"#9B7BE0"},
];

/* ── INIT PHILOSOPHER CARDS ── */
function initPhilosopherCards(){
  const grid=document.getElementById('philGrid');
  if(!grid)return;
  grid.innerHTML=PHILOSOPHERS.map(p=>`
    <div class="phil-card" style="--pc-accent:${p.accent}">
      <div class="phil-era-badge">${escH(p.era)}</div>
      <div class="phil-name">${escH(p.name)}</div>
      <div class="phil-dates">${escH(p.dates)}</div>
      <div class="phil-bio">${escH(p.bio)}</div>
      <div class="phil-quote-pull">${escH(p.quote)}</div>
      <div class="phil-quote-src">— ${escH(p.src)}</div>
      <div class="phil-domain-tags">${p.tags.map(t=>`<span class="phil-tag">${escH(t)}</span>`).join('')}</div>
    </div>
  `).join('');
}

/* ── WOMEN OF INDIA DATA ── */
const WOMEN_HISTORY=[
  {name:"Rani Lakshmibai",dates:"1828–1858",role:"Queen & Warrior",bio:"Queen of Jhansi and the most iconic figure of the 1857 Revolt. She took up arms against the British after the annexation of her kingdom and died on the battlefield at 29, sword in hand, never surrendering her city.",quote:"I shall not surrender my Jhansi.",accent:"#E05C42"},
  {name:"Ahilyabai Holkar",dates:"1725–1795",role:"Empress & Administrator",bio:"Holkar queen who ruled Malwa for 30 years with extraordinary competence. She commissioned temples, dharmashalas, and wells across the subcontinent — from Varanasi to Rameshwaram. James Mill called her 'one of the purest and most exemplary rulers that ever lived.'",quote:"Justice is the only real wealth. A kingdom that loses justice loses everything.",accent:"#DFA840"},
  {name:"Razia Sultana",dates:"1205–1240",role:"Delhi Sultanate Empress",bio:"The first and only woman to rule the Delhi Sultanate, appointed by her father Iltutmish over her brothers because 'she is more worthy.' She refused purdah, held open court, and led armies — before being deposed by a court that could not accept her.",quote:"I am sultan. I rule by the sword, not by gender.",accent:"#9B7BE0"},
  {name:"Sarojini Naidu",dates:"1879–1949",role:"Poet & Freedom Fighter",bio:"Called the 'Nightingale of India,' she was the first Indian woman to become President of the Indian National Congress (1925) and the first woman governor of an Indian state (UP, 1947). Her English poetry was admired by Edmund Gosse and published in London.",quote:"We want deeper sincerity of motive, a greater courage in speech and earnestness in action.",accent:"#2EC4B6"},
  {name:"Mirabai",dates:"1498–1547",role:"Mystic Poet & Saint",bio:"Rajput princess who abandoned royal life for devotion to Krishna. Composed over 1,300 bhajans in Braj Bhasha and Rajasthani, defying caste norms, social convention, and attempts on her life. Her poems remain India's most widely sung devotional literature.",quote:"I have loved the dark one since before I can remember, and it has become my life.",accent:"#E05C42"},
  {name:"Chand Bibi",dates:"1550–1599",role:"Regent & Defender",bio:"Regent of both Ahmednagar and Bijapur, she famously defended Ahmednagar against Akbar's vastly superior Mughal forces in 1595 — personally directing the defense from the battlements. She was eventually killed by her own troops when she began negotiating.",quote:"A woman who does not know how to die does not know how to live.",accent:"#DFA840"},
  {name:"Kasturba Gandhi",dates:"1869–1944",role:"Freedom Fighter",bio:"Wife of Mahatma Gandhi and a determined activist in her own right. Participated in satyagraha campaigns in South Africa and India, was imprisoned repeatedly, and maintained her own moral compass distinct from her husband's. She died in British detention in 1944.",quote:"I am not the satellite of any man, not even the great Mahatma.",accent:"#9B7BE0"},
  {name:"Kittur Rani Chennamma",dates:"1778–1829",role:"Queen & Rebel",bio:"Queen of Kittur (Karnataka) who rebelled against the British doctrine of lapse in 1824 — 33 years before the 1857 revolt. She defeated a British force in battle, captured a commissioner, and was only overcome in the second attack. She died imprisoned at Bailhongal.",quote:"I am the queen of Kittur. My land is not for the taking.",accent:"#E05C42"},
  {name:"Begum Hazrat Mahal",dates:"c.1820–1879",role:"Begum & Rebel Leader",bio:"Begum of Awadh who took charge of the resistance at Lucknow during the 1857 Revolt after her husband was exiled, placing her young son on the throne and personally directing military operations against the British. She refused all offers of pension and pardon, fleeing to Nepal and dying in exile rather than submit.",quote:"I will never bow before those who took my kingdom by deceit.",accent:"#DFA840"},
  {name:"Velu Nachiyar",dates:"1730–1796",role:"Queen of Sivaganga",bio:"Often called India's first queen to fight the British, decades before 1857. After her husband was killed by the British and their allies, she raised an army with the help of Hyder Ali, formed a female suicide squad called the 'Udaiyaal' commandos, and reclaimed her kingdom in 1780.",quote:"A throne lost to betrayal must be reclaimed by fire.",accent:"#9B7BE0"},
  {name:"Savitribai Phule",dates:"1831–1897",role:"Educator & Social Reformer",bio:"India's first female teacher in the modern sense, she co-founded one of the country's earliest schools for girls in 1848 with her husband Jyotirao Phule, enduring stones and dung thrown at her on her way to class. She also opened a care home for pregnant rape survivors and widows, and died nursing plague patients.",quote:"Go, get education. Be self-reliant, be industrious. Work, gather wisdom and riches.",accent:"#2EC4B6"},
  {name:"Rani Abbakka Chowta",dates:"16th century",role:"Queen of Ullal",bio:"Tuluva queen of the coastal kingdom of Ullal who fought off repeated Portuguese invasions in the 1550s–70s, decades before the more famous resistance struggles of the north. She used guerrilla tactics and alliances across religious lines (with the Bijapur Sultanate and local Muslim sailors) to repel one of the most powerful colonial navies of the age.",quote:"The sea I guard does not bow to foreign flags.",accent:"#E05C42"},
  {name:"Gulab Kaur",dates:"1890–1941",role:"Revolutionary, Ghadar Movement",bio:"A Punjabi emigrant to the Philippines who joined the Ghadar Party, gave up her own emigration papers to help a fellow revolutionary return to India, and organized armed resistance cells against British rule across Punjab — one of the few women at the center of the transnational Ghadar conspiracy.",quote:"Freedom is not given. It is taken, person by person.",accent:"#DFA840"},
  {name:"Onake Obavva",dates:"d. 1779",role:"Folk Heroine of Chitradurga",bio:"A guard's wife at Chitradurga Fort in Karnataka who, by local tradition, discovered Hyder Ali's soldiers infiltrating through a narrow rock crevice while her husband was away and held the gap alone, striking down intruder after intruder with nothing but a wooden grain-pestle. The crevice — Onake Obavvana Kindi — still bears her name.",quote:"The gap in the wall was mine to hold, and I held it.",accent:"#9B7BE0"},
  {name:"Rani Durgavati",dates:"1524–1564",role:"Queen of Gondwana",bio:"Widowed queen of Garha-Katanga (in present-day Madhya Pradesh) who personally led her army against repeated invasions, including the forces of Akbar's general Asaf Khan. Wounded by two arrows in her final battle in 1564, she chose to stab herself with her own dagger rather than be captured.",quote:"A queen who is captured has already lost her kingdom twice over.",accent:"#E05C42"},
  {name:"Matangini Hazra",dates:"1869–1942",role:"Freedom Fighter",bio:"A widowed peasant woman from Midnapore who became a fearless Congress activist in her sixties, leading salt marches and picket lines. Shot three times by police while leading a procession to hoist the Indian flag during the Quit India Movement, she died still holding the flag aloft, chanting 'Vande Mataram.'",quote:"I will die, but I will not let the flag fall.",accent:"#2EC4B6"},
  {name:"Aruna Asaf Ali",dates:"1909–1996",role:"Freedom Fighter, 'Grand Old Lady of the Independence Movement'",bio:"Hoisted the Indian flag at Gowalia Tank Maidan in Bombay on 9 August 1942, the day after the Quit India call, while underground and wanted by police — an act that turned her into a legend of the movement almost overnight. Lived underground for years evading arrest before resurfacing after Independence.",quote:"Freedom is never granted; it has to be seized.",accent:"#DFA840"},
  {name:"Pandita Ramabai",dates:"1858–1922",role:"Scholar & Social Reformer",bio:"A Sanskrit scholar so formidable that the University of Calcutta awarded her the titles 'Pandita' and 'Sarasvati' in 1878, she went on to found schools and shelters for widows and orphaned girls across Maharashtra, and translated the Bible into Marathi — one of colonial India's most relentless advocates for women's education.",quote:"Educate a woman and you educate a family; ignore her and you condemn a generation.",accent:"#9B7BE0"},
  {name:"Subhadra Kumari Chauhan",dates:"1904–1948",role:"Poet & Freedom Fighter",bio:"The first woman from Madhya Pradesh to be imprisoned for the freedom movement, she is best remembered for her Hindi poem 'Jhansi ki Rani,' whose refrain — 'Khoob ladi mardani woh to Jhansi wali Rani thi' — turned Rani Lakshmibai's story into a verse recited in classrooms across India for generations.",quote:"Khoob ladi mardani woh to Jhansi wali Rani thi — she fought bravely like a man, she was the Queen of Jhansi.",accent:"#E05C42"},
  {name:"Bhikaji Cama",dates:"1861–1936",role:"Revolutionary in Exile",bio:"Exiled to Europe for her revolutionary activities, Madame Cama unfurled what is considered an early version of the Indian flag at an international socialist conference in Stuttgart in 1907 — one of the first public assertions of Indian sovereignty on foreign soil, decades before Independence.",quote:"This flag is of Indian Independence. Behold, it is born already.",accent:"#2EC4B6"},
  {name:"Captain Lakshmi Sahgal",dates:"1914–2012",role:"INA Officer, Rani of Jhansi Regiment",bio:"A physician who became commander of the all-women Rani of Jhansi Regiment of Subhas Chandra Bose's Indian National Army — among the first organized women's combat regiments in modern Asian history. She continued practicing medicine and political activism well into her nineties.",quote:"We were not auxiliary. We were soldiers, and we meant to fight.",accent:"#DFA840"},
  {name:"Naiki Devi",dates:"12th century CE",role:"Regent & Military Commander, Chaulukya Dynasty",bio:"Regent of the Chaulukya (Solanki) kingdom of Gujarat who personally commanded her army at the Battle of Kasahrada in 1178, decisively repelling an invasion led by Muhammad of Ghor decades before his eventual conquests in North India — a victory that delayed the Sultanate's westward expansion by a generation.",quote:"My son's throne will not fall while I stand to defend it.",accent:"#9B7BE0"},
  {name:"Tarabai Bhonsle",dates:"1675–1761",role:"Maratha Regent & Military Strategist",bio:"Daughter-in-law of Shivaji, Tarabai took command of the Maratha state after her husband Rajaram's death in 1700, personally directing military campaigns against Aurangzeb's Mughal armies during the empire's most precarious years. Her regency held the Maratha confederacy together when it could easily have collapsed.",quote:"A kingdom is not lost while one of its blood still commands its armies.",accent:"#E05C42"},
  {name:"Avantibai Lodhi",dates:"1831–1858",role:"Queen of Ramgarh, 1857 Revolt",bio:"Queen-regent of Ramgarh in present-day Madhya Pradesh, Avantibai raised an army of 4,000 and used guerrilla tactics against British forces during the 1857 Revolt, defeating a Company detachment at Khairi. Cornered after later defeats, she took her own life rather than be captured.",quote:"Tighten your waist to protect the motherland, or sit at home in bangles.",accent:"#2EC4B6"},
  {name:"Jhalkari Bai",dates:"1830–1858",role:"Soldier of the Durga Dal, Siege of Jhansi",bio:"A soldier in Rani Lakshmibai's women's regiment who, during the climactic siege of Jhansi, disguised herself as the Rani and fought on the front lines under that identity — buying the real queen crucial time to escape the fort safely. She is remembered today as a symbol of ordinary courage within the 1857 Revolt.",quote:"Let them believe the queen still stands here, while she rides free.",accent:"#DFA840"},
  {name:"Sucheta Kriplani",dates:"1908–1974",role:"Freedom Fighter & First Woman Chief Minister",bio:"A Constituent Assembly member who sang Vande Mataram as the Indian flag was hoisted at midnight on 15 August 1947, Kriplani later became India's first woman Chief Minister, leading Uttar Pradesh from 1963 to 1967 — a pioneering bridge between the freedom movement and post-Independence governance.",quote:"The torch passed from the struggle for freedom to the struggle for governance.",accent:"#7A5C22"},
  {name:"Kuyili",dates:"d. 1780",role:"Commander, Sivaganga Army",bio:"A trusted commander under Rani Velu Nachiyar who, during the queen's campaign to reclaim Sivaganga from the British-backed Nawab, doused herself in oil and set herself alight to infiltrate and destroy an enemy ammunition depot — an act often cited as among history's earliest recorded human bomb attacks, predating the term itself by two centuries.",quote:"My body was the last weapon left to give.",accent:"#9B7BE0"},
];

/* ── Reusable "Search More" tile builder ──
   Appends a dashed CTA tile to any container that, on click, reveals an inline
   text input wired into the same selectMode/runQuery pipeline as every other
   search on the site. Used by Women, Battles, Military Operations and Science
   grids so none of those lists ever reads as a hard ceiling. */
function buildSearchMoreTile(container,{label="Search More",hint="Looking for someone or something not listed above? Search the full Chronicle.",placeholder="Type a name, event, or topic…",extraClass=""}={}){
  const el=document.createElement('div');
  el.className='search-more-tile'+(extraClass?' '+extraClass:'');
  el.innerHTML=`
    <div class="mm-cta">
      <div class="mm-icon"><svg viewBox="0 0 52 52" fill="none"><circle cx="22" cy="22" r="14" stroke="currentColor" stroke-width="2.4"/><line x1="32" y1="32" x2="45" y2="45" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><line x1="17" y1="22" x2="27" y2="22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><line x1="22" y1="17" x2="22" y2="27" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></div>
      <h3>${escH(label)}</h3>
      <p>${escH(hint)}</p>
    </div>
    <div class="mon-search-box">
      <input type="text" placeholder="${escH(placeholder)}">
      <button type="button">Reveal</button>
      <span class="mon-search-hint">Searches the same archive as the rest of the site</span>
    </div>`;
  container.appendChild(el);
  const cta=el.querySelector('.mm-cta');
  const box=el.querySelector('.mon-search-box');
  const input=el.querySelector('input');
  const go=el.querySelector('button');
  function reveal(){cta.style.display='none';box.classList.add('active');input.focus();}
  function fire(){
    const val=(input.value||'').trim();
    if(!val)return;
    selectMode('topic');
    if(typeof queryInput!=='undefined')queryInput.value=val;
    document.getElementById('gateway-sec')?.scrollIntoView({behavior:'smooth',block:'start'});
    setTimeout(()=>runQuery(val),350);
  }
  el.addEventListener('click',()=>{ if(!box.classList.contains('active')) reveal(); });
  input.addEventListener('click',e=>e.stopPropagation());
  input.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.stopPropagation(); fire(); } });
  go.addEventListener('click',e=>{ e.stopPropagation(); fire(); });
  return el;
}

function initWomenGrid(){
  const grid=document.getElementById('womenGrid');
  if(!grid)return;
  grid.innerHTML=WOMEN_HISTORY.map(w=>`
    <div class="woman-card">
      <div class="wc-role">${escH(w.role)}</div>
      <div class="wc-name">${escH(w.name)}</div>
      <div class="wc-dates">${escH(w.dates)}</div>
      <div class="wc-bio">${escH(w.bio)}</div>
      <div class="wc-quote" style="border-left-color:${w.accent}">${escH(w.quote)}</div>
    </div>
  `).join('');
  buildSearchMoreTile(grid,{label:"Search More",hint:"Looking for a woman from history not featured here? Search the full Chronicle.",placeholder:"e.g. Rani Lakshmibai, Sarojini Naidu…"});
}

/* ── BATTLES DATA ── */
const BATTLES=[
  {yr:"c.1400 BCE",period:"Rigvedic",name:"Battle of the Ten Kings (Dasarajna)",sig:"The ten-king confederacy's loss to Sudas on the Ravi river reshaped tribal power in the Punjab and is recorded in the Rigveda — making it one of the first battles ever described in world literature.",outcome:"decisive"},
  {yr:"326 BCE",period:"Ancient",name:"Battle of the Hydaspes",sig:"Alexander the Great defeated Porus on the Jhelum river, but so impressed was he by Porus's valor that he restored his kingdom. Alexander's troops mutinied here and turned back — India was the wall that stopped the greatest conqueror of the ancient world.",outcome:"stalemate"},
  {yr:"261 BCE",period:"Mauryan",name:"Kalinga War",sig:"The bloodiest campaign of Ashoka's reign — 100,000 killed, 150,000 deported. The sight of the carnage converted Ashoka to Buddhism and non-violence, and transformed him into history's most unusual emperor: a conqueror who renounced conquest.",outcome:"decisive"},
  {yr:"712 CE",period:"Early Medieval",name:"Conquest of Sindh",sig:"Muhammad bin Qasim's victory at the Battle of Aror opened the first sustained Arab foothold on the subcontinent. The encounter between Islamic and Hindu civilizations that followed would define India's next 1,300 years.",outcome:"decisive"},
  {yr:"1191 CE",period:"Delhi Sultanate",name:"First Battle of Tarain",sig:"Prithviraj Chauhan's dramatic victory over Muhammad of Ghor — one of the last great Rajput triumphs before the medieval Islamic conquest of India reshaped the north.",outcome:"decisive"},
  {yr:"1192 CE",period:"Delhi Sultanate",name:"Second Battle of Tarain",sig:"Muhammad of Ghor's revenge. Prithviraj's defeat and death ended the last major Rajput power of the north and inaugurated the Delhi Sultanate. The next 600 years of Indian history flows from this single afternoon.",outcome:"decisive"},
  {yr:"1398 CE",period:"Delhi Sultanate",name:"Timur's Sack of Delhi",sig:"Timur (Tamerlane) left Delhi so devastated that India's political geography did not recover for a generation. The Delhi Sultanate never fully regained its power — creating the vacuum that the Lodis, and eventually the Mughals, would fill.",outcome:"decisive"},
  {yr:"1526 CE",period:"Mughal",name:"First Battle of Panipat",sig:"Babur's artillery against Ibrahim Lodi's war elephants. Babur's innovative gunpowder tactics — the tulughma flanking maneuver combined with matchlock guns — obliterated a numerically superior army and founded the Mughal Empire.",outcome:"decisive"},
  {yr:"1527 CE",period:"Mughal",name:"Battle of Khanwa",sig:"Babur defeated the Rajput confederacy under Rana Sanga, who had hoped to use the Mughals to expel the Lodis and then expel the Mughals. Khanwa, more than Panipat, secured Mughal power in India.",outcome:"decisive"},
  {yr:"1556 CE",period:"Mughal",name:"Second Battle of Panipat",sig:"Hemu, the Hindu general commanding the Suri forces, was on the verge of winning when an arrow struck him in the eye. His army routed, Akbar's regency was secured, and the Mughal Empire's great century began.",outcome:"decisive"},
  {yr:"1565 CE",period:"Vijayanagara",name:"Battle of Talikota",sig:"Four allied Deccan Sultanates crushed the Vijayanagara Empire. The Hindu kingdom's capital was razed — so completely that travelers decades later described a dead city. It remains one of history's most total destructions of a civilization's center.",outcome:"decisive"},
  {yr:"1576 CE",period:"Mughal",name:"Battle of Haldighati",sig:"Maharana Pratap against Akbar's forces. Tactically inconclusive but historically resonant — Pratap's refusal to submit from the Aravalli hills became the defining symbol of Rajput defiance across generations.",outcome:"stalemate"},
  {yr:"1659 CE",period:"Maratha",name:"Battle of Pratapgad",sig:"Shivaji Maharaj's surprise victory over the Bijapur general Afzal Khan — who had come to negotiate a submission and instead met a concealed weapon. The Maratha Empire's founding moment.",outcome:"decisive"},
  {yr:"1671 CE",period:"Mughal-Ahom",name:"Battle of Saraighat",sig:"Ahom commander Lachit Borphukan, reportedly rising from a sickbed, personally led the charge that destroyed Aurangzeb's massive river fleet. The only major Mughal naval defeat — and it preserved Assam's independence.",outcome:"decisive"},
  {yr:"1757 CE",period:"Colonial",name:"Battle of Plassey",sig:"Robert Clive's pre-arranged victory over Siraj ud-Daulah through the treachery of Mir Jafar. 'The battle' lasted three hours; the conspiracy that preceded it took months. It was the hinge on which British India swung open.",outcome:"decisive"},
  {yr:"1761 CE",period:"Maratha",name:"Third Battle of Panipat",sig:"Ahmad Shah Abdali's Afghan forces destroyed the Maratha army in one catastrophic day. The Marathas lost 50,000–75,000 fighters. The defeat shattered their bid for pan-Indian supremacy and opened the door for British expansion.",outcome:"defeat"},
  {yr:"1764 CE",period:"Colonial",name:"Battle of Buxar",sig:"More consequential than Plassey — the East India Company defeated a combined army of Nawab Shuja ud-Daulah, Emperor Shah Alam II, and Mir Qasim. The Treaty of Allahabad that followed gave the Company civil administration of Bengal, Bihar and Odisha.",outcome:"decisive"},
  {yr:"1799 CE",period:"Colonial",name:"Battle of Seringapatam",sig:"Tipu Sultan died defending his capital against a British-Hyderabad-Maratha coalition. 'The Tiger of Mysore' fell at the gates, sword in hand. His death removed the last serious military check on British expansion in the south.",outcome:"decisive"},
  {yr:"1857 CE",period:"Colonial",name:"Siege of Delhi — The Great Revolt",sig:"The bloodiest theater of 1857. The Mughal emperor Bahadur Shah Zafar — poet, calligrapher, 82 years old — became the reluctant face of the uprising. Delhi's fall after four months ended both the revolt and the Mughal dynasty.",outcome:"defeat"},
  {yr:"1857 CE",period:"Colonial",name:"Siege of Lucknow",sig:"The British Residency held for 87 days against overwhelming forces — a siege that became legend in British military mythology. Havelock, Outram, Campbell: the names entered schoolbooks for a century. For Indians, it was the year everything changed.",outcome:"stalemate"},
  {yr:"1944 CE",period:"World War II",name:"Battle of Imphal & Kohima",sig:"Called the 'Stalingrad of the East.' Japanese forces and the Indian National Army attempted to invade British India. Their defeat at Kohima and Imphal — with Indian troops fighting on both sides — was the turning point that ended Japan's westward advance.",outcome:"decisive"},
  {yr:"1962 CE",period:"Modern",name:"Sino-Indian War",sig:"China's coordinated attack along the Himalayan frontier humiliated India's unprepared army. Nehru's personal devastation was visible. The defeat ended the Nehru era's idealism and forced a complete rethinking of India's military and foreign policy.",outcome:"defeat"},
  {yr:"1971 CE",period:"Modern",name:"Bangladesh Liberation War",sig:"India's decisive intervention in the East Pakistan civil war produced the largest military surrender since World War II — 93,000 Pakistani troops. Bangladesh was born. Indira Gandhi's political stature reached its peak.",outcome:"decisive"},
  {yr:"1469 BCE",period:"Itihasa (Epic)",name:"Kurukshetra War",sig:"The eighteen-day war between the Pandavas and Kauravas described in the Mahabharata — traditionally dated by some astronomical calculations to around 3067 BCE, though scholars debate historicity. It frames the entire moral and philosophical architecture of the epic, including the Bhagavad Gita.",outcome:"decisive"},
  {yr:"304 BCE",period:"Mauryan",name:"Seleucid–Mauryan War",sig:"Chandragupta Maurya's confrontation with Seleucus I Nicator, one of Alexander's successors, ended in a treaty that ceded vast Hellenic territories (modern Afghanistan and Baluchistan) to the Mauryan Empire in exchange for 500 war elephants — elephants Seleucus then used to win the decisive Battle of Ipsus in 301 BCE.",outcome:"decisive"},
  {yr:"1004 CE",period:"Medieval South",name:"Rajendra Chola's Naval Campaigns",sig:"The Chola navy under Rajendra Chola I projected power across the Bay of Bengal, conquering parts of Srivijaya (modern Indonesia/Malaysia) — among the only instances of a pre-modern Indian state running a true overseas naval empire.",outcome:"decisive"},
  {yr:"1565 CE",period:"Mughal",name:"Siege of Chittorgarh (1567–68)",sig:"Akbar's brutal siege of the Rajput fortress at Chittorgarh ended in mass jauhar (self-immolation) by the women of the fort and a final suicidal charge (saka) by the remaining defenders — a defeat still memorialized as one of Rajput history's most tragic acts of defiance.",outcome:"defeat"},
  {yr:"1737–1738 CE",period:"Maratha",name:"Battle of Delhi & Bhopal",sig:"The Marathas under Baji Rao I routed Mughal-allied forces near Delhi and Bhopal, demonstrating Maratha cavalry's reach into the imperial heartland and accelerating the Mughal Empire's long decline into a shell of its former self.",outcome:"decisive"},
  {yr:"1780–1784 CE",period:"Colonial",name:"Second Anglo-Mysore War",sig:"Hyder Ali and later Tipu Sultan inflicted some of the East India Company's worst defeats of the 18th century, including the destruction of an entire British army at Pollilur in 1780 — briefly the Company's most catastrophic loss in India before Plassey-era gains were reversed.",outcome:"stalemate"},
  {yr:"1965 CE",period:"Modern",name:"Indo-Pakistani War of 1965",sig:"Fought largely over Kashmir, this war saw some of the largest tank battles since World War II at Asal Uttar and Chawinda. The Tashkent Agreement ended hostilities without major territorial change, but cemented Kashmir as the central flashpoint of South Asian geopolitics.",outcome:"stalemate"},
  {yr:"1509 CE",period:"Vijayanagara",name:"Battle of Diwani",sig:"Krishnadevaraya's forces crushed the Bijapur Sultanate near the start of his reign, killing the sultan Yusuf Adil Khan and securing the Raichur Doab — the opening triumph of a reign that would make Vijayanagara the dominant power of the entire Deccan.",outcome:"decisive"},
  {yr:"1565 CE",period:"Colonial Naval",name:"Battle of Diu (1509)",sig:"A Portuguese fleet under Francisco de Almeida annihilated a combined Mamluk-Gujarat-Calicut armada off the coast of Diu, securing Portuguese naval supremacy in the Indian Ocean for a century and opening the long era of European maritime dominance over Indian trade.",outcome:"decisive"},
  {yr:"1741 CE",period:"Colonial Naval",name:"Battle of Colachel",sig:"The Travancore kingdom under Marthanda Varma inflicted a rare and total defeat on the Dutch East India Company's navy — the first time an Asian power decisively defeated a European colonial force at sea, ending serious Dutch ambitions on India's southwest coast.",outcome:"decisive"},
  {yr:"1760 CE",period:"Colonial",name:"Battle of Wandiwash",sig:"British forces under Eyre Coote crushed the French at Wandiwash in the Carnatic Wars, effectively ending French ambitions to rival Britain for control of India and clearing the way for unchallenged East India Company expansion in the south.",outcome:"decisive"},
  {yr:"1739 CE",period:"Mughal",name:"Battle of Karnal",sig:"Nader Shah of Persia annihilated a vastly larger Mughal army in barely three hours, then sacked Delhi and carried off the Peacock Throne and the Koh-i-Noor diamond — a humiliation that exposed the Mughal Empire's terminal military decline to the world.",outcome:"decisive"},
  {yr:"1817–1818 CE",period:"Colonial",name:"Third Anglo-Maratha War",sig:"The East India Company's decisive defeat of the Peshwa Baji Rao II's forces ended the Maratha Confederacy as an independent power and left the Company the unchallenged paramount authority across most of the Indian subcontinent.",outcome:"decisive"},
  {yr:"1897 CE",period:"Colonial Frontier",name:"Battle of Saragarhi",sig:"Twenty-one soldiers of the 36th Sikh Regiment held a remote signal post against an estimated 10,000 Afghan tribesmen, fighting to the last man rather than surrender — a stand UNESCO later recognized among history's great last stands of collective bravery.",outcome:"defeat"},
  {yr:"1971 CE",period:"Modern Naval",name:"Operation Trident — Attack on Karachi",sig:"The Indian Navy's missile-boat strike on Karachi harbor during the 1971 war sank multiple Pakistani vessels and set fuel depots ablaze, marking the first use of anti-ship missiles in combat in the region and securing Indian naval dominance for the rest of the war.",outcome:"decisive"},
  {yr:"1999 CE",period:"Modern",name:"Kargil War",sig:"Indian forces fought to dislodge Pakistani soldiers and militants who had covertly occupied high-altitude posts in Kargil, Kashmir. Fierce battles at peaks like Tiger Hill, fought above 16,000 feet, ended in an Indian recapture of the heights and a tense return to the pre-conflict line.",outcome:"decisive"},
  {yr:"993 CE",period:"Chola",name:"Chola Conquest of Anuradhapura",sig:"Rajaraja Chola I's naval invasion sacked Anuradhapura, the millennium-old Sinhalese capital, ending its ancient era. His son Rajendra Chola I completed the conquest by 1017, making Sri Lanka a Chola province for nearly eight decades — the high point of Indian naval power projecting beyond the subcontinent.",outcome:"decisive"},
  {yr:"1191 CE",period:"Sultanate",name:"First Battle of Tarain (Prithviraj's Victory)",sig:"Prithviraj Chauhan repelled Muhammad of Ghor's first invasion attempt near Tarain, wounding the Sultan and forcing his retreat. The victory bought Delhi barely a year's reprieve — Ghor returned better prepared in 1192 for the decisive rematch.",outcome:"decisive"},
  {yr:"1564 CE",period:"Mughal",name:"Battle of Garha (Mughal Conquest of Gondwana)",sig:"Akbar's general Asaf Khan invaded the kingdom of Garha-Katanga, where the widowed Rani Durgavati personally led her army into battle. Wounded twice, she took her own life rather than be captured — the Mughals annexed her kingdom soon after.",outcome:"defeat"},
  {yr:"1739 CE",period:"Maratha",name:"Battle of Vasai (Bassein)",sig:"The Marathas under Chimaji Appa besieged and captured the Portuguese fort of Vasai near Bombay after a grueling campaign, ending over two centuries of Portuguese control over the northern Konkan coast and marking a high point of Maratha naval ambition.",outcome:"decisive"},
  {yr:"1564 CE",period:"Vijayanagara",name:"Aftermath of Talikota — Fall of Vijayanagara City",sig:"In the months following the catastrophic defeat at Talikota, the Deccan Sultanates' armies marched into the undefended Vijayanagara capital and sacked it over several months, reducing one of the largest cities in the world at the time to permanent ruin — modern Hampi.",outcome:"defeat"},
  {yr:"1818 CE",period:"Colonial",name:"Battle of Koregaon",sig:"A small East India Company force, including soldiers from the Mahar community, held off a much larger Peshwa army at Koregaon Bhima during the Third Anglo-Maratha War. The battle is commemorated annually at the Koregaon Bhima memorial, especially significant to Dalit communities.",outcome:"decisive"},
  {yr:"1631 CE",period:"Mughal",name:"Sack of Bhalki and the Bundela Wars",sig:"Mughal campaigns under Shah Jahan against the Bundela Rajput chieftain Jhujhar Singh exemplified the recurring friction between the empire and Rajput chieftains who resisted full integration — a pattern repeated across Mughal history far beyond the famous Rajput alliances.",outcome:"decisive"},
  {yr:"1564 CE",period:"Rajput",name:"Siege of Merta",sig:"A lesser-known but strategically important Mughal campaign in Rajasthan that secured Akbar's control over the crucial Merta fort, smoothing the path for the empire's broader absorption of Rajput territories that followed over the next two decades.",outcome:"decisive"},
];

function initBattleScroll(){
  const el=document.getElementById('battleScroll');
  if(!el)return;
  el.innerHTML=BATTLES.map(b=>`
    <div class="battle-entry" data-query="${escH(b.name)}" title="Click to search this battle">
      <div class="battle-year-col">
        <div class="battle-yr">${escH(b.yr)}</div>
        <div class="battle-period">${escH(b.period)}</div>
        <div class="battle-outcome-tag ${b.outcome}">${b.outcome==='decisive'?'Decisive':b.outcome==='stalemate'?'Stalemate':'Indian Defeat'}</div>
      </div>
      <div class="battle-info">
        <h4>${escH(b.name)}</h4>
        <div class="battle-sig">${escH(b.sig)}</div>
      </div>
    </div>
  `).join('');
  el.querySelectorAll('.battle-entry').forEach(entry=>{
    entry.addEventListener('click',()=>{
      const q=entry.dataset.query;
      if(q){
        selectMode('topic');
        if(typeof queryInput!=='undefined'){queryInput.value=q;runQuery(q);}
        document.getElementById('gateway-sec')?.scrollIntoView({behavior:'smooth'});
      }
    });
  });
  buildSearchMoreTile(el,{label:"Search More Battles",hint:"40 battles barely scratch the surface of Indian military history. Search for any battle not listed here.",placeholder:"e.g. Battle of Assaye, Siege of Bharatpur…",extraClass:"tile-inline"});
}

/* ── MILITARY OPERATIONS DATA (1947–present) ──
   Spans every major force, not just the Army: Army, Navy, Air Force, Para SF, MARCOS,
   Garud, NSG, BSF, CRPF, ITBP, Assam Rifles, Coast Guard, and city/state police forces —
   e.g. Delhi Police's Special Cell at Batla House. Filterable by branch via opsFilterRow. */
const OPERATIONS=[
  {yr:"1948",name:"Operation Polo",branch:"Army",codename:"\u201cPolice Action\u201d",summary:"India's military annexation of the princely state of Hyderabad after the Nizam refused to accede to the Union and Razakar militias spread violence. Major General J.N. Chaudhuri's forces defeated the Nizam's army in five days, ending the last major holdout against integration.",outcome:"success"},
  {yr:"1961",name:"Operation Vijay (Goa)",branch:"Tri-Services",codename:"Liberation of Goa",summary:"A coordinated Army, Navy and Air Force assault ended 451 years of Portuguese colonial rule over Goa, Daman and Diu in roughly 36 hours. Portugal's governor surrendered on 19 December 1961, and the territories were integrated into the Indian Union.",outcome:"success"},
  {yr:"1971",name:"Operation Trident",branch:"Navy",codename:"Naval strike on Karachi",summary:"The Indian Navy's Western Fleet launched a night assault on Karachi harbour during the Bangladesh Liberation War, sinking Pakistani vessels and setting fuel reserves ablaze. The first such offensive Indian naval strike of its kind is commemorated every year as Navy Day, 4 December.",outcome:"success"},
  {yr:"1971",name:"Battle of Longewala",branch:"BSF",codename:"BSF & Army desert stand, Rajasthan",summary:"A small BSF and Army post of roughly 120 men at Longewala, in the Jaisalmer desert, held off a Pakistani armoured column of over 2,000 troops and 40+ tanks through the night, buying time for IAF Hunter jets to arrive at dawn and destroy the column at first light. One of the most studied last-stands of the 1971 war.",outcome:"success"},
  {yr:"1984",name:"Operation Meghdoot",branch:"Army & Air Force",codename:"Siachen Glacier",summary:"India's pre-emptive seizure of the Siachen Glacier and the Saltoro Ridge, launched after intelligence suggested Pakistan planned to occupy the same high passes. Fought above 20,000 feet, it remains the highest-altitude military operation in history, and India has held the glacier ever since.",outcome:"success"},
  {yr:"1984",name:"Operation Blue Star",branch:"Army & BSF",codename:"Golden Temple, Amritsar",summary:"A controversial assault, with Army units leading and BSF columns cordoning the perimeter, to remove militant leader Jarnail Singh Bhindranwale and armed followers from the Golden Temple complex. Official figures cite roughly 83 soldiers and 492 civilians/militants killed; independent and Sikh-community estimates run far higher, into the thousands — the death toll remains disputed to this day. The operation triggered the assassination of PM Indira Gandhi months later and a decade of insurgency in Punjab.",outcome:"contested"},
  {yr:"1987–90",name:"Operation Pawan",branch:"Army (IPKF)",codename:"Indian Peace Keeping Force, Sri Lanka",summary:"Indian troops deployed under the Indo-Sri Lanka Accord to disarm the LTTE and enforce a ceasefire. What began as a peacekeeping mission escalated into urban combat in Jaffna; the force grew from 5,000 to over 100,000 troops and suffered more than 1,100 fatalities before full withdrawal in 1990 amid mounting political pressure.",outcome:"mixed"},
  {yr:"1988",name:"Operation Cactus",branch:"Para SF",codename:"Maldives intervention",summary:"A rapid airlift of 6 Para and Indian paratroopers to Malé within hours of a coup attempt against President Maumoon Abdul Gayoom. Indian forces secured key installations and restored the government before the mercenaries could consolidate control — a textbook rapid-response operation praised internationally.",outcome:"success"},
  {yr:"1999",name:"Operation Vijay (Kargil)",branch:"Army & Air Force",codename:"Kargil War",summary:"India's response to Pakistani forces covertly occupying high-altitude posts above the Line of Control near Kargil. Infantry assaults at over 16,000 feet recaptured Tololing and Tiger Hill after weeks of fighting and over a million artillery shells fired; India cleared the ridgelines without crossing the LoC, at a cost of 527 soldiers' lives.",outcome:"success"},
  {yr:"2001",name:"Operation Parakram",branch:"Tri-Services",codename:"Post-Parliament-attack mobilisation",summary:"India's largest peacetime mobilisation, launched after the December 2001 terror attack on Parliament House, massed nearly a million troops along the Pakistan border for almost a year. No war was fought, but the standoff reshaped Indian military doctrine on rapid mobilisation, leading directly to the later 'Cold Start' strategic rethink.",outcome:"mixed"},
  {yr:"2003",name:"Operation Sarp Vinash",branch:"Army",codename:"Pir Panjal anti-militancy sweep",summary:"A major Army offensive to clear entrenched militant hideouts from the Hilkaka forest area of the Pir Panjal range in Poonch-Surankote, Jammu & Kashmir, destroying an extensive network of bunkers and supply caches built up over years — one of the largest counter-insurgency search operations of its era.",outcome:"success"},
  {yr:"2003",name:"Hideout raid on Ghazi Baba",branch:"BSF",codename:"Srinagar — killing of the 2001 Parliament-attack mastermind",summary:"Acting on a tip-off, BSF personnel raided a hideout in Srinagar and killed Ghazi Baba, the Jaish-e-Mohammed commander identified as the mastermind of the December 2001 Indian Parliament attack, along with his deputy — one of the BSF's most significant counter-terrorism successes in Kashmir.",outcome:"success"},
  {yr:"2008",name:"Batla House Encounter",branch:"Police (Delhi Police Special Cell)",codename:"Jamia Nagar, Delhi — Indian Mujahideen module",summary:"Days after the September 2008 Delhi serial blasts, a seven-officer team from Delhi Police's Special Cell, led by Inspector Mohan Chand Sharma, raided a flat in Batla House, Jamia Nagar, after intelligence linked it to the bombings. A gunfight killed two Indian Mujahideen operatives and fatally wounded Sharma; others were arrested or escaped. The operation remains one of the most politically and legally contested encounters in Indian policing history, with allegations of a staged shootout that courts have repeatedly examined.",outcome:"contested"},
  {yr:"2008",name:"Operation Black Tornado",branch:"NSG",codename:"26/11 Mumbai response",summary:"The National Security Guard's commando assault to end the three-day siege of the Taj and Oberoi hotels and Nariman House during the 2008 Mumbai terror attacks. Nine of the ten attackers were killed and Ajmal Kasab captured alive — the only attacker to survive and face trial.",outcome:"mixed"},
  {yr:"2009",name:"Operation Green Hunt",branch:"CRPF",codename:"Anti-Naxal offensive, Red Corridor",summary:"A large, multi-state CRPF-led offensive against Maoist (Naxalite) insurgents across Chhattisgarh, Jharkhand, Odisha and neighbouring states, combining cordon-and-search operations with development outreach. The campaign drew sustained criticism over civilian displacement and human-rights concerns even as it degraded several Naxal strongholds over the following decade.",outcome:"mixed"},
  {yr:"2000",name:"Operation Khukri",branch:"Para SF (UN Peacekeeping)",codename:"Sierra Leone rescue",summary:"Indian peacekeepers of the 5/8 Gorkha Rifles were besieged for over 75 days by RUF rebels in Sierra Leone during a UN mission. 2 Para SF, heli-inserted behind rebel lines, broke the siege within 24 hours and extracted all 233 soldiers with only one Indian fatality — still studied as one of the most successful peacekeeping rescue missions in UN history.",outcome:"success"},
  {yr:"2025",name:"Operation Sindoor",branch:"Tri-Services",codename:"Cross-border strikes on Pakistan",summary:"India's response to the April 2025 Pahalgam terror attack that killed 26 civilians. Missile and air strikes hit nine terror-linked sites across Pakistan and Pakistan-administered Kashmir — the first strikes on Pakistan's Punjab heartland since 1971 — triggering a brief but intense aerial standoff before a ceasefire was reached within days.",outcome:"contested"},
  {yr:"2016",name:"2016 Surgical Strikes",branch:"Para SF",codename:"Cross-LoC raids on terror launchpads",summary:"Roughly ten days after the Uri attack, teams of 4 Para SF (\"Daggers\") and 9 Para SF (\"Pirates\") crossed the Line of Control at night from the Kupwara and Poonch sectors to destroy several militant launchpads. India released drone and thermal-imaging footage afterward; Pakistan disputed that any \"surgical strike\" occurred, calling it routine cross-border firing — leaving the scale of damage a matter of continuing dispute.",outcome:"contested"},
  {yr:"2019",name:"Operation Bandar (Balakot Airstrike)",branch:"Air Force",codename:"Strike on Jaish-e-Mohammed camp",summary:"India's retaliation for the Pulwama terror attack, sending Mirage 2000 jets across the Line of Control to strike an alleged militant training camp near Balakot, Pakistan — the first such cross-border airstrike since 1971. India claimed a large number of militants killed; independent satellite analysis found no clear evidence of damage to the target site, making the strike's actual impact a matter of continuing dispute.",outcome:"contested"},
  {yr:"2020",name:"Galwan Valley Clash",branch:"Army & ITBP",codename:"Ladakh — LAC standoff turns violent",summary:"A brutal, largely weapons-free hand-to-hand clash between Indian and Chinese troops in the Galwan Valley, Ladakh — the deadliest India-China border confrontation in over four decades. Twenty Indian soldiers were killed; China's losses were acknowledged only much later and remain disputed. The Indo-Tibetan Border Police, which has guarded this stretch of the LAC for decades, supported Army units in the area.",outcome:"contested"},
  {yr:"2021",name:"Operation Devi Shakti",branch:"Air Force",codename:"Afghanistan evacuation",summary:"As Kabul fell to the Taliban in August 2021, Indian Air Force C-17 transport aircraft flew repeated sorties to evacuate Indian citizens, embassy staff, and at-risk Afghan Sikhs and Hindus, airlifting over 800 people to safety amid one of the most chaotic withdrawals in recent military history.",outcome:"success"},
  {yr:"2022",name:"Operation Ganga",branch:"Tri-Services / Civil Aviation",codename:"Ukraine evacuation",summary:"As Russia's invasion of Ukraine began in February 2022, India coordinated a large-scale evacuation of over 20,000 Indian students and citizens stranded in Ukraine, using military transport aircraft and chartered flights routed through neighbouring countries like Poland, Romania, Hungary and Slovakia to reach those who had crossed overland.",outcome:"success"},
  {yr:"2002",name:"Operation Geo / Akshay",branch:"MARCOS (Navy)",codename:"Wular Lake counter-insurgency, Kashmir",summary:"The Navy's Marine Commando Force (MARCOS) was deployed on Kashmir's Wular Lake to interdict militant infiltration and arms smuggling across the water — an unusual inland deployment for a force normally associated with maritime special operations, reflecting MARCOS's broader counter-insurgency role in the Valley through the 2000s.",outcome:"success"},
  {yr:"1999",name:"Operation Safed Sagar",branch:"Air Force",codename:"Kargil air campaign",summary:"The Indian Air Force's air component of the Kargil War, flying high-altitude bombing and close air support missions — including the first operational use of laser-guided bombs by the IAF — to dislodge entrenched Pakistani positions above 16,000 feet, working in close coordination with Army ground assaults.",outcome:"success"},
  {yr:"2015",name:"Operation Raahat",branch:"Navy & Air Force",codename:"Yemen evacuation",summary:"As civil war engulfed Yemen, Indian Navy ships and Air Force C-17s evacuated over 4,000 Indian nationals and several thousand foreign nationals from Aden and Sana'a, conducted under fire and amid an active blockade — one of the largest civilian evacuations from an active warzone in recent Indian military history.",outcome:"success"},
];
function initOpsGrid(){
  const el=document.getElementById('opsGrid');
  const filterRow=document.getElementById('opsFilterRow');
  if(!el)return;
  const outcomeLabel={success:"Mission Success",mixed:"Mixed Outcome",contested:"Contested / Disputed"};
  // Branch families used purely for the filter chips — a card's actual branch tag can name
  // multiple forces (e.g. "Army & ITBP"), so filtering checks for a substring match.
  const BRANCH_FILTERS=["All Forces","Army","Navy","Air Force","Para SF","NSG","BSF","CRPF","ITBP","Police","Tri-Services"];
  let activeBranch="All Forces";
  function renderFilters(){
    if(!filterRow)return;
    filterRow.innerHTML=BRANCH_FILTERS.map(b=>`<button type="button" class="ops-filter-chip${b===activeBranch?' active':''}" data-branch="${escH(b)}">${escH(b)}</button>`).join('');
    filterRow.querySelectorAll('.ops-filter-chip').forEach(chip=>{
      chip.addEventListener('click',()=>{ activeBranch=chip.dataset.branch; renderFilters(); renderCards(); });
    });
  }
  function renderCards(){
    const filtered=activeBranch==='All Forces'?OPERATIONS:OPERATIONS.filter(o=>o.branch.toLowerCase().includes(activeBranch.toLowerCase()));
    el.innerHTML=(filtered.length?filtered.map(o=>`
      <div class="op-card" data-query="${escH(o.name)}" title="Click to explore ${escH(o.name)} in depth">
        <div class="op-top-row">
          <span class="op-year-tag">${escH(o.yr)}</span>
          <span class="op-branch-tag">${escH(o.branch)}</span>
        </div>
        <div>
          <div class="op-name">${escH(o.name)}</div>
          <div class="op-codename">${escH(o.codename)}</div>
        </div>
        <div class="op-summary">${escH(o.summary)}</div>
        <div class="op-outcome-strip">
          <span class="op-outcome-tag ${o.outcome}">${outcomeLabel[o.outcome]}</span>
          <span class="op-readmore">Explore →</span>
        </div>
      </div>
    `).join(''):'<div class="ops-empty">No featured operations for that force yet — try Search More below.</div>')+`
      <div class="op-surprise-card" id="opSurpriseCard" title="Discover a random Indian military operation">
        <div class="op-surprise-icon">🎲</div>
        <div class="op-surprise-title">Surprise Me With an Operation</div>
        <div class="op-surprise-desc">Any operation any Indian force has carried out — Army, Navy, Air Force, BSF, NSG, Para SF, CRPF, ITBP, police, or more. Background, consequences, importance, dates — answered in depth.</div>
        <span class="op-surprise-pill">Random Operation</span>
      </div>
    `;
    el.querySelectorAll('.op-card').forEach(card=>{
      card.addEventListener('click',()=>{
        const q=card.dataset.query;
        if(q){
          selectMode('topic');
          if(typeof queryInput!=='undefined'){queryInput.value=q;}
          document.getElementById('gateway-sec')?.scrollIntoView({behavior:'smooth',block:'start'});
          setTimeout(()=>runQuery(q,q),350);
        }
      });
    });
    const surpriseCard=document.getElementById('opSurpriseCard');
    if(surpriseCard)surpriseCard.addEventListener('click',()=>{
      const pool=OPERATIONS_SURPRISE_POOL;
      const pick=pool[Math.floor(Math.random()*pool.length)];
      selectMode('topic');
      if(typeof queryInput!=='undefined'){queryInput.value=pick;}
      document.getElementById('gateway-sec')?.scrollIntoView({behavior:'smooth',block:'start'});
      setTimeout(()=>runQuery(pick,pick),350);
    });
    buildSearchMoreTile(el,{label:"Search More Operations",hint:"BSF, Navy, Air Force, NSG, Para SF, CRPF, ITBP, Assam Rifles, Coast Guard, state and city police — search for any operation not featured above.",placeholder:"e.g. Operation Vajra Shakti, Hyderabad Police anti-Naxal raid…"});
  }
  renderFilters();
  renderCards();
}
/* Wider pool for "Surprise Me" — includes the featured ops plus many more operations
   spanning every force: wars, internal security, counter-terrorism, peacekeeping,
   disaster relief and evacuations, so the random pick can genuinely surface something
   the visitor has likely never heard of. */
const OPERATIONS_SURPRISE_POOL=[
  "Operation Polo","Operation Vijay 1961","Operation Trident 1971 Indian Navy","Operation Python 1971",
  "Operation Meghdoot","Operation Blue Star","Operation Woodrose","Operation Pawan Sri Lanka",
  "Operation Cactus Maldives 1988","Operation Vijay Kargil 1999","Operation Safed Sagar",
  "Operation Parakram","Operation Black Tornado","Operation Rahat 2013 Uttarakhand",
  "Operation Maitri Nepal earthquake","Operation Raahat Yemen evacuation 2015",
  "Surgical strikes 2016 India","Operation Sunder Yemen","Operation Sankat Mochan South Sudan",
  "Operation Insaniyat Rohingya","Operation Bandar Balakot airstrike","Operation Ganga Ukraine evacuation",
  "Operation Sindoor","Operation Rhino Assam","Operation All Out Kashmir","Operation Steeplechase 1971",
  "Operation Cactus Lily 1971","Operation Madhumati","Operation Chequerboard","Operation Falcon 1987",
  "Operation Trishul Sri Lanka","Operation Checkmate Sri Lanka","Siachen conflict Operation Rajiv",
  "Operation Sukoon Lebanon evacuation 2006","Operation Castor tsunami relief","Operation Nistar Socotra",
  "Operation Khukri Sierra Leone 2000","Operation Devi Shakti Afghanistan evacuation 2021",
  "Battle of Longewala BSF 1971","Batla House encounter Delhi Police","Ghazi Baba BSF raid Srinagar",
  "Operation Green Hunt CRPF Naxal","Operation Sarp Vinash Pir Panjal","Galwan Valley clash ITBP",
  "Operation Geo Akshay MARCOS Wular Lake","Hyderabad Police Cyberabad encounter","Mumbai Police anti-gangster operations",
  "Punjab Police Operation Black Thunder","Assam Rifles counter-insurgency Nagaland","Indian Coast Guard anti-piracy operations",
  "Garud Commando Force Air Force operations","CISF airport security operations","ITBP Sino-Indian border patrol operations",
];



/* ── SCIENCE & MATH DATA ── */
const SCIENCE_CONTRIBUTIONS=[
  {icon:"0️⃣",person:"Brahmagupta",period:"598–668 CE",contribution:"First to formally define zero as a number with its own arithmetic rules. His Brahmasphutasiddhanta (628 CE) contains the earliest known treatment of zero in division and multiplication — the foundation of all modern computing.",fact:"Without this, the binary system and computers don't exist."},
  {icon:"🔭",person:"Aryabhata",period:"476–550 CE",contribution:"Calculated Earth's circumference at 39,968 km (actual: 40,075 km). Proposed Earth rotates on its axis daily. Computed pi as 3.1416. Gave the earliest known algorithm for computing sine tables.",fact:"A thousand years before Copernicus made the same argument in Europe."},
  {icon:"🔺",person:"Madhava of Sangamagrama",period:"c.1350–1425 CE",contribution:"Discovered infinite series for pi and trigonometric functions — anticipating Gregory, Leibniz, and Newton by over 200 years. His Kerala school of mathematics laid foundations of calculus.",fact:"The 'Madhava–Leibniz series' for pi was Indian first."},
  {icon:"🩺",person:"Sushruta",period:"c.600 BCE",contribution:"Father of surgery. Described 300+ surgical procedures, 120 surgical instruments, and classification of wounds in the Sushruta Samhita. Performed cataract surgery, rhinoplasty (nose reconstruction), and Caesarean sections.",fact:"His rhinoplasty technique was adopted by British surgeons in the 18th century."},
  {icon:"💊",person:"Charaka",period:"c.100 CE",contribution:"Charaka Samhita codified 340 plant-based medicines, described the cardiovascular system, identified the brain as the seat of intelligence, and articulated the principle of patient-centred care. Studied at Takshashila.",fact:"The Charaka Samhita is still referenced in Ayurvedic practice today."},
  {icon:"⚛️",person:"Kanada",period:"c.600 BCE",contribution:"Proposed the atomic theory of matter in the Vaisheshika Sutras — that all matter is made of invisible, indestructible particles called 'parmanu'. Predated Democritus by roughly two centuries.",fact:"His atomic concept is strikingly close to modern atomic theory in its broad strokes."},
  {icon:"📐",person:"Baudhāyana",period:"c.800 BCE",contribution:"Stated the Pythagorean theorem in the Baudhayana Sutras — centuries before Pythagoras. Also gave approximations for √2 accurate to 5 decimal places, and described geometric algebra.",fact:"The Pythagorean theorem should arguably be called the Baudhayana theorem."},
  {icon:"🌍",person:"Varahamihira",period:"505–587 CE",contribution:"Encyclopaedist of science. Compiled Greek, Egyptian and Indian astronomy. Correctly stated that the moon and planets reflect sunlight. Contributed to trigonometry, astrology, geophysics, and botany in the Panchasiddhantika.",fact:"He also described hydrology principles for finding underground water."},
  {icon:"⚗️",person:"Nagarjuna (Alchemist)",period:"c.10th–11th century CE",contribution:"A separate tradition from the Buddhist philosopher, this Nagarjuna's Rasaratnakara details mercury-based alchemical and metallurgical processes — early Indian chemistry covering distillation, calcination, and the preparation of medicinal compounds from metals.",fact:"Indian alchemical texts influenced later Arabic and European alchemy traditions."},
  {icon:"🧮",person:"Bhāskara II (Bhaskaracharya)",period:"1114–1185 CE",contribution:"His Lilavati and Bijaganita gave systematic treatments of arithmetic, algebra and what amounts to early differential calculus concepts — including a clear statement that dividing by zero produces infinity. The Siddhanta Shiromani also calculated the length of the sidereal year to within seconds of the modern value.",fact:"He understood the derivative of sine roughly 500 years before Newton and Leibniz."},
  {icon:"🏗️",person:"Indus Valley Engineers",period:"c.2600–1900 BCE",contribution:"Harappan cities like Mohenjo-daro and Dholavira had the world's first known urban sanitation systems — covered drains, standardized fired bricks, and sophisticated water reservoirs — centuries before comparable Roman engineering.",fact:"Dholavira's water conservation system rivals modern reservoir engineering in its precision."},
  {icon:"🧵",person:"Ancient Indian Metallurgists",period:"c.300 CE onward",contribution:"The Iron Pillar of Delhi, cast around 400 CE, has resisted rust for over 1,600 years due to a unique phosphorus-rich protective layer — a metallurgical feat not fully replicated until modern stainless steel. Wootz steel from South India was exported across the ancient world and became the raw material for legendary Damascus blades.",fact:"Wootz steel technology was so prized that Roman writers specifically mention 'Indian steel.'"},
  {icon:"🛰️",person:"Yativrishabha & Jain Cosmologists",period:"c.6th century CE",contribution:"Jain cosmological texts proposed an inconceivably vast, cyclical, beginningless and endless universe, with detailed mathematical schemes for measuring time across scales from instants (samaya) to cosmic eons (kalpa) — among the most ambitious pre-modern attempts to formalize deep time.",fact:"Some Jain numerical concepts for very large and very small numbers anticipate ideas used in later mathematics."},
  {icon:"🔢",person:"Srinivasa Ramanujan",period:"1887–1920 CE",contribution:"A self-taught mathematician from Tamil Nadu who, with almost no formal training, produced thousands of original results in number theory, infinite series, and modular forms. His notebooks, sent unsolicited to Cambridge mathematician G.H. Hardy, contained theorems so startling that Hardy said they 'must be true, because, if they were not true, no one would have had the imagination to invent them.'",fact:"Ramanujan's 'lost notebook,' rediscovered in 1976, is still yielding new mathematical insights used in physics today."},
  {icon:"🔬",person:"Sir C.V. Raman",period:"1888–1970 CE",contribution:"Discovered that light changes wavelength when it scatters through a transparent medium — the 'Raman Effect' — using little more than sunlight, a prism, and his own eye. The discovery won him the 1930 Nobel Prize in Physics, making him the first Asian to win a Nobel in science.",fact:"He made the discovery on a budget so small that colleagues later marveled it was achieved almost entirely with improvised equipment."},
  {icon:"🌿",person:"Sir Jagadish Chandra Bose",period:"1858–1937 CE",contribution:"Pioneered millimetre-wave radio research years before Marconi's famous transmissions, and later turned to plant physiology, inventing the crescograph to prove that plants respond to stimuli with measurable, electrical signals much like animal nervous tissue.",fact:"Bose refused to patent his radio research, believing scientific knowledge should remain free for all of humanity."},
  {icon:"⭐",person:"Subrahmanyan Chandrasekhar",period:"1910–1995 CE",contribution:"Calculated, as a 20-year-old on a ship from India to England, the precise mass limit beyond which a dying star must collapse into a neutron star or black hole rather than a white dwarf — the 'Chandrasekhar limit,' which won him the 1983 Nobel Prize in Physics decades later.",fact:"His revolutionary idea was initially mocked by his own mentor, Sir Arthur Eddington, at a Royal Astronomical Society meeting in 1935."},
  {icon:"☢️",person:"Homi J. Bhabha",period:"1909–1966 CE",contribution:"Founded the Tata Institute of Fundamental Research and later the Atomic Energy Establishment (now BARC), single-handedly architecting India's nuclear research program from near-zero infrastructure in the years immediately after Independence.",fact:"Bhabha personally recruited much of India's first generation of nuclear scientists, often funding early research out of Tata family philanthropic grants."},
  {icon:"🚀",person:"Vikram Sarabhai",period:"1919–1971 CE",contribution:"Founded the Indian Space Research Organisation (ISRO) in 1969, convincing a newly independent and resource-poor nation to invest in space technology for practical ends — communications, weather forecasting, and resource mapping — rather than prestige alone.",fact:"India's first rocket launch in 1963 used a church in Thumba, Kerala, as a temporary laboratory because no other suitable building existed nearby."},
  {icon:"🧮",person:"Brahmagupta's Zero",period:"628 CE",contribution:"Brahmagupta was the first mathematician known to treat zero as a number in its own right with defined arithmetic rules — including rules for addition and subtraction with zero — rather than merely a placeholder, in his treatise Brahmasphutasiddhanta.",fact:"His rule that 'a debt subtracted from zero is a fortune' is among the earliest known formal treatments of negative numbers anywhere in the world."},
  {icon:"⚙️",person:"Mokshagundam Visvesvaraya",period:"1860–1962 CE",contribution:"A civil engineer whose flood-protection and irrigation systems, including the automatic sluice gate design for dams, were so effective they were adopted across India and internationally. As Diwan of Mysore he drove rapid industrialization, education, and infrastructure reform.",fact:"His birthday, 15 September, is observed across India as Engineer's Day."},
  {icon:"⭐",person:"Meghnad Saha",period:"1893–1956 CE",contribution:"Formulated the Saha ionization equation in 1920, the first theory to explain why different stars show different spectral lines purely in terms of temperature and pressure — a foundational breakthrough that effectively let astronomers 'measure the temperature of stars' from Earth, and that still underlies modern stellar astrophysics.",fact:"Working largely in isolation at Calcutta University with no formal research supervisor, Saha's equation has been called Nobel-Prize-class work by later physicists, though he never received the award himself."},
  {icon:"🦜",person:"Salim Ali",period:"1896–1987 CE",contribution:"Often called the 'Birdman of India,' Ali conducted systematic ornithological surveys across the subcontinent over six decades, authoring the landmark 'Book of Indian Birds' and helping found the Bombay Natural History Society's modern research programs, fundamentally shaping Indian wildlife conservation policy.",fact:"His surveys directly led to the protection of critical habitats like Bharatpur's Keoladeo National Park, now a UNESCO World Heritage Site."},
  {icon:"🌿",person:"Birbal Sahni",period:"1891–1949 CE",contribution:"Founder of paleobotany in India, Sahni's fossil studies of ancient Indian plants reshaped understanding of the subcontinent's deep geological and botanical history, including the discovery of fossil genera now named in his honour. He founded the Birbal Sahni Institute of Palaeobotany in Lucknow.",fact:"He personally funded part of the Institute's founding, donating his own savings to ensure its survival in newly independent India."},
  {icon:"⚛️",person:"E.C. George Sudarshan",period:"1931–2018 CE",contribution:"A theoretical physicist whose work on quantum optics (the Glauber–Sudarshan representation) and tachyons reshaped quantum field theory. Many physicists consider his repeated exclusion from the Nobel Prize — despite Roy Glauber winning it in 2005 for closely related work — one of the most debated omissions in the prize's history.",fact:"Sudarshan also proposed the V−A theory of weak interactions, foundational to the Standard Model of particle physics, years before it became widely credited to other physicists."},
];

function initScienceGrid(){
  const el=document.getElementById('scienceGrid');
  if(!el)return;
  el.innerHTML=SCIENCE_CONTRIBUTIONS.map(s=>`
    <div class="sci-card">
      <div class="sci-icon">${s.icon}</div>
      <div class="sci-person">${escH(s.person)}</div>
      <div class="sci-period">${escH(s.period)}</div>
      <div class="sci-contribution">${escH(s.contribution)}</div>
      <div class="sci-fact">💡 ${escH(s.fact)}</div>
    </div>
  `).join('');
  buildSearchMoreTile(el,{label:"Search More",hint:"Looking for a scientist, mathematician, or discovery not featured here? Search the full Chronicle.",placeholder:"e.g. Satyendra Nath Bose, panchanga astronomy…"});
}

/* ── SACRED TEXTS DATA ── */
const SACRED_TEXTS=[
  {icon:"📖",name:"Rigveda",period:"c.1500–1200 BCE",desc:"The oldest of the four Vedas — 1,028 hymns to the Vedic gods across 10,552 verses. The oldest religious text still in continuous use anywhere in the world.",verse:"Lead me from the unreal to the real; from darkness to light; from death to immortality. — Brihadaranyaka Upanishad 1.3.28"},
  {icon:"📜",name:"Upanishads",period:"c.800–200 BCE",desc:"108 philosophical dialogues exploring the nature of consciousness, the self (atman) and ultimate reality (Brahman). The foundation of Indian metaphysics and Vedanta.",verse:"That which is the finest essence — this whole world has that as its soul. That is Reality. That is Atman. Thou art that (Tat Tvam Asi). — Chandogya Upanishad 6.8.7"},
  {icon:"📚",name:"Mahabharata",period:"c.400 BCE–400 CE",desc:"At 1.8 million words, the world's longest epic poem. Contains the Bhagavad Gita and addresses virtually every question of dharma, kingship, love, war, and destiny.",verse:"Whatever is here is found elsewhere. But what is not here is nowhere else. — Mahabharata, Adi Parva 1.56.33"},
  {icon:"🏛️",name:"Arthashastra",period:"c.300 BCE",desc:"Kautilya's masterwork on statecraft — covering economics, military strategy, foreign policy, law, and espionage. The most sophisticated ancient manual of governance.",verse:"In the happiness of his subjects lies the king's happiness; in their welfare, his welfare. — Arthashastra 1.19.34"},
  {icon:"🌿",name:"Tirukkural",period:"c.100 BCE–500 CE",desc:"133 chapters of Tamil wisdom — on virtue, wealth, and love — in 1,330 couplets. Translated into 80+ languages. Called the 'universal scripture' of Tamil literature.",verse:"Whatever befalls, let not a man transgress the bounds of virtue; that path alone is safe. — Tirukkural 34"},
  {icon:"⚔️",name:"Bhagavad Gita",period:"c.200 BCE–200 CE",desc:"Embedded in the Mahabharata — 18 chapters of Krishna's philosophical dialogue with Arjuna on duty, action, devotion, and liberation. Gandhi called it his 'eternal mother.'",verse:"You have the right to perform your actions, but not to the fruits of your actions. — Bhagavad Gita 2.47"},
  {icon:"🕌",name:"Guru Granth Sahib",period:"1604 CE",desc:"The living Guru of the Sikhs — a 1,430-page scripture containing 5,894 hymns by Sikh Gurus and saints of multiple faiths including Kabir, Farid, and Ravidas.",verse:"He who has no faith in himself can never have faith in God. — Guru Nanak, Guru Granth Sahib"},
  {icon:"🌸",name:"Ashtadhyayi",period:"c.400 BCE",desc:"Pāṇini's grammar of Sanskrit in 3,959 sutras — arguably the world's first scientific grammar. Described Sanskrit so precisely that linguists still call it a 'generative grammar' 2,400 years before Chomsky.",verse:"Language is the mirror of thought. To perfect language is to perfect the mind. — Patanjali, Mahabhashya"},
  {icon:"🏹",name:"Ramayana",period:"c.500 BCE–100 CE",desc:"Valmiki's epic of Prince Rama's exile, the abduction of Sita, and the war against Ravana — 24,000 verses that have shaped South and Southeast Asian art, theatre, and moral imagination for over two millennia, from Indonesia's Ramayana ballet to Thailand's Ramakien.",verse:"Truth alone triumphs, not falsehood. Through truth the divine path is spread out. — Mundaka Upanishad 3.1.6, often invoked alongside Ramayana ethics"},
  {icon:"🕉️",name:"Yoga Sutras of Patanjali",period:"c.400 CE (compiled)",desc:"196 terse aphorisms organizing the eight limbs of yoga (ashtanga) — from ethical restraint (yama) to absorption (samadhi). The single most influential text in shaping how yoga is understood and taught worldwide today.",verse:"Yogah chitta vritti nirodhah — Yoga is the cessation of the fluctuations of the mind. — Yoga Sutras 1.2"},
  {icon:"🪔",name:"Puranas",period:"c.300–1500 CE (compiled)",desc:"Eighteen major Puranas weaving cosmology, mythology, genealogy of kings and sages, and devotional theology into a vast literary tradition — the primary source for most popular Hindu mythology, including the stories of Krishna, Shiva, and Devi.",verse:"As the river, having entered the ocean, loses its name and form, so the wise, freed from name and form, attain the Supreme. — Mundaka Upanishad 3.2.8"},
  {icon:"🌙",name:"Quran in Indo-Persian Tradition",period:"From 7th century CE onward",desc:"While not originating in India, the Quran's reception, translation, and commentary tradition in the subcontinent — through Sufi orders, Mughal patronage, and reformers like Shah Waliullah — became a vast and distinct branch of South Asian Islamic scholarship.",verse:"Whoever does an atom's weight of good shall see it. — Quran 99:7, a verse frequently cited in South Asian Sufi teaching"},
  {icon:"🦁",name:"Panchatantra",period:"c.200 BCE–300 CE",desc:"A collection of interlinked animal fables originally composed to teach statecraft to young princes — among the most widely translated literary works in history, traveling via Persian and Arabic into the Western fable tradition, including Aesop and the Arabian Nights.",verse:"The wise adapt themselves to circumstance, as water shapes itself to the vessel that contains it. — Panchatantra, Book 1"},
  {icon:"🗡️",name:"Devi Mahatmya",period:"c.400–600 CE",desc:"Part of the Markandeya Purana, this 700-verse text is the foundational scripture of Shakta worship, narrating the Goddess Durga's battles against the buffalo-demon Mahishasura. Recited in full during Navaratri and Durga Puja across India every year.",verse:"When the gods could no longer bear the demon's tyranny, their united radiance took form as the Goddess. — Devi Mahatmya 2.9"},
  {icon:"💃",name:"Natya Shastra",period:"c.200 BCE–200 CE",desc:"Bharata Muni's encyclopedic treatise on dramaturgy, dance, music and aesthetics — codifying the theory of rasa (aesthetic emotion) that still underlies Indian classical dance, theatre and even cinema. One of the world's oldest surviving texts on performance theory.",verse:"Natyam bhavati lokasya — drama is a mirror held up to the world, showing both its sorrow and its joy. — Natya Shastra, Ch.1"},
  {icon:"🩺",name:"Sushruta Samhita",period:"c.600 BCE–600 CE (compiled)",desc:"A foundational Sanskrit text of Ayurvedic surgery, describing over 300 surgical procedures, 120 surgical instruments, and techniques including rhinoplasty and cataract surgery — methods that influenced surgical practice from Persia to Europe over the following centuries.",verse:"There is no herb that is not medicine, and no person for whom some herb is not medicine. — Sushruta Samhita, Sutrasthana"},
  {icon:"📿",name:"Brahma Sutras",period:"c.200 BCE–200 CE",desc:"Sage Badarayana's terse 555 aphorisms systematizing the philosophy of the Upanishads into a coherent school — Vedanta. So compressed that nearly every major Hindu philosopher, from Shankara to Ramanuja to Madhva, wrote a full commentary attempting to unpack its meaning.",verse:"Athato brahma jijnasa — now, therefore, the inquiry into Brahman. — Brahma Sutras 1.1.1"},
  {icon:"☸️",name:"Tripitaka (Pali Canon)",period:"c.1st century BCE (written down)",desc:"The earliest complete collection of Buddhist scripture, preserved orally for centuries before being committed to writing in Sri Lanka — its three 'baskets' covering monastic discipline, the Buddha's discourses, and philosophical analysis, forming the doctrinal bedrock of Theravada Buddhism across Asia.",verse:"All that we are is the result of what we have thought. — Dhammapada, Verse 1"},
  {icon:"🪶",name:"Jain Agamas",period:"c.6th–3rd century BCE (oral); later compiled",desc:"The canonical scriptures of Jainism, traditionally said to be the teachings of Mahavira as recorded by his disciples, organizing the philosophy of ahimsa, anekantavada and the path to liberation across dozens of texts — among the oldest continuously practiced religious canons in the world.",verse:"Ahimsa paramo dharma — non-violence is the highest duty. — Acharanga Sutra"},
];

function initTextsGrid(){
  const el=document.getElementById('textsGrid');
  if(!el)return;
  el.innerHTML=SACRED_TEXTS.map(t=>`
    <div class="text-card">
      <div class="text-icon">${t.icon}</div>
      <div class="text-name">${escH(t.name)}</div>
      <div class="text-period">${escH(t.period)}</div>
      <div class="text-desc">${escH(t.desc)}</div>
      <div class="text-verse">${escH(t.verse)}</div>
    </div>
  `).join('');
}

/* ── ON THIS DAY DATA ── */
const ON_THIS_DAY=[
  {month:1,day:26,year:1950,title:"Constitution of India Comes Into Force",text:"India becomes a sovereign republic as the Constitution — the longest written constitution in the world — takes effect, with Dr. Rajendra Prasad sworn in as the first President."},
  {month:1,day:30,year:1948,title:"Assassination of Mahatma Gandhi",text:"Gandhi is shot dead in Delhi by Nathuram Godse while walking to a prayer meeting, five months after Independence — a wound the new nation carried into its founding years."},
  {month:2,day:4,year:1948,title:"Sri Lankan Independence (Regional Echo)",text:"As decolonization swept South Asia following India's freedom, Ceylon (Sri Lanka) gained independence from Britain, part of the same imperial unraveling that began in August 1947."},
  {month:3,day:23,year:1931,title:"Execution of Bhagat Singh, Rajguru, and Sukhdev",text:"Three young revolutionaries are hanged in Lahore Jail for the killing of a British police officer. Bhagat Singh, only 23, became one of the most potent symbols of armed resistance to colonial rule."},
  {month:4,day:6,year:1930,title:"The Salt March Reaches Dandi",text:"Gandhi breaks British salt law by making salt from seawater at Dandi, Gujarat, after a 24-day, 390-km march — launching the Civil Disobedience Movement and a wave of mass arrests."},
  {month:4,day:13,year:1919,title:"Jallianwala Bagh Massacre",text:"British troops under General Dyer open fire without warning on an unarmed gathering in Amritsar, killing hundreds. The massacre radicalized a generation and shattered remaining faith in British justice."},
  {month:5,day:11,year:1998,title:"Pokhran-II Nuclear Tests",text:"India conducts five nuclear tests in the Thar Desert, declaring itself a nuclear weapons state and triggering international sanctions — followed by Pakistan's own tests later that month."},
  {month:5,day:29,year:1953,title:"Everest Summited via the Indian Subcontinent's Door",text:"Tenzing Norgay, a Sherpa born in the shadow of the Himalayas, and Edmund Hillary become the first to summit Mount Everest, forever linking the peak's conquest to the subcontinent."},
  {month:6,day:6,year:1674,title:"Coronation of Shivaji Maharaj",text:"Shivaji Bhonsle is crowned Chhatrapati at Raigad Fort in an elaborate Vedic ceremony, formally founding the Maratha Empire as a sovereign Hindu kingdom defying both Mughal and regional sultanate power."},
  {month:6,day:23,year:1757,title:"Battle of Plassey",text:"Robert Clive's victory over Siraj ud-Daulah, engineered through the betrayal of Mir Jafar, opens the door to nearly two centuries of British rule over the subcontinent."},
  {month:7,day:4,year:1898,title:"Vivekananda Founds Advaita Ashrama",text:"Swami Vivekananda establishes the Advaita Ashrama in the Himalayas to spread Vedanta philosophy worldwide — part of his broader project of reviving Indian spiritual confidence after Chicago 1893."},
  {month:8,day:9,year:1942,title:"Quit India Movement Launched",text:"Congress leaders call for immediate independence and are swiftly arrested. The movement, though crushed within weeks, signals that British rule could no longer be sustained in India."},
  {month:8,day:15,year:1947,title:"Indian Independence",text:"At midnight, India becomes a free nation as Jawaharlal Nehru delivers his 'Tryst with Destiny' speech. The joy is shadowed by Partition, which displaced over 14 million people and killed hundreds of thousands."},
  {month:9,day:24,year:2014,title:"Mangalyaan Enters Mars Orbit",text:"India's Mars Orbiter Mission successfully enters Martian orbit on its first attempt — making ISRO the first space agency in the world to do so, and at a fraction of the cost of comparable missions."},
  {month:10,day:2,year:1869,title:"Birth of Mahatma Gandhi",text:"Mohandas Karamchand Gandhi is born in Porbandar, Gujarat. He would go on to develop satyagraha — non-violent resistance — into a force that reshaped the 20th century's politics of liberation worldwide."},
  {month:10,day:31,year:1984,title:"Assassination of Indira Gandhi",text:"Prime Minister Indira Gandhi is assassinated by her own Sikh bodyguards in retaliation for Operation Blue Star, triggering anti-Sikh riots that killed thousands across northern India."},
  {month:11,day:14,year:1889,title:"Birth of Jawaharlal Nehru",text:"India's first Prime Minister is born in Allahabad. His vision of a secular, scientifically-minded, non-aligned republic would shape Indian state-building for decades after 1947."},
  {month:12,day:6,year:1992,title:"Demolition of the Babri Masjid",text:"A 16th-century mosque in Ayodhya is demolished by a mob of Hindu nationalist activists, triggering nationwide riots and reshaping Indian politics around questions of religion and history for a generation."},
  {month:12,day:16,year:1971,title:"Surrender at Dhaka",text:"Pakistani forces surrender to the Indian Army in Dhaka — the largest military surrender since World War II — ending the Bangladesh Liberation War and creating a new nation."},
  {month:1,day:12,year:1863,title:"Birth of Swami Vivekananda",text:"Born Narendranath Datta in Calcutta, he would go on to introduce Vedanta and Yoga to the Western world and reignite spiritual self-confidence in colonial India."},
  {month:2,day:21,year:1947,title:"Attlee Announces British Withdrawal Date",text:"British Prime Minister Clement Attlee announces that British rule in India will end by June 1948 at the latest — a deadline later accelerated by Mountbatten to August 1947."},
  {month:3,day:12,year:1930,title:"Gandhi Begins the Dandi March",text:"Gandhi sets out from Sabarmati Ashram with 78 followers on a 390 km march to the sea — a calculated act of civil disobedience that would galvanize the entire independence movement."},
  {month:4,day:18,year:1930,title:"Chittagong Armoury Raid",text:"Surya Sen leads a small group of revolutionaries in a coordinated raid on British armouries in Chittagong (now Bangladesh) — a bold, short-lived seizure of colonial weapons and telegraph lines."},
  {month:5,day:1,year:1960,title:"Formation of Maharashtra and Gujarat",text:"The bilingual state of Bombay is split into Maharashtra and Gujarat following the Samyukta Maharashtra Movement — part of the broader linguistic reorganization of Indian states."},
  {month:6,day:5,year:1984,title:"Operation Blue Star",text:"The Indian Army storms the Golden Temple in Amritsar to remove armed Sikh militants, causing significant damage to the shrine and deep, lasting trauma within the Sikh community."},
  {month:7,day:18,year:1947,title:"Indian Independence Act Passed",text:"The British Parliament passes the Indian Independence Act 1947, formally legislating the end of the British Raj and the creation of the dominions of India and Pakistan."},
  {month:8,day:28,year:1845,title:"Founding of the Bombay, Baroda and Central India Railway",text:"One of British India's earliest major railway companies is formed, part of the infrastructure buildout that would, decades later, also serve as an arterial system for the freedom movement's mass mobilization."},
  {month:9,day:11,year:1893,title:"Vivekananda's Chicago Address",text:"Swami Vivekananda opens his address to the Parliament of Religions with 'Sisters and brothers of America' — met with a two-minute standing ovation that announced Indian philosophy to the world stage."},
  {month:10,day:24,year:1945,title:"United Nations Founded with Indian Participation",text:"India, though still a colony, becomes a founding member of the United Nations — an early signal of the international identity it would assert fully after 1947."},
  {month:11,day:26,year:1949,title:"Constitution of India Adopted",text:"The Constituent Assembly formally adopts the Constitution of India, two months before it comes into force — November 26 is now observed as Constitution Day."},
  {month:12,day:23,year:1926,title:"Birth of Lal Bahadur Shastri (commemorative)",text:"India's second Prime Minister, known for the slogan 'Jai Jawan Jai Kisan,' guided the country through the 1965 war before his sudden death in Tashkent in 1966."},
  {month:1,day:1,year:1948,title:"Reserve Bank of India Nationalized",text:"The RBI, originally a privately-owned institution set up in 1935, is brought under government ownership — a quiet but decisive step in independent India building sovereign control over its own monetary policy."},
  {month:1,day:24,year:1950,title:"Jana Gana Mana Adopted as National Anthem",text:"Two days before the Constitution takes effect, the Constituent Assembly formally adopts Rabindranath Tagore's 1911 composition 'Jana Gana Mana' as the national anthem of India."},
  {month:1,day:31,year:1948,title:"Mahatma Gandhi Cremated at Rajghat",text:"A day after his assassination, Gandhi's body is cremated on the banks of the Yamuna before a vast crowd, with the site later consecrated as Rajghat, a national memorial visited by world leaders ever since."},
  {month:2,day:14,year:1931,title:"Gandhi–Irwin Pact Negotiations Begin",text:"Talks between Gandhi and Viceroy Lord Irwin open in Delhi, eventually producing the Gandhi–Irwin Pact of March 1931 — the first time the British negotiated with the Congress as a political equal."},
  {month:2,day:18,year:1946,title:"Royal Indian Navy Mutiny Begins",text:"Ratings of the Royal Indian Navy in Bombay mutiny over conditions and racism, spreading to Karachi and Calcutta within days — a direct aftershock of the INA trials that signalled the British Raj's loosening grip."},
  {month:2,day:20,year:1947,title:"Britain Announces Intent to Transfer Power",text:"Prime Minister Attlee tells the House of Commons that Britain intends to transfer power in India by June 1948 — the opening declaration that sets the irreversible countdown to Independence in motion."},
  {month:3,day:5,year:1931,title:"Gandhi–Irwin Pact Signed",text:"Gandhi agrees to suspend the Civil Disobedience Movement in exchange for the release of political prisoners and the right to make salt for personal use — a negotiated truce ahead of the Second Round Table Conference."},
  {month:3,day:19,year:1956,title:"States Reorganisation Act Debate Concludes in Parliament",text:"Parliament moves toward passing the States Reorganisation Act, which would redraw India's internal map along linguistic lines later that year — the most sweeping administrative redesign since Independence."},
  {month:3,day:29,year:1857,title:"Mangal Pandey's Mutiny at Barrackpore",text:"Sepoy Mangal Pandey attacks his officers at Barrackpore over the greased cartridges controversy, an early spark — weeks before Meerut — in the chain of events that ignites the 1857 Revolt."},
  {month:4,day:1,year:1936,title:"Orissa (Odisha) Becomes a Separate Province",text:"Odisha is carved out of the Bihar and Orissa Province to become India's first province organized explicitly on linguistic lines — a precedent for the far larger linguistic reorganization of the 1950s."},
  {month:4,day:10,year:1919,title:"Curfew and Unrest Grip Amritsar",text:"Days of escalating tension in Amritsar — following the arrest of local leaders and violent clashes — set the stage for the Jallianwala Bagh gathering and massacre that would follow on April 13."},
  {month:4,day:30,year:1857,title:"Sepoys at Meerut Refuse the New Cartridges",text:"Soldiers of the Bengal Army at Meerut refuse to bite the cartridges rumored to be greased with cow and pig fat — the immediate spark, weeks later, for the open mutiny of May 1857."},
  {month:5,day:10,year:1857,title:"Outbreak of the 1857 Revolt at Meerut",text:"Sepoys at Meerut rise in open mutiny, kill their officers, and march on Delhi to proclaim the aged Mughal emperor Bahadur Shah Zafar their leader — the formal beginning of the Great Revolt."},
  {month:5,day:20,year:1498,title:"Vasco da Gama Lands at Calicut",text:"The Portuguese navigator reaches the Malabar coast, opening a direct sea route between Europe and India and inaugurating nearly four centuries of European colonial entanglement in the subcontinent."},
  {month:5,day:24,year:1689,title:"Execution of Sambhaji Maharaj",text:"Shivaji's son and successor Sambhaji is captured and executed by Aurangzeb after refusing to convert or reveal Maratha fort locations — his defiance becoming a lasting symbol of Maratha resistance."},
  {month:6,day:3,year:1947,title:"Mountbatten Plan Announced",text:"Viceroy Lord Mountbatten announces the plan for the partition of British India into two independent states, India and Pakistan, compressing the transfer of power into a matter of weeks."},
  {month:6,day:18,year:1858,title:"Death of Rani Lakshmibai at Gwalior",text:"The Queen of Jhansi falls in battle near Gwalior, fighting British forces to the last — Sir Hugh Rose, the general who defeated her, called her 'the bravest and best' of all the rebel leaders."},
  {month:6,day:21,year:1932,title:"Birth of India's Talkie-Era Studios (commemorative)",text:"Indian cinema's silent-to-sound transition accelerates through the early 1930s, with studios in Bombay, Calcutta, and Madras building a homegrown film industry even as the freedom movement gathered pace."},
  {month:7,day:6,year:1944,title:"Bose Calls Gandhi 'Father of the Nation'",text:"Broadcasting from Azad Hind Radio, Subhas Chandra Bose addresses Mahatma Gandhi as 'Father of the Nation' for the first recorded time — a title that would stick permanently in the decades that followed."},
  {month:7,day:14,year:2023,title:"Chandrayaan-3 Launches Toward the Moon",text:"ISRO launches the Chandrayaan-3 mission from Sriharikota; it would go on to make India the first nation to land near the lunar south pole, weeks later, on 23 August."},
  {month:7,day:23,year:1856,title:"Birth of Bal Gangadhar Tilak",text:"Tilak, who would coin the rallying cry 'Swaraj is my birthright and I shall have it,' is born in Ratnagiri — one of the earliest leaders to popularize the demand for self-rule among the Indian masses."},
  {month:8,day:1,year:1920,title:"Tilak's Death on the Eve of Non-Cooperation",text:"Bal Gangadhar Tilak dies in Bombay just as the Congress, under Gandhi's emerging leadership, moves toward adopting the Non-Cooperation Movement later that year — a generational handover in the freedom struggle."},
  {month:8,day:14,year:1947,title:"Pakistan's Independence at Midnight",text:"Hours before India, the Dominion of Pakistan comes into existence as the subcontinent's partition takes legal effect — the same midnight hour that produced one of history's largest mass migrations."},
  {month:8,day:23,year:2023,title:"Chandrayaan-3 Lands Near the Lunar South Pole",text:"India's Vikram lander touches down softly near the Moon's south pole, making ISRO the first space agency in the world to achieve a landing in that region — and India the fourth nation ever to soft-land on the Moon."},
  {month:9,day:7,year:1857,title:"Siege of Delhi Tightens",text:"British forces besieging rebel-held Delhi during the Great Revolt push closer to the walls through early September, in the lead-up to the city's fall later that month and the end of the Mughal dynasty's nominal rule."},
  {month:9,day:12,year:1897,title:"Battle of Saragarhi",text:"Twenty-one soldiers of the 36th Sikh Regiment, led by Havildar Ishar Singh, defend a remote frontier signal post against thousands of Afghan tribesmen, fighting to the last man in one of the most studied last stands in military history."},
  {month:9,day:23,year:1803,title:"Battle of Assaye",text:"A young Arthur Wellesley — the future Duke of Wellington — defeats a far larger Maratha force at Assaye during the Second Anglo-Maratha War, a victory he later called the best he ever fought, Waterloo included."},
  {month:10,day:8,year:1932,title:"Indian Air Force Established",text:"The Indian Air Force is formed as an auxiliary force of British India with its first flight of six RAF-trained officers — the seed of what would grow into one of the world's largest air forces."},
  {month:10,day:21,year:1943,title:"Azad Hind Government Proclaimed",text:"Subhas Chandra Bose announces the Provisional Government of Free India in Japanese-occupied Singapore, declaring war on Britain and the United States and giving the independence movement its most defiant government-in-exile."},
  {month:10,day:27,year:1947,title:"Instrument of Accession Signed by Jammu and Kashmir",text:"Maharaja Hari Singh signs the Instrument of Accession joining Jammu and Kashmir to India amid a Pakistani-backed tribal invasion, a moment whose unresolved aftermath still shapes South Asian geopolitics."},
  {month:11,day:1,year:1956,title:"Linguistic Reorganization of States Takes Effect",text:"The States Reorganisation Act comes into force, redrawing India's internal boundaries along linguistic lines and creating, among others, a unified Andhra Pradesh, Kerala, and a reorganized Bombay State."},
  {month:11,day:9,year:1951,title:"Vinoba Bhave's Bhoodan Movement Spreads Across India",text:"Vinoba Bhave's land-gift movement, begun that year to redistribute land voluntarily to the landless, grows into one of independent India's most distinctive grassroots social reform efforts of the 1950s."},
  {month:11,day:30,year:1858,title:"Capture of Gwalior Ends the Major Phase of the 1857 Revolt",text:"British forces retake Gwalior from rebel leaders including Rani Lakshmibai's allies, effectively closing the last major battlefield chapter of the Great Revolt, though scattered resistance continued for months."},
  {month:12,day:4,year:1971,title:"India Formally Enters the 1971 War",text:"Following Pakistani air strikes on Indian airbases, India formally enters the war in support of the Bangladesh independence movement — a conflict that would end within two weeks in the Dhaka surrender."},
  {month:12,day:12,year:1911,title:"Delhi Durbar Proclaims the Capital's Future Shift",text:"At a grand ceremonial durbar, King George V is presented as Emperor of India, and the British announce the decision to shift the colonial capital from Calcutta to a newly planned Delhi."},
  {month:12,day:30,year:1906,title:"All-India Muslim League Founded",text:"The All-India Muslim League is established in Dhaka to safeguard Muslim political interests under colonial rule — an organization whose trajectory would lead, four decades later, to the creation of Pakistan."},
];

function fmtOtdDate(m,d){
  const months=["January","February","March","April","May","June","July","August","September","October","November","December"];
  return months[m-1]+" "+d;
}
function initOnThisDay(){
  const card=document.getElementById('otdCard');
  if(!card)return;
  const now=new Date();
  const m=now.getMonth()+1,d=now.getDate();
  let pool=ON_THIS_DAY.filter(e=>e.month===m&&e.day===d);
  let exact=true;
  if(pool.length===0){exact=false;pool=shuffleArr(ON_THIS_DAY).slice(0,8);}
  let idx=0;
  function render(){
    const e=pool[idx%pool.length];
    card.innerHTML=`
      <div class="otd-datelabel">${exact?('Today — '+fmtOtdDate(m,d)):('No exact record for '+fmtOtdDate(m,d)+' — drawn from across the Chronicle')}</div>
      <div class="otd-year">${e.year}</div>
      <div class="otd-title">${escH(e.title)}</div>
      <div class="otd-text">${escH(e.text)}</div>
      <div class="otd-controls">
        <button class="otd-shuffle-btn" id="otdShuffleBtn">${pool.length>1?'Show Another':'Refresh'}</button>
        <div class="otd-counter">${idx%pool.length+1} / ${pool.length}</div>
      </div>
    `;
    document.getElementById('otdShuffleBtn')?.addEventListener('click',()=>{idx++;render();});
  }
  render();
}

/* ── QUOTE WALL ── */


/* ── GLOSSARY: quick-reference terms spanning all eras, searchable and filterable by category ── */
const GLOSSARY=[
  {term:"Mahajanapada",cat:"polity",def:"One of sixteen major kingdoms or oligarchic republics that dominated northern India c.600–300 BCE, including Magadha, Kosala, and Vajji — the political landscape the Buddha and Mahavira were born into."},
  {term:"Janapada",cat:"polity",def:"Literally 'where the tribe sets foot' — an early Vedic-era territorial/tribal settlement, the smaller precursor unit that later consolidated into the larger Mahajanapadas."},
  {term:"Varna",cat:"society",def:"The fourfold social classification of ancient Indian society — Brahmin, Kshatriya, Vaishya, Shudra — distinct in origin from the much more rigid and hereditary caste (jati) system that developed over later centuries."},
  {term:"Jati",cat:"society",def:"Birth-based sub-community or caste, the lived social unit of caste identity in practice, distinct from and far more numerous than the four broad varna categories."},
  {term:"Dharma",cat:"philosophy",def:"A foundational concept spanning duty, cosmic order, righteousness and natural law — its exact meaning shifts by context, school of thought, and era, making it one of the hardest Sanskrit terms to translate into a single English word."},
  {term:"Artha",cat:"philosophy",def:"One of the four traditional aims of life in Hindu thought (alongside dharma, kama, and moksha) — denoting wealth, material prosperity, and the pursuit of worldly success, most systematically treated in Kautilya's Arthashastra."},
  {term:"Moksha",cat:"philosophy",def:"Liberation from the cycle of rebirth (samsara) — the ultimate spiritual goal shared, with differing paths, across Hindu, Buddhist, and Jain traditions."},
  {term:"Samsara",cat:"philosophy",def:"The cycle of birth, death and rebirth that Indian philosophical traditions generally treat as the default condition of existence, from which moksha or nirvana offers release."},
  {term:"Sangha",cat:"religion",def:"Originally the Buddhist monastic community founded by the Buddha; the term later broadened to describe any organized religious or political assembly, including early republics."},
  {term:"Stupa",cat:"religion",def:"A dome-shaped Buddhist commemorative structure, often housing relics of the Buddha or revered monks — Sanchi Stupa, commissioned under Ashoka, remains one of the oldest stone structures in India."},
  {term:"Vihara",cat:"religion",def:"A Buddhist monastery, often built near stupas, that combined residential quarters for monks with teaching and meditation halls — many evolved into major centres of learning like Nalanda."},
  {term:"Diwan",cat:"administration",def:"A chief minister or finance administrator in Mughal and later princely-state governments — a role distinct from but often as powerful as the ruler himself, as seen with Visvesvaraya's tenure in Mysore."},
  {term:"Nizam",cat:"administration",def:"The hereditary title of the rulers of Hyderabad state under the Asaf Jahi dynasty (1724–1948) — derived from 'Nizam-ul-Mulk,' meaning administrator of the realm, originally a Mughal viceregal title."},
  {term:"Peshwa",cat:"administration",def:"The hereditary prime ministerial office of the Maratha Empire that, from the early 18th century onward, effectively became the empire's real seat of power, eclipsing the ceremonial Chhatrapati kings."},
  {term:"Subahdar",cat:"administration",def:"A provincial governor in the Mughal administrative system, overseeing a 'subah' (province) — a structure later partly inherited and adapted by British colonial administration."},
  {term:"Zamindar",cat:"administration",def:"A landholding intermediary who collected revenue from peasants on behalf of the state, a role hugely expanded and formalized under British rule through the Permanent Settlement of 1793 in Bengal."},
  {term:"Doctrine of Lapse",cat:"colonial",def:"A British East India Company policy under Lord Dalhousie allowing annexation of any princely state whose ruler died without a 'natural' male heir, denying adopted heirs — used to annex Jhansi and Satara, and a direct trigger for the 1857 Revolt."},
  {term:"Subsidiary Alliance",cat:"colonial",def:"A system devised by Governor-General Wellesley requiring Indian princely states to accept British troops and a British Resident in exchange for 'protection' — effectively surrendering sovereignty while appearing nominally independent."},
  {term:"Diwani Rights",cat:"colonial",def:"The right to collect revenue, granted to the East India Company over Bengal, Bihar and Odisha by the Mughal emperor after the 1764 Battle of Buxar — the legal/financial foundation of British colonial rule in India."},
  {term:"Permanent Settlement",cat:"colonial",def:"An 1793 British policy fixing land revenue rates permanently in Bengal, intended to create a stable landlord class loyal to the Company — it instead caused widespread peasant hardship and land dispossession over time."},
  {term:"Swaraj",cat:"freedom-struggle",def:"Self-rule — the core rallying word of the Indian independence movement, popularised by Tilak's slogan 'Swaraj is my birthright' and later central to Gandhi's vision of self-governance extending beyond mere political independence."},
  {term:"Satyagraha",cat:"freedom-struggle",def:"Gandhi's philosophy and method of nonviolent resistance, literally 'holding onto truth' — combining civil disobedience, non-cooperation, and self-suffering as tools of political and moral persuasion."},
  {term:"Swadeshi",cat:"freedom-struggle",def:"The movement to boycott British goods and promote indigenously made products, beginning prominently during the 1905 Partition of Bengal protests and later woven into Gandhi's khadi and spinning-wheel campaigns."},
  {term:"Hartal",cat:"freedom-struggle",def:"A general strike or mass shutdown of shops, schools, and offices used as a tool of political protest throughout the freedom movement and still common in Indian political life today."},
  {term:"Purna Swaraj",cat:"freedom-struggle",def:"'Complete self-rule' — the formal declaration of full independence (rather than dominion status) adopted by the Indian National Congress at its 1929 Lahore session, marked annually as Independence Day until 1947 made it real."},
  {term:"Quit India Movement",cat:"freedom-struggle",def:"The mass civil disobedience campaign launched by Gandhi in August 1942 demanding immediate British withdrawal, met with widespread arrests of Congress leadership and significant, sometimes violent, public unrest."},
  {term:"Doctrine of Ahimsa",cat:"philosophy",def:"The principle of non-violence toward all living beings, central to Jainism, deeply emphasized in Buddhism, and adopted by Gandhi as a political weapon — connecting ancient religious ethics directly to 20th-century anti-colonial strategy."},
  {term:"Anekantavada",cat:"philosophy",def:"The Jain doctrine of 'many-sidedness' — the idea that truth and reality are complex and can be approached from multiple, sometimes seemingly contradictory, valid perspectives simultaneously."},
  {term:"Advaita",cat:"philosophy",def:"Literally 'non-dualism' — Shankaracharya's school of Vedanta holding that the individual soul (atman) and ultimate reality (Brahman) are fundamentally one and the same, with apparent separateness being illusory (maya)."},
  {term:"Bhakti",cat:"religion",def:"A devotional approach to spirituality emphasizing direct personal love for a chosen deity over ritual or abstract philosophy — the dominant force behind the centuries-long Bhakti Movement spanning saints from Kabir to Mirabai to Tukaram."},
  {term:"Sufism",cat:"religion",def:"The mystical dimension of Islam emphasizing direct personal experience of the divine through love, music, and poetry — Sufi orders (silsilas) became major bridges of cultural exchange in medieval Indo-Islamic society."},
  {term:"Akhand Bharat",cat:"modern-politics",def:"Literally 'undivided India' — a term referring to the geographic and cultural vision of South Asia as a single civilizational unit prior to Partition, used today in various political and cultural contexts."},
  {term:"Five-Year Plan",cat:"modern-politics",def:"Centralized economic planning periods, modeled partly on Soviet planning, used by India from 1951 (under the Planning Commission) until the system was replaced by the NITI Aayog framework in 2015."},
  {term:"Doctrine of Basic Structure",cat:"modern-politics",def:"A judicial principle established by the Supreme Court in the 1973 Kesavananda Bharati case, holding that Parliament cannot amend the Constitution in ways that destroy its fundamental, 'basic' framework — a landmark check on legislative power."},
  {term:"Non-Alignment",cat:"modern-politics",def:"India's Cold War-era foreign policy stance, championed by Nehru, of avoiding formal alliance with either the US-led or Soviet-led blocs while engaging independently with both — formalized through the Non-Aligned Movement founded in 1961."},
  {term:"Line of Control (LoC)",cat:"modern-politics",def:"The de facto military boundary dividing Indian and Pakistani-controlled Kashmir, established after the 1948 ceasefire and adjusted after the 1971 war — distinct from an internationally recognized border, and the flashpoint for repeated conflicts."},
];
function initGlossary(){
  const eraStrip=document.getElementById('eraStrip');
  if(eraStrip&&typeof ERAS!=='undefined'){
    eraStrip.innerHTML=ERAS.map(era=>`
      <div class="era-strip-item" data-query="${escH(era.title)}" data-wiki="${escH(era.wiki)}" title="Click to explore ${escH(era.title)}">
        <div class="era-strip-dot"></div>
        <div class="era-strip-range">${escH(era.range)}</div>
        <div class="era-strip-title">${escH(era.title)}</div>
        <div class="era-strip-blurb">${escH(era.blurb)}</div>
      </div>
    `).join('');
    eraStrip.querySelectorAll('.era-strip-item').forEach(item=>{
      item.addEventListener('click',()=>{
        const t=item.dataset.query, w=item.dataset.wiki;
        selectMode('topic');
        if(typeof queryInput!=='undefined'){queryInput.value=t;}
        document.getElementById('gateway-sec')?.scrollIntoView({behavior:'smooth',block:'start'});
        setTimeout(()=>runQuery(t,w||t),350);
      });
    });
  }

  const grid=document.getElementById('glossaryGrid');
  const searchEl=document.getElementById('glossarySearch');
  const chipsEl=document.getElementById('glossaryChips');
  const countEl=document.getElementById('glossaryCount');
  if(!grid||!searchEl)return;
  const CAT_LABEL={polity:"Polity",society:"Society",philosophy:"Philosophy",religion:"Religion",administration:"Administration",colonial:"Colonial",'freedom-struggle':"Freedom Struggle",'modern-politics':"Modern Politics"};
  let activeCat='all';
  function render(){
    const q=(searchEl.value||'').trim().toLowerCase();
    const filtered=GLOSSARY.filter(g=>{
      const matchesCat=activeCat==='all'||g.cat===activeCat;
      const matchesQ=!q||g.term.toLowerCase().includes(q)||g.def.toLowerCase().includes(q);
      return matchesCat&&matchesQ;
    });
    countEl.textContent=filtered.length+(filtered.length===1?' term':' terms');
    grid.innerHTML=filtered.map(g=>`
      <div class="gloss-card" data-term="${escH(g.term)}">
        <div class="gloss-top"><span class="gloss-term">${escH(g.term)}</span><span class="gloss-cat-tag">${escH(CAT_LABEL[g.cat]||g.cat)}</span></div>
        <p class="gloss-def">${escH(g.def)}</p>
        <div class="gloss-more">Explore further →</div>
      </div>
    `).join('')||(q?`<div class="gloss-empty">
        <p>"${escH(searchEl.value.trim())}" isn't in our curated glossary yet.</p>
        <button type="button" class="gloss-fallback-btn" id="glossFallbackBtn">Search the full archive instead →</button>
      </div>`:'<div class="gloss-empty">No terms match that category yet.</div>');
    const fallbackBtn=document.getElementById('glossFallbackBtn');
    if(fallbackBtn){
      fallbackBtn.addEventListener('click',()=>{
        const t=searchEl.value.trim();
        document.getElementById('gateway-sec')?.scrollIntoView({behavior:'smooth',block:'start'});
        setTimeout(()=>switchToTopicAndSearch(t),350);
      });
    }
    grid.querySelectorAll('.gloss-card').forEach(card=>{
      card.addEventListener('click',()=>{
        const t=card.dataset.term;
        selectMode('topic');
        if(typeof queryInput!=='undefined'){queryInput.value=t;}
        document.getElementById('gateway-sec')?.scrollIntoView({behavior:'smooth',block:'start'});
        setTimeout(()=>runQuery(t,t),350);
      });
    });
  }
  searchEl.addEventListener('input',render);
  chipsEl.querySelectorAll('.gloss-chip').forEach(chip=>{
    chip.addEventListener('click',()=>{
      chipsEl.querySelectorAll('.gloss-chip').forEach(c=>c.classList.remove('active'));
      chip.classList.add('active');
      activeCat=chip.dataset.cat;
      render();
    });
  });
  render();
}


initWisdomBand();
initQuoteTicker();
initPhilosopherCards();
initWomenGrid();
initBattleScroll();
initOpsGrid();
initScienceGrid();
initTextsGrid();
initOnThisDay();
initGlossary();

})();
