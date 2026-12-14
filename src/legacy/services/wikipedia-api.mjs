// Legacy module: services/wikipedia-api
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { BLOCK, HIST_BOOST, WAPI } from './wikipedia.mjs';

function wU(p){return WAPI+'?'+new URLSearchParams({format:'json',origin:'*',...p});}

async function wF(p,signal){
  // Add a timeout and an offline-aware error so callers can fall back cleanly.
  const ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),12000);
  if(signal){ if(signal.aborted) ctrl.abort(); else signal.addEventListener('abort',()=>ctrl.abort(),{once:true}); }
  try{
    const r=await fetch(wU(p),{signal:ctrl.signal});
    if(!r.ok)throw new Error('Wikipedia error '+r.status);
    return await r.json();
  }catch(err){
    if(typeof navigator!=='undefined'&&navigator.onLine===false) throw new Error('offline');
    throw err;
  }finally{ clearTimeout(timer); }
}

async function smartSearch(q,signal){
  // Run three query variants in parallel: plain (most reliable), India-biased, and history-biased.
  // The plain query is critical — biasing too hard can return ZERO results for valid topics.
  const [rPlain,rIndia,rHist]=await Promise.all([
    wF({action:'query',list:'search',srsearch:q,srlimit:10},signal).catch(()=>({query:{search:[]}})),
    wF({action:'query',list:'search',srsearch:q+' India',srlimit:8},signal).catch(()=>({query:{search:[]}})),
    wF({action:'query',list:'search',srsearch:q+' history',srlimit:8},signal).catch(()=>({query:{search:[]}}))
  ]);
  let hits=[...(rPlain.query?.search||[]),...(rIndia.query?.search||[]),...(rHist.query?.search||[])];
  const seen=new Set();hits=hits.filter(h=>{if(seen.has(h.title))return false;seen.add(h.title);return true;});

  // word-overlap helper: how many of the query's significant words appear in the hit title
  const qWords=q.toLowerCase().replace(/[^\w\s]/g,' ').split(/\s+/).filter(w=>w.length>2);

  function score(h){
    const titleLower=h.title.toLowerCase();
    const txt=h.title+' '+(h.snippet||'');
    if(BLOCK.test(h.title)||BLOCK.test(h.snippet||''))return -999;

    // Title overlap is the PRIMARY signal — does the title actually match what was searched?
    let titleOverlap=0;
    qWords.forEach(w=>{ if(titleLower.includes(w)) titleOverlap++; });
    const overlapRatio=qWords.length?titleOverlap/qWords.length:0;
    const exactMatch=titleLower===q.toLowerCase();
    const startsWithQuery=titleLower.startsWith(q.toLowerCase());

    let s=0;
    if(exactMatch)s+=100000;
    else if(startsWithQuery)s+=50000;
    s+=overlapRatio*20000; // dominant factor — this is what stops generic long pages from winning

    // wordcount is now only a tiny tiebreaker, capped, never able to dominate the overlap score
    s+=Math.min(h.wordcount||0,3000)*0.01;

    if(HIST_BOOST.test(txt))s+=800;
    if(/india/i.test(txt)&&overlapRatio>0)s+=400; // India-relevance only counts once title already matches
    if(/may refer to|disambiguation/i.test(h.snippet||''))s-=5000;

    // No title overlap at all = heavy penalty. This is what stops "India" from beating "Rowlatt Act".
    if(overlapRatio===0)s-=8000;

    return s;
  }
  hits.sort((a,b)=>score(b)-score(a));
  const filtered=hits.filter(h=>score(h)>-100);
  if(!filtered.length){
    // last-ditch: if even the plain search found nothing useful, try the raw plain hits unfiltered
    const rawPlain=(rPlain.query?.search||[]).filter(h=>!BLOCK.test(h.title));
    if(rawPlain.length) return rawPlain;
    // Surface close-but-rejected hits as "did you mean" suggestions rather than a dead-end message
    const nearMisses=hits.slice(0,3).map(h=>h.title);
    const err=new Error(
      nearMisses.length
        ? `No historical entry found for "${q}". Did you mean: ${nearMisses.join(', ')}?`
        : `No historical entry found for "${q}". Try a different spelling, or add a year — e.g. "${q} 1757".`
    );
    err.suggestions=nearMisses;
    throw err;
  }
  return filtered;
}

async function getExtract(title,signal){
  const d=await wF({action:'query',prop:'extracts',explaintext:1,titles:title,redirects:1},signal);
  return Object.values(d.query?.pages||{})[0]?.extract||'';
}

async function getThumb(title,signal){
  try{
    const d=await wF({action:'query',prop:'pageimages',piprop:'thumbnail',pithumbsize:600,titles:title,redirects:1},signal);
    const src=Object.values(d.query?.pages||{})[0]?.thumbnail?.source;
    if(src&&/logo|poster|screenshot|seal_of|flag_of|emblem/i.test(src))return null;
    return src||null;
  }catch{return null;}
}

async function getLinks(title,signal){
  try{const d=await wF({action:'query',prop:'links',titles:title,redirects:1,plnamespace:0,pllimit:60},signal);return (Object.values(d.query?.pages||{})[0]?.links||[]).map(l=>l.title);}catch{return[];}
}

async function getShortDesc(title,signal){
  try{const d=await wF({action:'query',prop:'pageprops',titles:title,redirects:1},signal);return Object.values(d.query?.pages||{})[0]?.pageprops?.['wikibase-shortdesc']||'';}catch{return'';}
}

export { getExtract, getLinks, getShortDesc, getThumb, smartSearch, wF, wU };
