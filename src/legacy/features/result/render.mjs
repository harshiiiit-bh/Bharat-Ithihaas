// Legacy module: features/result/render
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from '../gate/gate-shell.mjs';
import { resultArea } from '../search/gateway.mjs';
import { ICO_FG, ICO_OV, mkSec } from './sections.mjs';
import { buildShortNotes } from '../../utils/narrative.mjs';
import { isFavorite, setLocationHash } from '../journey.mjs';
import { getReadingDepth } from '../reading-depth.mjs';

function buildMainHtmlForDepth(r,depth){
  // 'quick' = highlights + key figures only. 'standard' = everything currently built into r.mh.
  // 'deep' = standard plus the full raw paragraph list appended (closest to the full article we have).
  if(depth==='quick'){
    let mh='';
    if(r.highlights&&r.highlights.length)mh+=mkSec(ICO_OV,'Key Highlights',`<ul>${r.highlights.map(h=>`<li>${escH(h)}</li>`).join('')}</ul>`);
    if(r.figs&&r.figs.length)mh+=mkSec(ICO_FG,'Key Figures',`<ul>${r.figs.map(f=>`<li><strong>${escH(f)}</strong></li>`).join('')}</ul>`);
    return mh||r.mh||'<p>No content available.</p>';
  }
  if(depth==='deep'&&r.rawParas&&r.rawParas.length){
    const extra=mkSec(ICO_OV,'Full Article Text',r.rawParas.map(p=>`<p>${escH(p)}</p>`).join(''));
    return (r.mh||'')+extra;
  }
  return r.mh||'<p>No content available.</p>';
}

function renderResult(r){
  const depth=getReadingDepth();
  const fH=(r.facts||[]).map(f=>`<div class="fact-row"><span class="fl">${escH(f.l)}</span><span class="fv">${escH(f.v)}</span></div>`).join('');
  const iH=r.thumb?`<div class="sidebar-img"><img src="${r.thumb}" alt="${escH(r.title)} — historical image" loading="lazy"></div><div class="img-cap">${escH(r.title)}</div>`:'';
  const relH=r.related&&r.related.length?`<div class="related-box"><div class="related-box-head">🧭 Continue Your Journey</div>${r.related.map(t=>`<div class="related-item" onclick="relClick('${escH(t).replace(/'/g,"\\'")}')">${escH(t)}</div>`).join('')}</div>`:'';
  const hookH=r.hook?`<p class="res-hook">${escH(r.hook)}</p>`:'';
  window._lastResult=r; // stash for Story Mode
  const canStory=r.acts && (r.acts.background.length+r.acts.events.length+r.acts.consequences.length+r.acts.legacy.length)>0;
  const fav=isFavorite(r.title);
  resultArea.innerHTML=`<div class="scroll-result">
    <div class="res-header">
      <h3>${escH(r.title)}</h3>
      <div class="res-period">${escH(r.period)}</div>
      <div class="res-header-actions">
        <span class="res-badge">📚 Historical Record</span>
        ${canStory?`<button class="story-launch-btn" onclick="openStoryMode()">🎬 Watch as Story Mode</button>`:''}
        <button id="favToggleBtn" class="fav-toggle-btn${fav?' is-fav':''}" aria-pressed="${fav}" onclick="toggleFavorite('${escH(r.title).replace(/'/g,"\\'")}')">${fav?'★ Saved':'☆ Save'}</button>
        <button class="share-btn" onclick="shareResult('${escH(r.title).replace(/'/g,"\\'")}')">🔗 Share</button>
        <button class="pdf-export-btn" onclick="exportResultAsPdf()">⬇ PDF</button>
      </div>
      <div id="depthControls" class="depth-controls" role="group" aria-label="Reading depth">
        <button class="depth-btn${depth==='quick'?' active':''}" data-depth="quick" onclick="setReadingDepth('quick');renderResult(window._lastResult);openTopicHub(window._lastResult);">Quick Facts</button>
        <button class="depth-btn${depth==='standard'?' active':''}" data-depth="standard" onclick="setReadingDepth('standard');renderResult(window._lastResult);openTopicHub(window._lastResult);">Standard</button>
        <button class="depth-btn${depth==='deep'?' active':''}" data-depth="deep" onclick="setReadingDepth('deep');renderResult(window._lastResult);openTopicHub(window._lastResult);">Deep Dive</button>
      </div>
    </div>
    ${hookH}
    <div class="res-body">
      <div class="res-main">${buildMainHtmlForDepth(r,depth)}</div>
      <div class="res-sidebar">
        ${r.empireMapHtml||''}
        ${iH}
        <div class="facts-box"><div class="facts-box-head">At a Glance</div>${fH}</div>
        ${relH}
        <button class="graph-view-btn" onclick="openRelationGraph(window._lastResult)">🕸 View Connections Graph</button>
        <a class="source-link" href="${r.url}" target="_blank" rel="noopener noreferrer">📖 Read full article on Wikipedia ↗</a>
      </div>
    </div>
  </div>`;
}

function shareResult(title){
  setLocationHash(title);
  const url=location.href;
  if(navigator.share){
    navigator.share({title:title+' — Bhārat Itihās',url}).catch(()=>{});
  }else if(navigator.clipboard){
    navigator.clipboard.writeText(url).then(()=>toast('Link copied to clipboard')).catch(()=>toast(url));
  }else{
    toast(url);
  }
}

function toast(msg){
  let t=document.getElementById('miniToast');
  if(!t){ t=document.createElement('div'); t.id='miniToast'; t.className='mini-toast'; t.setAttribute('role','status'); document.body.appendChild(t); }
  t.textContent=msg; t.classList.add('show');
  clearTimeout(t._hideT); t._hideT=setTimeout(()=>t.classList.remove('show'),2200);
}

function renderShortNotes(r){
  window._lastResult=r;
  const notes=buildShortNotes(r.acts,r.figs,r.hook,r.title);
  const relH=r.related&&r.related.length?`<div class="related-box"><div class="related-box-head">🧭 Related Topics</div>${r.related.map(t=>`<div class="related-item" onclick="relClick('${escH(t).replace(/'/g,"\\'")}')">${escH(t)}</div>`).join('')}</div>`:'';
  resultArea.innerHTML=`<div class="scroll-result">
    <div class="res-header">
      <h3>${escH(r.title)}</h3>
      <div class="res-period">${escH(r.period)}</div>
      <span class="res-badge">📋 Short Notes</span>
    </div>
    <div class="notes-list">
      ${notes.map(n=>`<div class="note-row"><span class="note-label">${escH(n.label)}</span><span class="note-text">${escH(n.text)}</span></div>`).join('')}
    </div>
    ${relH}
    <a class="source-link" href="${r.url}" target="_blank" rel="noopener noreferrer" style="margin-top:1.2rem;">📖 Read full article on Wikipedia ↗</a>
  </div>`;
}

export { buildMainHtmlForDepth, renderResult, renderShortNotes, shareResult, toast };
