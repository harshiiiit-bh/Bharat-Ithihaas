// Legacy module: utils/narrative
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
function buildHook(firstPara,title){
  if(!firstPara) return `The story of ${title} begins here.`;
  const firstSentence=firstPara.split(/(?<=[.!?])\s/)[0];
  if(firstSentence.length<=175) return firstSentence;
  return firstSentence.slice(0,168).trim()+'…';
}

function buildNarrativeActs(paragraphs){
  const n=paragraphs.length;
  if(n===0) return{background:[],events:[],consequences:[],legacy:[]};
  const bgEnd=Math.max(1,Math.round(n*0.25));
  const evEnd=Math.max(bgEnd+1,Math.round(n*0.75));
  const background=paragraphs.slice(0,bgEnd);
  const events=paragraphs.slice(bgEnd,evEnd);
  const rest=paragraphs.slice(evEnd);
  const half=Math.ceil(rest.length/2);
  return{background,events,consequences:rest.slice(0,half),legacy:rest.slice(half)};
}

function extractKeyHighlights(paragraphs){
  const allSentences=paragraphs.join(' ').split(/(?<=[.!?])\s+/).filter(s=>s.length>20&&s.length<200);
  const scored=allSentences.map(s=>{
    let score=0;
    if(/\b\d{3,4}\b/.test(s))score+=3;
    if(/\b(BCE|CE)\b/.test(s))score+=2;
    if(/[A-Z][a-z]+\s[A-Z][a-z]+/.test(s))score+=2;
    if(s.length<120)score+=1;
    return{s,score};
  });
  scored.sort((a,b)=>b.score-a.score);
  return scored.slice(0,7).map(x=>x.s.trim());
}

function extractYearFacts(paragraphs,excludeYear){
  const sentences=paragraphs.join(' ').split(/(?<=[.!?])\s+/).filter(s=>s.length>20&&s.length<220);
  const seen=new Set();
  const facts=[];
  sentences.forEach(s=>{
    // reject matches that are really part of a larger number, e.g. the "100" in "100,000"
    const m=s.match(/\b(\d{3,4})\b(?!,\d)\s*(BCE|BC|CE|AD)?/);
    if(!m)return;
    const year=parseInt(m[1]);
    const hasEra=!!m[2];
    // a bare 3-digit number with no era marker is almost never a year reference (more likely a
    // count, page number, or measurement) — only trust it as a year if BCE/CE/AD is attached,
    // or if it's a plausible 4-digit calendar year
    if(!hasEra && (year<1000||year>2030))return;
    if(hasEra && (year<1||year>2030))return;
    if(excludeYear!=null && year===excludeYear)return;
    if(seen.has(year))return;
    seen.add(year);
    facts.push({year,sentence:s.trim()});
  });
  return facts;
}

function buildShortNotes(acts,figures,hook,title){
  const notes=[];
  if(hook)notes.push({label:'In short',text:hook});
  if(acts.background?.length)notes.push({label:'Background',text:acts.background[0].split(/(?<=[.!?])\s/)[0]});
  (acts.events||[]).slice(0,3).forEach(e=>notes.push({label:'Event',text:e.split(/(?<=[.!?])\s/)[0]}));
  if(figures?.length)notes.push({label:'Key figures',text:figures.slice(0,4).join(', ')});
  if(acts.consequences?.length)notes.push({label:'Consequence',text:acts.consequences[0].split(/(?<=[.!?])\s/)[0]});
  if(acts.legacy?.length)notes.push({label:'Legacy',text:acts.legacy[0].split(/(?<=[.!?])\s/)[0]});
  return notes.slice(0,8);
}

export { buildHook, buildNarrativeActs, buildShortNotes, extractKeyHighlights, extractYearFacts };
