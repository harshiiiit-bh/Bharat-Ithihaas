// Legacy module: features/timeline/timeline
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { applyEraTheme } from '../../data/era-themes.mjs';
import { escH } from '../gate/gate-shell.mjs';
import { selectMode } from '../search/gateway.mjs';
import { BLOCK, HIST_BOOST } from '../../services/wikipedia.mjs';
import { getExtract, getLinks, smartSearch, wF } from '../../services/wikipedia-api.mjs';
import { figNames } from '../../utils/text.mjs';
import { runQuery } from '../search/run-query.mjs';

(function(){
  const waveWrap=document.getElementById('ytWaveWrap');
  const waveSvg=document.getElementById('ytWaveSvg');
  const yearBubble=document.getElementById('ytYearBubble');
  const yearDisplay=document.getElementById('ytYearDisplay');
  const eraNameEl=document.getElementById('ytEraName');
  const panel=document.getElementById('ytPanel');
  const presetsWrap=document.getElementById('ytPresets');
  if(!waveSvg) return;

  const MIN=-3000, MAX=2026;
  let currentYear=1948;

  // ─── WAVE MATH ─────────────────────────────────────────────────────────────
  const VW=1000, VH=130;      // SVG viewBox — taller than before so curve + labels don't collide
  const WAVE_AMP=16;          // wave amplitude (px in viewBox) — slightly gentler curve
  const WAVE_MID=52;          // curve rides in the upper portion; markers sit in a clear row below
  const WAVE_PERIODS=2;       // fewer cycles = a calmer, easier-to-track wave

  // Compute the y position on the wave for a given x position (0–VW)
  function waveY(x){ return WAVE_MID - WAVE_AMP * Math.sin((x/VW)*WAVE_PERIODS*2*Math.PI); }

  // Map a year to an x position in the SVG viewBox
  function yearToX(y){ return ((y-MIN)/(MAX-MIN))*VW; }
  function xToYear(x){ return Math.round(MIN + (x/VW)*(MAX-MIN)); }

  // Build a smooth SVG path string for the wave
  function buildWavePath(){
    const steps=200;
    let d=`M 0 ${waveY(0).toFixed(2)}`;
    for(let i=1;i<=steps;i++){
      const x=i*(VW/steps);
      d+=` L ${x.toFixed(2)} ${waveY(x).toFixed(2)}`;
    }
    return d;
  }

  // ─── YEAR LABELS (key years on wave) ───────────────────────────────────────
  const MARKER_YEARS=[
    {y:-3000,lbl:'3000 BCE'},
    {y:-2000,lbl:'2000 BCE'},
    {y:-1000,lbl:'1000 BCE'},
    {y:0,lbl:'0'},
    {y:1000,lbl:'1000 CE'},
    {y:1500,lbl:'1500 CE'},
    {y:2000,lbl:'2000 CE'},
    {y:2026,lbl:'TODAY'},
  ];

  // ─── BUILD THE SVG ─────────────────────────────────────────────────────────
  function buildWaveSvg(){
    waveSvg.innerHTML='';

    // Gradient definitions
    const defs=document.createElementNS('http://www.w3.org/2000/svg','defs');
    // Linear gradient for wave stroke
    const grad=document.createElementNS('http://www.w3.org/2000/svg','linearGradient');
    grad.setAttribute('id','waveGrad');grad.setAttribute('x1','0');grad.setAttribute('x2','1');
    const stops=[
      {off:'0%',col:'#C99A4A'},{off:'18%',col:'#DFA840'},{off:'40%',col:'#2EC4B6'},
      {off:'65%',col:'#9B7BE0'},{off:'82%',col:'#E05C42'},{off:'100%',col:'#FF6040'}
    ];
    stops.forEach(s=>{
      const stop=document.createElementNS('http://www.w3.org/2000/svg','stop');
      stop.setAttribute('offset',s.off);stop.setAttribute('stop-color',s.col);
      grad.appendChild(stop);
    });
    defs.appendChild(grad);
    // Glow filter
    const filt=document.createElementNS('http://www.w3.org/2000/svg','filter');
    filt.setAttribute('id','waveGlow');filt.setAttribute('x','-20%');filt.setAttribute('y','-200%');
    filt.setAttribute('width','140%');filt.setAttribute('height','500%');
    const fe=document.createElementNS('http://www.w3.org/2000/svg','feGaussianBlur');
    fe.setAttribute('stdDeviation','2.5');fe.setAttribute('result','blur');
    filt.appendChild(fe);
    defs.appendChild(filt);
    waveSvg.appendChild(defs);

    // Glow path (blurred copy behind)
    const glowPath=document.createElementNS('http://www.w3.org/2000/svg','path');
    glowPath.setAttribute('d',buildWavePath());
    glowPath.setAttribute('fill','none');
    glowPath.setAttribute('stroke','url(#waveGrad)');
    glowPath.setAttribute('stroke-width','5');
    glowPath.setAttribute('opacity','0.4');
    glowPath.setAttribute('filter','url(#waveGlow)');
    waveSvg.appendChild(glowPath);

    // Main wave path
    const mainPath=document.createElementNS('http://www.w3.org/2000/svg','path');
    mainPath.setAttribute('d',buildWavePath());
    mainPath.setAttribute('fill','none');
    mainPath.setAttribute('stroke','url(#waveGrad)');
    mainPath.setAttribute('stroke-width','2.5');
    mainPath.setAttribute('stroke-linecap','round');
    waveSvg.appendChild(mainPath);

    // Year marker dots + connector ticks + labels on a clean fixed baseline (decongested from the curve)
    const LABEL_BASELINE=VH-14;
    MARKER_YEARS.forEach(m=>{
      const mx=yearToX(m.y);
      const my=waveY(mx);
      // dot on the curve itself
      const circle=document.createElementNS('http://www.w3.org/2000/svg','circle');
      circle.setAttribute('cx',mx.toFixed(2));circle.setAttribute('cy',my.toFixed(2));
      circle.setAttribute('r','4');circle.setAttribute('class','yt-wave-dot');
      waveSvg.appendChild(circle);
      // faint connector tick from curve down to the label row
      const tick=document.createElementNS('http://www.w3.org/2000/svg','line');
      tick.setAttribute('x1',mx.toFixed(2));tick.setAttribute('y1',(my+5).toFixed(2));
      tick.setAttribute('x2',mx.toFixed(2));tick.setAttribute('y2',(LABEL_BASELINE-7).toFixed(2));
      tick.setAttribute('stroke','rgba(234,227,213,0.12)');tick.setAttribute('stroke-width','1');
      waveSvg.appendChild(tick);
      // label sits on a single fixed row beneath, never overlapping the curve or each other
      const text=document.createElementNS('http://www.w3.org/2000/svg','text');
      text.setAttribute('x',mx.toFixed(2));text.setAttribute('y',LABEL_BASELINE.toFixed(2));
      text.setAttribute('class','yt-wave-label');
      text.setAttribute('text-anchor','middle');
      text.setAttribute('fill','rgba(173,165,151,0.75)');
      text.setAttribute('font-size','8');
      text.setAttribute('font-family','JetBrains Mono,monospace');
      text.textContent=m.lbl;
      waveSvg.appendChild(text);
    });

    // Draggable node (group, moved by JS)
    const nodeG=document.createElementNS('http://www.w3.org/2000/svg','g');
    nodeG.setAttribute('id','ytWaveNode');nodeG.setAttribute('cursor','grab');
    // outer pulsing halo
    const halo=document.createElementNS('http://www.w3.org/2000/svg','circle');
    halo.setAttribute('r','16');halo.setAttribute('class','yt-node-glow');
    // ring
    const ring=document.createElementNS('http://www.w3.org/2000/svg','circle');
    ring.setAttribute('r','10');ring.setAttribute('class','yt-node-ring');
    // core dot
    const core=document.createElementNS('http://www.w3.org/2000/svg','circle');
    core.setAttribute('r','5');core.setAttribute('class','yt-node-core');
    nodeG.appendChild(halo);nodeG.appendChild(ring);nodeG.appendChild(core);
    waveSvg.appendChild(nodeG);

    // Position the node at current year
    positionNode(currentYear);
  }

  // ─── POSITION NODE + BUBBLE ─────────────────────────────────────────────────
  function positionNode(yr){
    const nodeG=document.getElementById('ytWaveNode');
    if(!nodeG) return;
    const x=yearToX(yr);
    const y=waveY(x);
    nodeG.setAttribute('transform',`translate(${x.toFixed(2)},${y.toFixed(2)})`);

    // Position the year bubble (in pixel space)
    const svgRect=waveSvg.getBoundingClientRect();
    const wrapRect=waveWrap.getBoundingClientRect();
    const svgW=svgRect.width, svgH=svgRect.height;
    const pxX=(x/VW)*svgW;
    const pxY=(y/VH)*svgH;
    const relLeft=svgRect.left-wrapRect.left+pxX;
    const relTop=svgRect.top-wrapRect.top+pxY;
    yearBubble.style.left=relLeft+'px';
    yearBubble.style.top=relTop+'px';
  }

  // ─── PRESETS ────────────────────────────────────────────────────────────────
  const PRESETS=[
    {label:'🦁 Indus Valley',year:-2000},
    {label:'🏛 Mauryan',year:-260},
    {label:'✨ Gupta',year:400},
    {label:'🕌 Delhi Sultanate',year:1300},
    {label:'🌙 Mughal Era',year:1650},
    {label:'🇬🇧 British Raj',year:1850},
    {label:'🇮🇳 Independence',year:1947},
    {label:'🌐 Today',year:2026},
  ];
  PRESETS.forEach(p=>{
    const b=document.createElement('button');
    b.className='yt-preset-btn';
    b.innerHTML=p.label;
    b.addEventListener('click',()=>{ currentYear=p.year; positionNode(currentYear); updateDisplayOnly(currentYear); commitYear(currentYear,true); });
    presetsWrap.appendChild(b);
  });

  // ─── DRAG HANDLING ──────────────────────────────────────────────────────────
  let isDragging=false;

  function xFromEvent(e){
    const rect=waveSvg.getBoundingClientRect();
    const clientX=e.touches?e.touches[0].clientX:e.clientX;
    const ratio=Math.max(0,Math.min(1,(clientX-rect.left)/rect.width));
    return ratio*VW;
  }

  function onDragStart(e){
    isDragging=true;
    waveSvg.style.cursor='grabbing';
    e.preventDefault();
    onDragMove(e);
  }
  function onDragMove(e){
    if(!isDragging)return;
    e.preventDefault();
    const x=xFromEvent(e);
    currentYear=Math.max(MIN,Math.min(MAX,xToYear(x)));
    positionNode(currentYear);
    updateDisplayOnly(currentYear);
    scheduleFetch(currentYear);
  }
  function onDragEnd(){
    isDragging=false;
    waveSvg.style.cursor='';
  }

  waveSvg.addEventListener('mousedown',onDragStart);
  document.addEventListener('mousemove',onDragMove);
  document.addEventListener('mouseup',onDragEnd);
  waveSvg.addEventListener('touchstart',onDragStart,{passive:false});
  document.addEventListener('touchmove',onDragMove,{passive:false});
  document.addEventListener('touchend',onDragEnd);

  // Reposition node on window resize
  window.addEventListener('resize',()=>{ buildWaveSvg(); positionNode(currentYear); },{ passive:true });

  // ─── YEAR LABEL ─────────────────────────────────────────────────────────────
  function yearLabel(y){
    if(y<0) return Math.abs(y)+' BCE';
    if(y===0) return '1 CE';
    if(y>=2026) return 'Present Day';
    return y+' CE';
  }

  function updateDisplayOnly(y){
    const lbl=yearLabel(y);
    yearDisplay.textContent=lbl;
    const theme=applyEraTheme(y);
    eraNameEl.textContent=theme.name;
    // Sync bubble label color to accent
    yearDisplay.style.color='var(--t-accent)';
  }

  // ─── WIKIPEDIA DATA ─────────────────────────────────────────────────────────
  const YEAR_TOPICS=[
    {year:-2600,topic:'Indus Valley Civilisation'},
    {year:-1500,topic:'Vedic period'},
    {year:-900,topic:'Kuru Kingdom'},
    {year:-599,topic:'Mahajanapadas'},
    {year:-563,topic:'Gautama Buddha'},
    {year:-326,topic:'Nanda Empire'},
    {year:-321,topic:'Maurya Empire'},
    {year:-268,topic:'Ashoka'},
    {year:-184,topic:'Shunga Empire'},
    {year:-100,topic:'Indo-Greek Kingdom'},
    {year:30,topic:'Kushan Empire'},
    {year:320,topic:'Gupta Empire'},
    {year:380,topic:'Chandragupta II'},
    {year:606,topic:'Harsha'},
    {year:712,topic:'Umayyad campaigns in India'},
    {year:850,topic:'Chola Empire'},
    {year:985,topic:'Rajaraja I'},
    {year:1024,topic:'Mahmud of Ghazni'},
    {year:1192,topic:'Second Battle of Tarain'},
    {year:1206,topic:'Delhi Sultanate'},
    {year:1290,topic:'Khalji dynasty'},
    {year:1336,topic:'Vijayanagara Empire'},
    {year:1398,topic:"Timur's invasion of India"},
    {year:1498,topic:'Vasco da Gama'},
    {year:1526,topic:'First Battle of Panipat'},
    {year:1556,topic:'Akbar'},
    {year:1600,topic:'East India Company'},
    {year:1632,topic:'Taj Mahal'},
    {year:1658,topic:'Aurangzeb'},
    {year:1674,topic:'Shivaji'},
    {year:1707,topic:'Maratha Empire'},
    {year:1757,topic:'Battle of Plassey'},
    {year:1761,topic:'Third Battle of Panipat'},
    {year:1799,topic:'Siege of Seringapatam'},
    {year:1857,topic:'Indian Rebellion of 1857'},
    {year:1885,topic:'Indian National Congress'},
    {year:1919,topic:'Jallianwala Bagh massacre'},
    {year:1930,topic:'Salt March'},
    {year:1942,topic:'Quit India Movement'},
    {year:1947,topic:'Partition of India'},
    {year:1948,topic:'Assassination of Mahatma Gandhi'},
    {year:1950,topic:'Constitution of India'},
    {year:1962,topic:'Sino-Indian War'},
    {year:1971,topic:'Indo-Pakistani War of 1971'},
    {year:1984,topic:'Operation Blue Star'},
    {year:1991,topic:'Economic liberalisation in India'},
    {year:1999,topic:'Kargil War'},
    {year:2008,topic:'2008 Mumbai attacks'},
    {year:2020,topic:'COVID-19 pandemic in India'},
    {year:2026,topic:'India'}
  ];

  function nearestTopic(y){
    let best=YEAR_TOPICS[0], bestDist=Infinity;
    for(const entry of YEAR_TOPICS){
      const d=Math.abs(entry.year-y);
      if(d<bestDist){bestDist=d;best=entry;}
    }
    return best;
  }
  function searchTermFor(y){
    const exact=YEAR_TOPICS.find(e=>e.year===y);
    if(exact) return{term:exact.topic,exact:true,mappedYear:exact.year};
    const near=nearestTopic(y);
    return{term:near.topic,exact:false,mappedYear:near.year};
  }

  // Get a few nearby topic entries for Related Events / Timeline Cards
  function nearbyTopics(y,count=6){
    const sorted=[...YEAR_TOPICS].sort((a,b)=>Math.abs(a.year-y)-Math.abs(b.year-y));
    return sorted.slice(1,count+1); // exclude the exact match itself
  }

  // ─── SAME-YEAR EVENTS — live Wikipedia search for *other* things that happened in this exact year ──
  // The curated YEAR_TOPICS list only holds one headline topic per year. To answer "what ELSE happened
  // this year", we search Wikipedia directly for the year string + India-history context, then filter
  // out whatever the headline topic already is.
  const _sameYearCache={};
  function yearSearchString(y){
    if(y<0) return Math.abs(y)+' BCE';
    return String(y);
  }
  async function fetchSameYearEvents(y,excludeTitle){
    if(_sameYearCache[y]) return _sameYearCache[y];
    const yrStr=yearSearchString(y);
    const queries=[yrStr+' India history',yrStr+' India'];
    const results=await Promise.all(queries.map(q=>
      wF({action:'query',list:'search',srsearch:q,srlimit:10}).catch(()=>({query:{search:[]}}))
    ));
    let hits=results.flatMap(r=>r.query?.search||[]);
    const seen=new Set();
    hits=hits.filter(h=>{
      if(BLOCK.test(h.title)||BLOCK.test(h.snippet||''))return false;
      if(excludeTitle&&h.title.toLowerCase()===excludeTitle.toLowerCase())return false;
      if(/list of|index of|disambiguation/i.test(h.title))return false;
      const k=h.title.toLowerCase();
      if(seen.has(k))return false;seen.add(k);return true;
    });
    // prefer hits whose snippet actually mentions the year, then by history relevance
    hits.sort((a,b)=>{
      const aYr=(a.snippet||'').includes(yrStr)?1:0, bYr=(b.snippet||'').includes(yrStr)?1:0;
      if(aYr!==bYr)return bYr-aYr;
      const aH=HIST_BOOST.test(a.title+' '+(a.snippet||''))?1:0, bH=HIST_BOOST.test(b.title+' '+(b.snippet||''))?1:0;
      return bH-aH;
    });
    const top=hits.slice(0,5).map(h=>({
      title:h.title,
      snippet:(h.snippet||'').replace(/<[^>]+>/g,'').replace(/\s*\([^)]*\)/g,'').trim()
    }));
    _sameYearCache[y]=top;
    return top;
  }

  const REST='https://en.wikipedia.org/api/rest_v1/page/summary/';
  async function fetchWikiSummary(title){
    const r=await fetch(REST+encodeURIComponent(title.replace(/ /g,'_')),{headers:{Accept:'application/json'}});
    if(!r.ok)throw new Error('Wiki error '+r.status);
    const d=await r.json();
    if(d.type&&/disambiguation/i.test(d.type)) throw new Error('Disambiguation');
    return d;
  }
  async function resolveSummary(term){
    try{ return await fetchWikiSummary(term); }
    catch(e){
      if(typeof smartSearch==='function'){
        const hits=await smartSearch(term);
        if(hits&&hits.length) return await fetchWikiSummary(hits[0].title);
      }
      throw e;
    }
  }

  // ─── TEXT EXTRACTION HELPERS ─────────────────────────────────────────────────
  function buildQuickSummary(paras){
    const lead=(paras[0]||'');
    const sentences=lead.split(/(?<=[.!?])\s+/).filter(s=>s.trim().length>0);
    return sentences.slice(0,3).join(' ').replace(/\s*\([^)]*\)/g,'').trim();
  }
  function buildKeyPoints(paras){
    const sentences=paras.join(' ').split(/(?<=[.!?])\s+/)
      .map(s=>s.replace(/\s*\([^)]*\)/g,'').trim())
      .filter(s=>s.length>15&&s.length<170);
    const seen=new Set();
    const scored=sentences.filter(s=>{
      const k=s.toLowerCase().slice(0,40);
      if(seen.has(k))return false;seen.add(k);return true;
    }).map(s=>{
      let score=0;
      if(/\b\d{1,2}\s+(January|February|March|April|May|June|July|August|September|October|November|December)\b/i.test(s))score+=4;
      if(/\b\d{3,4}\s*(BCE|CE)?\b/.test(s))score+=3;
      if(/[A-Z][a-z]+\s[A-Z][a-z]+/.test(s))score+=2;
      if(/\b(was|were|became|founded|died|killed|signed|declared|defeated|captured|built|ruled)\b/i.test(s))score+=1;
      if(s.length<110)score+=1;
      return{s,score};
    });
    scored.sort((a,b)=>b.score-a.score);
    return scored.slice(0,6).map(x=>x.s);
  }
  function buildImportantDates(paras,fallbackYear){
    const sentences=paras.join(' ').split(/(?<=[.!?])\s+/).map(s=>s.trim()).filter(Boolean);
    const MONTH_RX='(January|February|March|April|May|June|July|August|September|October|November|December)';
    const dateRx=new RegExp('\\b'+MONTH_RX+'\\s+\\d{1,2},?\\s+(\\d{3,4})\\b|\\b\\d{1,2}\\s+'+MONTH_RX+'\\s+(\\d{3,4})\\b|\\b(\\d{3,4})\\s*(BCE)\\b|\\b(1[0-9]{3}|20[0-2][0-9])\\b','gi');
    const found=[];
    sentences.forEach(sent=>{
      let m;dateRx.lastIndex=0;
      while((m=dateRx.exec(sent))){
        const yrStr=[m[2],m[4],m[5],m[7]].find(g=>g&&/^\d+$/.test(g));
        if(!yrStr)continue;
        const isBce=!!m[6];
        const yearNum=isBce?-parseInt(yrStr):parseInt(yrStr);
        found.push({year:yearNum,label:isBce?Math.abs(yearNum)+' BCE':yearNum+'',snippet:sent.replace(/\s*\([^)]*\)/g,'').trim()});
      }
    });
    const byYear={};
    found.forEach(f=>{if(!byYear[f.year]||f.snippet.length<byYear[f.year].snippet.length)byYear[f.year]=f;});
    let list=Object.values(byYear).sort((a,b)=>a.year-b.year);
    if(fallbackYear!=null)list.sort((a,b)=>Math.abs(a.year-fallbackYear)-Math.abs(b.year-fallbackYear));
    list=list.slice(0,6).sort((a,b)=>a.year-b.year);
    return list.map(f=>({label:f.label,text:f.snippet.length>90?f.snippet.slice(0,87)+'…':f.snippet})).filter(d=>d.text.length>3);
  }
  function buildWhyItMatters(paras){
    const n=paras.length;
    const laterParas=n>2?paras.slice(Math.ceil(n*0.5)):paras;
    const sentences=laterParas.join(' ').split(/(?<=[.!?])\s+/)
      .map(s=>s.replace(/\s*\([^)]*\)/g,'').trim())
      .filter(s=>s.length>20&&s.length<180);
    const IMPACT_RX=/\b(led to|resulted in|became|marked|considered|regarded|significant|legacy|paved the way|turning point|consequence|impact|changed|established|remembered|symbol of|inspired|triggered|caused)\b/i;
    let picks=sentences.filter(s=>IMPACT_RX.test(s));
    if(picks.length<2) picks=sentences.slice(-4);
    return picks.slice(0,3);
  }

  // ─── CACHE + FETCH ─────────────────────────────────────────────────────────
  const _snapCache={};
  let _snapToken=0,_pendingYear=null,_debounceTimer=null;

  async function fetchSnap(y){
    if(_snapCache[y]) return _snapCache[y];
    const{term,exact,mappedYear}=searchTermFor(y);
    for(let attempt=0;attempt<2;attempt++){
      try{
        const d=await resolveSummary(term);
        const resolvedTitle=d.title||term;
        const[fullExtract,links,sameYear]=await Promise.all([
          (typeof getExtract==='function'?getExtract(resolvedTitle):Promise.resolve(d.extract||'')).catch(()=>d.extract||''),
          (typeof getLinks==='function'?getLinks(resolvedTitle):Promise.resolve([])).catch(()=>[]),
          fetchSameYearEvents(exact?mappedYear:y,resolvedTitle).catch(()=>[])
        ]);
        const rawText=fullExtract||d.extract||'';
        const paras=rawText.split('\n').map(p=>p.trim()).filter(p=>p.length>20);
        const safeParas=paras.length?paras:[d.extract||''];
        const snap={
          title:resolvedTitle,
          summary:buildQuickSummary(safeParas)||(d.extract||'').split(/(?<=[.!?])\s+/).slice(0,2).join(' ')||'No summary available.',
          keyPoints:buildKeyPoints(safeParas),
          dates:buildImportantDates(safeParas,exact?mappedYear:y),
          figures:(typeof figNames==='function'?figNames(links):[]),
          impact:buildWhyItMatters(safeParas),
          thumb:d.thumbnail?.source||null,
          url:d.content_urls?.desktop?.page||('https://en.wikipedia.org/wiki/'+encodeURIComponent(resolvedTitle.replace(/ /g,'_'))),
          exact,mappedYear,
          nearbyTopics:nearbyTopics(y,6),
          sameYearEvents:sameYear
        };
        _snapCache[y]=snap;
        return snap;
      }catch(e){
        if(attempt===0) await new Promise(res=>setTimeout(res,400));
        else throw e;
      }
    }
  }

  // ─── SVG ICONS ───────────────────────────────────────────────────────────────
  const SICO_KP=`<svg viewBox="0 0 16 16" fill="none" class="sico"><circle cx="8" cy="8" r="6.5" stroke="#DFA840" stroke-width="1.4"/><line x1="8" y1="5" x2="8" y2="8" stroke="#DFA840" stroke-width="1.4" stroke-linecap="round"/><circle cx="8" cy="10.5" r=".9" fill="#DFA840"/></svg>`;
  const SICO_DT=`<svg viewBox="0 0 16 16" fill="none" class="sico"><rect x="1.5" y="3" width="13" height="11" rx="2" stroke="#2EC4B6" stroke-width="1.3"/><line x1="1.5" y1="6.5" x2="14.5" y2="6.5" stroke="#2EC4B6" stroke-width="1.3"/><line x1="5" y1="1.5" x2="5" y2="4.5" stroke="#2EC4B6" stroke-width="1.3" stroke-linecap="round"/><line x1="11" y1="1.5" x2="11" y2="4.5" stroke="#2EC4B6" stroke-width="1.3" stroke-linecap="round"/></svg>`;
  const SICO_FG=`<svg viewBox="0 0 16 16" fill="none" class="sico"><circle cx="8" cy="5.5" r="3" stroke="#DFA840" stroke-width="1.3"/><path d="M2 13.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" stroke="#DFA840" stroke-width="1.3" stroke-linecap="round"/></svg>`;
  const SICO_WM=`<svg viewBox="0 0 16 16" fill="none" class="sico"><path d="M8 2l1.8 5.4H15l-4.6 3.3 1.7 5.3L8 13l-4.1 3 1.7-5.3L1 7.4h5.2z" stroke="#E05C42" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  const SICO_RE=`<svg viewBox="0 0 16 16" fill="none" class="sico"><circle cx="8" cy="8" r="3" stroke="#9B7BE0" stroke-width="1.3"/><circle cx="2" cy="3" r="1.5" stroke="#9B7BE0" stroke-width="1.1"/><circle cx="14" cy="3" r="1.5" stroke="#9B7BE0" stroke-width="1.1"/><circle cx="2" cy="13" r="1.5" stroke="#9B7BE0" stroke-width="1.1"/><circle cx="14" cy="13" r="1.5" stroke="#9B7BE0" stroke-width="1.1"/><line x1="3.1" y1="4.1" x2="5.9" y2="6.4" stroke="#9B7BE0" stroke-width="1"/><line x1="10.1" y1="6.4" x2="12.9" y2="4.1" stroke="#9B7BE0" stroke-width="1"/><line x1="3.1" y1="11.9" x2="5.9" y2="9.6" stroke="#9B7BE0" stroke-width="1"/><line x1="10.1" y1="9.6" x2="12.9" y2="11.9" stroke="#9B7BE0" stroke-width="1"/></svg>`;
  const SICO_TL=`<svg viewBox="0 0 16 16" fill="none" class="sico"><path d="M2 8h12M2 4l3 4-3 4" stroke="#2EC4B6" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  // ─── RENDER ────────────────────────────────────────────────────────────────
  function showLoading(y){
    panel.innerHTML=`<div class="yt-snap-loading">
      <span class="ck spin" style="width:1.3rem;height:1.3rem;color:var(--t-accent);display:inline-block;vertical-align:middle;flex-shrink:0;">
        <svg viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="44" stroke="currentColor" stroke-width="9"/></svg>
      </span>
      <span style="margin-left:.8rem;font-family:'JetBrains Mono',monospace;font-size:.82rem;color:var(--bone-d);">Consulting Wikipedia for <strong style="color:var(--t-accent)">${escH(yearLabel(y))}</strong>…</span>
    </div>`;
  }

  function renderSnap(snap,y){
    const lbl=yearLabel(y);

    const approxHtml=(!snap.exact)?`<div class="yt-snap-approx">📍 Nearest documented era — ${escH(yearLabel(snap.mappedYear))}</div>`:'';
    const thumbHtml=snap.thumb?`<img class="yt-snap-thumb" src="${escH(snap.thumb)}" alt="${escH(snap.title)}" loading="lazy">`:'';

    // "More events this year" corner badge — only shown if we actually found other distinct events
    const sameYear=(snap.sameYearEvents||[]).filter(e=>e.title);
    const sameYearBadgeHtml=sameYear.length?`
      <button type="button" class="yt-sameyear-badge" id="ytSameYearBadge">
        <span class="car">▸</span> ${sameYear.length} more event${sameYear.length>1?'s':''} in ${escH(lbl)}
      </button>`:'';
    const sameYearDrawerHtml=`
      <div class="yt-sameyear-drawer" id="ytSameYearDrawer">
        <div class="yt-sameyear-drawer-head">Also happened in ${escH(lbl)}</div>
        <div class="yt-sameyear-list">
          ${sameYear.length?sameYear.map(e=>`
            <div class="yt-sameyear-item">
              <div class="yt-sameyear-info">
                <div class="yt-sameyear-title">${escH(e.title)}</div>
                <div class="yt-sameyear-snippet">${escH(e.snippet||'')}</div>
              </div>
              <button class="yt-card-btn" data-topic="${escH(e.title)}" style="flex-shrink:0;">View</button>
            </div>`).join(''):`<div class="yt-sameyear-empty">No other distinctly documented events surfaced for this exact year — try the Related Events below for the surrounding period.</div>`}
        </div>
      </div>`;

    // Key Points box
    const kpHtml=snap.keyPoints.length?`
      <div class="yt-sec-box">
        <div class="yt-sec-box-head">${SICO_KP}<h4>Key Points</h4></div>
        <ul class="yt-points">${snap.keyPoints.map(p=>`<li>${escH(p)}</li>`).join('')}</ul>
      </div>`:'';

    // Important Dates box
    const dtHtml=snap.dates.length?`
      <div class="yt-sec-box">
        <div class="yt-sec-box-head">${SICO_DT}<h4>Important Dates</h4></div>
        <ul class="yt-dates">${snap.dates.map(d=>`<li><span class="yt-date-yr">${escH(d.label)}</span><span>${escH(d.text)}</span></li>`).join('')}</ul>
      </div>`:'';

    // Key Figures box
    const fgHtml=snap.figures.length?`
      <div class="yt-sec-box">
        <div class="yt-sec-box-head">${SICO_FG}<h4>Key Figures</h4></div>
        <div class="yt-figs">${snap.figures.map(f=>`<span class="yt-fig-chip">👤 ${escH(f)}</span>`).join('')}</div>
      </div>`:'';

    // Why It Matters (full width)
    const wmHtml=snap.impact.length?`
      <div class="yt-matters-box">
        <div class="yt-sec-box-head">${SICO_WM}<h4>Why It Matters</h4></div>
        <ul class="yt-impact">${snap.impact.map(i=>`<li>${escH(i)}</li>`).join('')}</ul>
      </div>`:'';

    // Related Events around this period
    const relHtml=snap.nearbyTopics.length?`
      <div class="yt-related-section">
        <div class="yt-related-head">${SICO_RE} Related Events Around This Period</div>
        <div class="yt-related-list">
          ${snap.nearbyTopics.map(t=>{
            const yrLbl=t.year<0?Math.abs(t.year)+' BCE':(t.year===0?'1 CE':t.year+' CE');
            return `<div class="yt-related-item">
              <div class="yt-related-yr">${escH(yrLbl)}</div>
              <div class="yt-related-info">
                <div class="yt-related-title">${escH(t.topic)}</div>
                <div class="yt-related-desc">Click "View" to explore this event →</div>
              </div>
              <button class="yt-card-btn" data-topic="${escH(t.topic)}" style="margin-left:auto;align-self:center;flex-shrink:0;">View</button>
            </div>`;
          }).join('')}
        </div>
      </div>`:'';

    // Scrollable Timeline Cards (same nearby events but card style)
    const cardsHtml=snap.nearbyTopics.length?`
      <div class="yt-cards-section">
        <div class="yt-cards-head">${SICO_TL} More Important Events Around This Period</div>
        <div class="yt-cards-scroll">
          ${snap.nearbyTopics.map(t=>{
            const yrLbl=t.year<0?Math.abs(t.year)+' BCE':(t.year===0?'1 CE':t.year+' CE');
            return `<div class="yt-card">
              <div class="yt-card-date">${escH(yrLbl)}</div>
              <div class="yt-card-title">${escH(t.topic)}</div>
              <div class="yt-card-desc">A pivotal moment in India's history — explore the full account from Wikipedia.</div>
              <button class="yt-card-btn" data-topic="${escH(t.topic)}">View ↗</button>
            </div>`;
          }).join('')}
        </div>
      </div>`:'';

    panel.innerHTML=`
      <div class="yt-snap-wrap">
        ${approxHtml}
        <!-- 1. HEADLINE + IMAGE, side by side (image docked right) -->
        <div class="yt-snap-top">
          <div class="yt-snap-headline">
            <div class="yt-snap-year-tag">${escH(lbl)}${sameYearBadgeHtml}</div>
            <div class="yt-snap-headline-text">${escH(snap.title)}</div>
          </div>
          ${thumbHtml}
        </div>

        <!-- expandable "more events this year" drawer -->
        ${sameYearDrawerHtml}

        <!-- 2. SHORT SUMMARY -->
        <div class="yt-snap-context">${escH(snap.summary)}</div>

        <!-- 3/4/5. KEY POINTS, DATES, FIGURES – 3-column grid -->
        <div class="yt-snap-3col">
          ${kpHtml}${dtHtml}${fgHtml}
        </div>

        <!-- 6. WHY IT MATTERS -->
        ${wmHtml}

        <!-- 7. RELATED EVENTS -->
        ${relHtml}

        <!-- 8. SCROLLABLE TIMELINE CARDS -->
        ${cardsHtml}

        <!-- ACTIONS -->
        <div class="yt-snap-actions">
          <a class="yt-snap-readmore" href="${escH(snap.url)}" target="_blank" rel="noopener noreferrer">📖 Read more on Wikipedia ↗</a>
          <button class="yt-explore-btn" id="ytExploreBtn">Explore ${escH(snap.title)} in depth →</button>
        </div>
      </div>`;

    // Toggle the same-year drawer
    const syBadge=document.getElementById('ytSameYearBadge');
    const syDrawer=document.getElementById('ytSameYearDrawer');
    if(syBadge&&syDrawer){
      syBadge.addEventListener('click',()=>{
        const isOpen=syDrawer.classList.toggle('open');
        syBadge.classList.toggle('open',isOpen);
      });
    }

    // Wire up all "View" buttons
    panel.querySelectorAll('[data-topic]').forEach(btn=>{
      btn.addEventListener('click',()=>{
        const topic=btn.dataset.topic;
        if(typeof selectMode==='function'){
          selectMode('topic');
          const qi=document.getElementById('queryInput');
          if(qi) qi.value=topic;
          document.getElementById('gateway-sec').scrollIntoView({behavior:'smooth',block:'start'});
          setTimeout(()=>{ if(typeof runQuery==='function') runQuery(topic); },350);
        }
      });
    });

    const exploreBtn=document.getElementById('ytExploreBtn');
    if(exploreBtn){
      const topic=snap.title;
      exploreBtn.addEventListener('click',()=>{
        if(typeof selectMode==='function'){
          selectMode('era');
          const qi=document.getElementById('queryInput');
          if(qi) qi.value=topic;
          document.getElementById('gateway-sec').scrollIntoView({behavior:'smooth',block:'start'});
          setTimeout(()=>{ if(typeof runQuery==='function') runQuery(topic); },350);
        }
      });
    }
  }

  // ─── COMMIT + DEBOUNCE ───────────────────────────────────────────────────────
  async function commitYear(yRaw,scrollTo){
    const y=parseInt(yRaw,10);
    if(_snapCache[y]){
      renderSnap(_snapCache[y],y);
      if(scrollTo) panel.scrollIntoView({behavior:'smooth',block:'nearest'});
      return;
    }
    showLoading(y);
    const myToken=++_snapToken;
    try{
      const snap=await fetchSnap(y);
      if(myToken!==_snapToken) return;
      renderSnap(snap,y);
      if(scrollTo) panel.scrollIntoView({behavior:'smooth',block:'nearest'});
    }catch(err){
      if(myToken!==_snapToken) return;
      panel.innerHTML=`<div class="yt-empty">⚠ Could not load data for ${escH(yearLabel(y))}. Try another year or check your connection.</div>`;
    }
  }

  function scheduleFetch(y){
    _pendingYear=y;
    clearTimeout(_debounceTimer);
    _debounceTimer=setTimeout(()=>commitYear(_pendingYear,false),650);
  }

  // ─── INIT ──────────────────────────────────────────────────────────────────
  buildWaveSvg();
  updateDisplayOnly(currentYear);
  // small delay so SVG is painted and getBoundingClientRect works
  requestAnimationFrame(()=>{ positionNode(currentYear); commitYear(currentYear,false); });

  // Public bridge for the mini-scrubber in overlays (Story Mode / Topic Hub):
  // these were previously read/written through the sloppy global scope.
  window.__bharatTimeline = {
    getYear: () => currentYear,
    setYear: (y) => { currentYear = y; },
    positionNode: (y) => positionNode(y),
    commitYear: (y, scroll) => commitYear(y, scroll),
  };
  window.__posNode = positionNode;
})();
