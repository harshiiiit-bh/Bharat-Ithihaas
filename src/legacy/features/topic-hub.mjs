// Legacy module: features/topic-hub
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from './gate/gate-shell.mjs';
import { ENTITY_BLOCKLIST, NAME_STOPWORDS } from '../utils/text.mjs';
import { ICO_BG, ICO_EV, ICO_LG, ICO_OV, ICO_RL } from './result/sections.mjs';
import { relClick } from './search/run-query.mjs';
import { activateOverlay, deactivateOverlay } from '../core/overlay.mjs';
import { openTqDifficultyScreen } from './quiz/topic-quiz.mjs';
import { buildGenericStory, findHandStory, openStoryModeWith } from './story/story-mode.mjs';
import { shuffleArr } from './quiz/guess-mode.mjs';

function buildOverviewText(r){
  const s=(r.hook||'').trim();
  const second=(r.acts?.background?.[0]||'').split(/(?<=[.!?])\s+/)[1]||'';
  let txt=s;
  if(second && (txt+' '+second).length<320) txt+=' '+second;
  return txt||`"${r.title}" is a key topic in Indian history, explored here through the Wikipedia archive.`;
}

const TQ_DIFFICULTY={
  easy:{time:60,count:5,yearOffs:[10,-15,20,-25],numOffs:[3,-6,12,-9],yearPhrase:'Around which year does "{T}" belong?',figPhrase:'Which figure is associated with "{T}"?',blankPhrase:'Fill in the blank: {S}',figPoolBoost:0},
  medium:{time:45,count:5,yearOffs:[7,-9,14,-18],numOffs:[3,-5,8,-7],yearPhrase:'In which year did "{T}" most likely take place?',figPhrase:'Which figure is closely tied to "{T}"?',blankPhrase:'Complete this fact: {S}',figPoolBoost:1},
  hard:{time:30,count:5,yearOffs:[4,-6,9,-11],numOffs:[2,-4,5,-6],yearPhrase:'"{T}" is most precisely dated to which year?',figPhrase:'Which figure is most directly tied to the events of "{T}"?',blankPhrase:'Supply the precise figure: {S}',figPoolBoost:2},
  extreme:{time:15,count:5,yearOffs:[2,-3,5,-4],numOffs:[1,-2,3,-2],yearPhrase:'Which is the exact year most strongly associated with "{T}"?',figPhrase:'Which figure is the single most specific, direct link to "{T}"?',blankPhrase:'Recall the exact figure under pressure: {S}',figPoolBoost:3},
};

let _tqSeenQ={};

function generateQuestionPool(r,diffKey){
  const cfg=TQ_DIFFICULTY[diffKey]||TQ_DIFFICULTY.easy;
  const pool=[];

  // ── Name pools: figs (curated, from real links) + entities (text-grounded, ranked by prominence)
  const figs=(r.figs||[]).filter(Boolean);
  const entities=(r.entities||[]).filter(Boolean);
  const entityNames=entities.map(e=>e.name);
  const related=(r.related||[]).filter(Boolean);
  const namePool=[...new Set([...figs,...entityNames,...related])];
  const GENERIC_NAMES=["Akbar","Ashoka","Shivaji Maharaj","Rani Lakshmibai","Tipu Sultan","Chanakya","Babur","Rajendra Chola I","Aurangzeb","Krishnadevaraya"];
  function nameDistractors(correct,n){
    // harder difficulties prefer topically-related (more confusable) names over generic ones
    const tight=namePool.filter(x=>x!==correct && x.toLowerCase()!==correct.toLowerCase());
    const loose=GENERIC_NAMES.filter(x=>x!==correct);
    const ordered=cfg.figPoolBoost>=2?[...shuffleArr(tight),...shuffleArr(loose)]:[...shuffleArr(loose),...shuffleArr(tight)];
    return [...new Set(ordered)].slice(0,n);
  }

  // ── Year questions — draw from the PRIMARY year plus every other distinct year actually
  // mentioned in the article. Easy favors the primary/most-prominent year; harder difficulties
  // pull from secondary, less-obvious dates buried later in the text — this is what makes
  // "hard" genuinely harder rather than just differently worded.
  const yearCandidates=[];
  if(r.yearNum!=null) yearCandidates.push({year:r.yearNum,sentence:r.hook||`"${r.title}" is dated to approximately ${r.yearNum}.`,primary:true});
  (r.yearFacts||[]).forEach(yf=>yearCandidates.push({year:yf.year,sentence:yf.sentence,primary:false}));
  const yearPicks=cfg.figPoolBoost>=2
    ? [...yearCandidates.filter(y=>!y.primary),...yearCandidates.filter(y=>y.primary)] // hard/extreme: secondary dates first
    : [...yearCandidates.filter(y=>y.primary),...yearCandidates.filter(y=>!y.primary)]; // easy/medium: primary date first
  yearPicks.slice(0,4).forEach((yc,vi)=>{
    const correct=yc.year;
    const offs=vi%2===0?cfg.yearOffs:shuffleArr(cfg.yearOffs);
    const distractors=[...new Set(offs.map(o=>correct+o))].filter(d=>d!==correct).slice(0,3);
    if(distractors.length<3)return;
    const opts=shuffleArr([correct,...distractors]).map(String);
    const phrase=yc.primary?cfg.yearPhrase.replace('{T}',r.title):`According to the record, in which year did this happen: "${yc.sentence.length>110?yc.sentence.slice(0,107)+'…':yc.sentence}"?`;
    pool.push({sig:'year:'+correct,q:phrase,options:opts,correct:opts.indexOf(String(correct)),fact:yc.sentence});
  });

  // ── Figure-association questions, from curated figs (link-confirmed names)
  figs.forEach(f=>{
    const wrongs=nameDistractors(f,3);
    if(wrongs.length<3)return;
    const opts=shuffleArr([f,...wrongs]);
    pool.push({sig:'fig:'+f.toLowerCase(),q:cfg.figPhrase.replace('{T}',r.title),options:opts,correct:opts.indexOf(f),fact:`${f} is one of the key figures connected to ${r.title}.`});
  });

  // ── Entity-recall questions from text-grounded extraction. Easy uses the most-prominent
  // (highest frequency / link-confirmed) entities; hard/extreme dig into less-frequent ones,
  // which are necessarily more specific and harder to recall.
  const entityTier=cfg.figPoolBoost>=2?entities.slice(Math.ceil(entities.length/2)):entities.slice(0,Math.ceil(entities.length/2)||entities.length);
  entityTier.slice(0,6).forEach(e=>{
    const wrongs=nameDistractors(e.name,3);
    if(wrongs.length<3)return;
    const opts=shuffleArr([e.name,...wrongs]);
    pool.push({sig:'ent:'+e.name.toLowerCase(),q:cfg.figPhrase.replace('{T}',r.title),options:opts,correct:opts.indexOf(e.name),fact:`${e.name} is mentioned in connection with ${r.title}.`});
  });

  // ── Fill-in-the-blank: numeric facts. Sentence pool tiered by difficulty — easy/medium pull
  // from the curated "highlights" (already the most fact-dense, prominent sentences); hard/extreme
  // also dig into raw paragraphs the highlights extractor skipped, surfacing more obscure detail.
  const curatedSentences=(r.highlights&&r.highlights.length)?r.highlights:[];
  const allSentences=(r.rawParas||[]).join(' ').split(/(?<=[.!?])\s+/).filter(s=>s.length>25&&s.length<220);
  const sentencePool=cfg.figPoolBoost>=2
    ? [...new Set([...allSentences,...curatedSentences])]
    : [...new Set([...curatedSentences,...allSentences])];

  const usedNumbers=new Set();
  function fmtLikeOriginal(n,hasComma){ return hasComma ? n.toLocaleString('en-US') : String(n); }
  sentencePool.forEach(sent=>{
    // capture the full number including comma-grouped thousands (e.g. "50,000"), not just a
    // trailing 3-4 digit chunk — otherwise "50,000" wrongly blanks out as just "000"
    const numMatch=sent.match(/\b(\d{1,3}(?:,\d{3})+|\d{3,4})\b/);
    if(numMatch && !usedNumbers.has(numMatch[1]+sent.slice(0,12))){
      usedNumbers.add(numMatch[1]+sent.slice(0,12));
      const correct=numMatch[1];
      const hasComma=correct.includes(',');
      const correctNum=parseInt(correct.replace(/,/g,''));
      const blanked=sent.replace(numMatch[0],'_____');
      const distractors=[...new Set(cfg.numOffs.map(o=>fmtLikeOriginal(correctNum+o*(hasComma?100:1),hasComma)))].filter(d=>d!==correct).slice(0,3);
      if(distractors.length<3)return;
      const opts=shuffleArr([correct,...distractors]);
      pool.push({sig:'num:'+correct+sent.slice(0,20),q:cfg.blankPhrase.replace('{S}',blanked),options:opts,correct:opts.indexOf(correct),fact:sent});
    }
  });

  // ── Fill-in-the-blank: proper-noun facts (distinct sentences from the numeric pass above).
  // Requires 2+ capitalized words so the blanked answer is a real proper name (e.g. "Mahatma
  // Gandhi"), not an ambiguous bare single word like "Gandhi" or a stray capitalized common noun.
  const usedNameBlanks=new Set();
  sentencePool.forEach(sent=>{
    const nameMatch=sent.match(/\b([A-Z][a-zA-Z.'-]+(?:\s[A-Z][a-zA-Z.'-]+){1,2})\b/);
    if(nameMatch && nameMatch[1].length>5 && !NAME_STOPWORDS.has(nameMatch[1].split(' ')[0]) && !ENTITY_BLOCKLIST.test(nameMatch[1]) && !usedNameBlanks.has(sent.slice(0,20))){
      usedNameBlanks.add(sent.slice(0,20));
      const correct=nameMatch[1].replace(/[.,;:]+$/,'');
      const blanked=sent.replace(nameMatch[0],'_____');
      const wrongs=nameDistractors(correct,3);
      if(wrongs.length<3)return;
      const opts=shuffleArr([correct,...wrongs]);
      pool.push({sig:'blank:'+correct.toLowerCase(),q:cfg.blankPhrase.replace('{S}',blanked),options:opts,correct:opts.indexOf(correct),fact:sent});
    }
  });

  // de-dupe by signature (same underlying fact), keep first occurrence
  const seenSig=new Set();
  return pool.filter(q=>{ if(seenSig.has(q.sig))return false; seenSig.add(q.sig); return true; });
}

function generateTopicQuestions(r,diffKey){
  const cfg=TQ_DIFFICULTY[diffKey]||TQ_DIFFICULTY.easy;
  const pool=shuffleArr(generateQuestionPool(r,diffKey));
  const topicKey=r.title.toLowerCase()+'::'+diffKey;
  if(!_tqSeenQ[topicKey])_tqSeenQ[topicKey]=new Set();
  const seen=_tqSeenQ[topicKey];
  let fresh=pool.filter(q=>!seen.has(q.sig));
  // pool exhausted (or too small to begin with) — reset so replay still surfaces previously-seen
  // questions again rather than returning fewer than requested
  if(fresh.length<Math.min(cfg.count,pool.length)){ seen.clear(); fresh=pool; }
  const chosen=fresh.slice(0,cfg.count);
  chosen.forEach(q=>seen.add(q.sig));
  return chosen;
}

function buildQuickRevision(r){
  const pts=[];
  if(r.hook)pts.push(r.hook.split(/(?<=[.!?])\s/)[0]);
  (r.highlights||[]).slice(0,4).forEach(h=>pts.push(h));
  if(r.figs&&r.figs.length)pts.push('Key figures: '+r.figs.slice(0,3).join(', '));
  return [...new Set(pts)].slice(0,6);
}

async function buildHubStory(r){
  return (await findHandStory(r.title)) || buildGenericStory(r);
}

let _hubCurrentR=null,_hubActiveTab='background';

function openTopicHub(r){
  _hubCurrentR=r;
  window._lastResult=r;
  const overview=buildOverviewText(r);
  const keyPoints=(r.highlights&&r.highlights.length?r.highlights:[r.hook]).filter(Boolean).slice(0,7);
  const detailSecs=[
    {key:'background',label:'Background',paras:r.acts?.background||[]},
    {key:'events',label:'Event Details',paras:r.acts?.events||[]},
    {key:'aftermath',label:'Aftermath',paras:[...(r.acts?.consequences||[]),...(r.acts?.legacy||[])]},
  ].filter(s=>s.paras.length);
  _hubActiveTab=detailSecs[0]?.key||'background';
  const tabsHtml=detailSecs.map(s=>`<button class="hub-detail-tab${s.key===_hubActiveTab?' active':''}" data-key="${s.key}">${escH(s.label)}</button>`).join('');
  const panelsHtml=detailSecs.map(s=>`<div class="hub-detail-panel${s.key===_hubActiveTab?' active':''}" data-key="${s.key}">${s.paras.map(p=>`<p>${escH(p)}</p>`).join('')}</div>`).join('');
  const related=(r.related||[]).slice(0,6);
  document.getElementById('hubContent').innerHTML=`
    <div class="hub-title">${escH(r.title)}${r.yearNum!=null?` <span style="color:var(--bone-d);font-weight:400;">(${r.yearNum})</span>`:''}</div>
    <div class="hub-period">${escH(r.period||'')}</div>

    <div class="hub-card">
      <div class="hub-card-head"><div class="sec-icon">${ICO_OV}</div><h4>Overview</h4></div>
      <p class="hub-overview-text">${escH(overview)}</p>
    </div>

    <div class="hub-card">
      <div class="hub-card-head"><div class="sec-icon">${ICO_LG}</div><h4>Key Points</h4></div>
      <ul class="hub-keypoints">${keyPoints.map(k=>`<li>${escH(k)}</li>`).join('')}</ul>
    </div>

    <div class="hub-card">
      <div class="hub-card-head"><div class="sec-icon">${ICO_EV}</div><h4>Explore This Topic</h4></div>
      <div class="hub-modes-grid">
        <div class="hub-mode-card" id="hubModeStory"><span class="hub-mode-emoji">🎬</span><div class="hub-mode-name">Story Mode</div><div class="hub-mode-desc">Narrative scene-by-scene retelling</div></div>
        <div class="hub-mode-card" id="hubModeGuess"><span class="hub-mode-emoji">🎯</span><div class="hub-mode-name">Guess Mode</div><div class="hub-mode-desc">Quick guesses, instant reveal</div></div>
        <div class="hub-mode-card" id="hubModeChallenge"><span class="hub-mode-emoji">🏆</span><div class="hub-mode-name">Challenge Mode</div><div class="hub-mode-desc">NDA-level MCQs, scored</div></div>
        <div class="hub-mode-card" id="hubModeRevision"><span class="hub-mode-emoji">⚡</span><div class="hub-mode-name">Quick Revision</div><div class="hub-mode-desc">1-minute bullet summary</div></div>
      </div>
      <div class="hub-revision-box" id="hubRevisionBox"></div>
    </div>

    ${detailSecs.length?`<div class="hub-card">
      <div class="hub-card-head"><div class="sec-icon">${ICO_BG}</div><h4>Detailed Explanation</h4></div>
      <div class="hub-detail-tabs">${tabsHtml}</div>
      ${panelsHtml}
    </div>`:''}

    ${related.length?`<div class="hub-card">
      <div class="hub-card-head"><div class="sec-icon">${ICO_RL}</div><h4>Related Topics</h4></div>
      <div class="hub-related-grid">${related.map(t=>`<div class="hub-related-item" data-topic="${escH(t).replace(/"/g,'&quot;')}">${escH(t)}</div>`).join('')}</div>
    </div>`:''}

    <a class="hub-source-link" href="${r.url}" target="_blank" rel="noopener noreferrer">📖 Read full article on Wikipedia ↗</a>
  `;
  // wire detail tabs
  document.querySelectorAll('.hub-detail-tab').forEach(btn=>{
    btn.addEventListener('click',()=>{
      document.querySelectorAll('.hub-detail-tab').forEach(b=>b.classList.toggle('active',b===btn));
      document.querySelectorAll('.hub-detail-panel').forEach(p=>p.classList.toggle('active',p.dataset.key===btn.dataset.key));
    });
  });
  // wire related topics
  document.querySelectorAll('.hub-related-item').forEach(el=>{
    el.addEventListener('click',()=>{
      closeTopicHub();
      relClick(el.dataset.topic);
    });
  });
  // wire mode cards
  document.getElementById('hubModeStory').addEventListener('click',async(e)=>{
    const card=e.currentTarget;
    const nameEl=card.querySelector('.hub-mode-name');
    const origText=nameEl.textContent;
    if(card.classList.contains('loading'))return; // prevent double-tap re-entry while fetch is in flight
    card.classList.add('loading'); nameEl.textContent='Loading…';
    try{
      openStoryModeWith(await buildHubStory(r));
    }finally{
      card.classList.remove('loading'); nameEl.textContent=origText;
    }
  });
  document.getElementById('hubModeGuess').addEventListener('click',()=>openTqDifficultyScreen(r,'guess'));
  document.getElementById('hubModeChallenge').addEventListener('click',()=>openTqDifficultyScreen(r,'challenge'));
  document.getElementById('hubModeRevision').addEventListener('click',()=>{
    const box=document.getElementById('hubRevisionBox');
    if(box.classList.contains('show')){ box.classList.remove('show'); return; }
    box.innerHTML='<ul>'+buildQuickRevision(r).map(p=>`<li>⚡ ${escH(p)}</li>`).join('')+'</ul>';
    box.classList.add('show');
  });
  activateOverlay('topicHub',closeTopicHub);
  document.getElementById('hubContent').scrollTop=0;
}

function closeTopicHub(){ deactivateOverlay('topicHub'); }

document.getElementById('hubClose').addEventListener('click',closeTopicHub);

export { TQ_DIFFICULTY, _hubActiveTab, _hubCurrentR, _tqSeenQ, buildHubStory, buildOverviewText, buildQuickRevision, closeTopicHub, generateQuestionPool, generateTopicQuestions, openTopicHub };
