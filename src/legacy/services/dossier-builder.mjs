// Legacy module: services/dossier-builder
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { extractYear } from '../data/era-themes.mjs';
import { escH } from '../features/gate/gate-shell.mjs';
import { MONTHS } from './wikipedia.mjs';
import { getCachedDossier, rememberLastGood, setCachedDossier } from './dossier-cache.mjs';
import { getExtract, getLinks, getShortDesc, getThumb, smartSearch } from './wikipedia-api.mjs';
import { extractEntitiesFromText, figNames, parseSections } from '../utils/text.mjs';
import { ICO_BG, ICO_CONS, ICO_EV, ICO_FG, ICO_LG, ICO_OV, ICO_RL, mkSec } from '../features/result/sections.mjs';
import { buildHook, buildNarrativeActs, extractKeyHighlights, extractYearFacts } from '../utils/narrative.mjs';
import { buildEmpireMapSvg, getEmpireRegion } from '../features/result/empire-map.mjs';
import { getRelatedFromGraph } from '../data/topic-graph.mjs';

async function buildDossier(q,preset,signal){
  // Cache check: a preset (e.g. "Surprise Me" or a related-topic click) always uses the resolved
  // title as the cache key; a free-text query is cached by its resolved title too, once we have it.
  if(preset){
    const cached=getCachedDossier(preset);
    if(cached) return cached;
  }
  const hits=preset?[{title:preset}]:await smartSearch(q,signal);
  const title=hits[0].title;
  const cachedByTitle=getCachedDossier(title);
  if(cachedByTitle) return cachedByTitle;
  const searchRelated=hits.slice(1,6).map(h=>h.title);
  const [extract,thumb,links,sd]=await Promise.all([getExtract(title,signal),getThumb(title,signal),getLinks(title,signal),getShortDesc(title,signal)]);
  if(!extract)throw new Error(`Found "${title}" but could not load its text. Try a slightly different phrasing.`);
  const secs=parseSections(extract);
  const ap=Object.values(secs).flat();
  const acts=buildNarrativeActs(ap);
  const figs=figNames(links);
  const hook=buildHook(ap[0],title);
  const highlights=extractKeyHighlights(ap);

  // theme year: try short description first, then title, then first paragraph
  const yearNum=extractYear(sd)??extractYear(title)??extractYear(ap[0]);
  // richer, text-grounded data for the quiz engine — entities actually mentioned in THIS article's
  // own prose (not just any outbound link), and every other distinct year mentioned in the text
  const entities=extractEntitiesFromText(ap,links).filter(e=>e.name!==title);
  const yearFacts=extractYearFacts(ap,yearNum);

  let mh='';
  if(highlights.length)mh+=mkSec(ICO_OV,'Key Highlights',`<ul>${highlights.map(h=>`<li>${escH(h)}</li>`).join('')}</ul>`);
  if(acts.background.length)mh+=mkSec(ICO_BG,'Background',acts.background.map(p=>`<p>${escH(p)}</p>`).join(''));
  if(acts.events.length)mh+=mkSec(ICO_EV,'Major Events',acts.events.map(p=>`<p>${escH(p)}</p>`).join(''));
  if(figs.length)mh+=mkSec(ICO_FG,'Key Figures',`<ul>${figs.map(f=>`<li><strong>${escH(f)}</strong></li>`).join('')}</ul>`);
  if(acts.consequences.length)mh+=mkSec(ICO_CONS,'Consequences',acts.consequences.map(p=>`<p>${escH(p)}</p>`).join(''));
  if(acts.legacy.length)mh+=mkSec(ICO_LG,'Legacy',acts.legacy.map(p=>`<p>${escH(p)}</p>`).join(''));

  // related: prefer hand-curated knowledge graph for a "natural progression" feel, fall back to search hits
  const graphRelated=getRelatedFromGraph(title);
  const related=graphRelated||searchRelated;
  if(related.length)mh+=mkSec(ICO_RL,'Continue Your Journey',related.map(r=>`<div class="related-item" onclick="relClick('${escH(r).replace(/'/g,"\\'")}')">${escH(r)}</div>`).join(''));

  const facts=[sd?{l:'Description',v:sd}:null,{l:'Archive Entry',v:title},{l:'Depth',v:ap.length>12?'Extensive':ap.length>6?'Detailed':'Overview'}].filter(Boolean);
  const empireRegion=getEmpireRegion(title);
  const empireMapHtml=empireRegion?buildEmpireMapSvg(empireRegion):'';
  const result={title,period:sd||'Indian History Archive',hook,mh,thumb,facts,related,yearNum,acts,figs,entities,yearFacts,rawParas:ap,highlights,empireMapHtml,links,url:'https://en.wikipedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_'))};
  setCachedDossier(title,result);
  rememberLastGood(q,result);
  return result;
}

function parseDateQ(raw){
  const q=raw.trim().toLowerCase();
  if(q==='today'||q==='today in history'){const n=new Date();return{day:n.getDate(),month:n.getMonth(),year:null};}
  if(/^\d{3,4}$/.test(q))return{day:null,month:null,year:parseInt(q)};
  const mns=MONTHS.map(m=>m.toLowerCase());let day=null,month=null,year=null;
  const ym=q.match(/\b(\d{3,4})\b/);if(ym)year=parseInt(ym[1]);
  const dm=q.match(/\b(\d{1,2})(st|nd|rd|th)?\b/);if(dm)day=parseInt(dm[1]);
  for(let i=0;i<mns.length;i++)if(q.includes(mns[i])){month=i;break;}
  if(day===year)day=null;
  return{day,month,year};
}

async function buildDateDossier(q){
  const{day,month,year}=parseDateQ(q);
  const indRx=/india|indian|mughal|maurya|gupta|chola|delhi|bengal|punjab|maratha|gandhi|nehru|sultanate|\braj\b|hindu|sepoy|kashmir|bombay|calcutta|madras|hyderabad|mumbai|sikh|peshwa|nizam|nawab|partition|british india|independence/i;
  if(day!==null&&month!==null){
    const pt=MONTHS[month]+' '+day;
    const ext=await getExtract(pt);
    if(!ext)throw new Error('No calendar page found for "'+pt+'".');
    const lines=ext.split('\n').map(l=>l.trim()).filter(Boolean);
    const india=lines.filter(l=>indRx.test(l));
    let use=india.length?india:lines.filter(l=>/^\d{3,4}/.test(l));
    if(year){const yf=use.filter(l=>l.includes(String(year)));if(yf.length)use=yf;}
    use=use.slice(0,18);
    const mh=use.length?mkSec(ICO_EV,india.length?'Indian History Events on '+pt:'Notable Events on '+pt,`<ul>${use.map(l=>`<li>${escH(l)}</li>`).join('')}</ul>`):`<p>No clear Indian-history events found for ${escH(pt)}. Try removing the year or use Topic search.</p>`;
    const hook=use.length?`On ${pt}${year?', '+year:''}, the chronicle records: ${use[0].slice(0,150)}${use[0].length>150?'…':''}`:null;
    const yearNum=year!=null?year:null;
    return{title:pt+(year?', '+year:'')+ ' — On This Date',period:pt,hook,mh,thumb:null,facts:[{l:'Date',v:pt},{l:'Events',v:String(use.length)},{l:'India Filter',v:india.length?'✓ Applied':'General'}],related:[],yearNum,acts:{background:[],events:use,consequences:[],legacy:[]},url:'https://en.wikipedia.org/wiki/'+encodeURIComponent(pt.replace(/ /g,'_'))};
  }
  if(year!==null){
    for(const t of[year+' in India',String(year)]){
      try{
        const e=await getExtract(t);
        if(e){
          const secs=parseSections(e);const ap=Object.values(secs).flat();
          const acts=buildNarrativeActs(ap);
          let mh='';
          if(acts.background.length)mh+=mkSec(ICO_BG,'The Year '+year+' in India',acts.background.map(p=>`<p>${escH(p)}</p>`).join(''));
          if(acts.events.length)mh+=mkSec(ICO_EV,'Events Through the Year',acts.events.map(p=>`<p>${escH(p)}</p>`).join(''));
          if(acts.legacy.length)mh+=mkSec(ICO_LG,'Legacy',acts.legacy.map(p=>`<p>${escH(p)}</p>`).join(''));
          const hook=buildHook(ap[0],t);
          return{title:t,period:String(year),hook,mh,thumb:await getThumb(t),facts:[{l:'Year',v:String(year)}],related:[],yearNum:year,acts,url:'https://en.wikipedia.org/wiki/'+encodeURIComponent(t.replace(/ /g,'_'))};
        }
      }catch{}
    }
    throw new Error('Could not find an archive entry for the year '+year+'.');
  }
  throw new Error('Could not parse that date. Try "15 August 1947", "23 March 1931", or just "1857".');
}

export { buildDateDossier, buildDossier, parseDateQ };
