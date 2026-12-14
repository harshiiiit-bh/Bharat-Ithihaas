// Legacy module: features/story/story-mode
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from '../gate/gate-shell.mjs';
import { fetchLazyData } from '../../services/lazy-data.mjs';
import { activateOverlay, deactivateOverlay } from '../../core/overlay.mjs';

let STORY_LIBRARY={};

async function findHandStory(title){
  if(Object.keys(STORY_LIBRARY).length===0){
    STORY_LIBRARY=await fetchLazyData('STORY_LIBRARY','data-story-library',{});
  }
  const key=title.toLowerCase().trim();
  if(STORY_LIBRARY[key]) return STORY_LIBRARY[key];
  for(const k of Object.keys(STORY_LIBRARY)){ if(key.includes(k)||k.includes(key)) return STORY_LIBRARY[k]; }
  return null;
}

function buildGenericStory(r){
  const scenes=[];
  if(r.hook) scenes.push({caption:r.title,text:r.hook});
  const acts=r.acts||{background:[],events:[],consequences:[],legacy:[]};
  acts.background.slice(0,2).forEach(p=>scenes.push({caption:"Background",text:p.length>240?p.slice(0,237)+'…':p}));
  acts.events.slice(0,4).forEach(p=>scenes.push({caption:"Major Events",text:p.length>240?p.slice(0,237)+'…':p}));
  acts.consequences.slice(0,2).forEach(p=>scenes.push({caption:"Consequences",text:p.length>240?p.slice(0,237)+'…':p}));
  acts.legacy.slice(0,2).forEach(p=>scenes.push({caption:"Legacy",text:p.length>240?p.slice(0,237)+'…':p}));
  // last-resort fallbacks so Story Mode always has something to show rather than opening on a blank screen
  if(!scenes.length && r.highlights && r.highlights.length){
    r.highlights.slice(0,6).forEach((h,i)=>scenes.push({caption:i===0?r.title:"Key Point",text:h}));
  }
  if(!scenes.length){
    scenes.push({caption:r.title,text:r.period?`${r.title} — ${r.period}. Full details weren't available to build a scene-by-scene story for this topic; try "Detailed Explanation" above instead.`:`No narrative detail was found for "${r.title}" yet — try "Detailed Explanation" above, or search a more specific topic.`});
  }
  return{title:r.title,year:r.period||'',scenes:scenes.slice(0,10)};
}

function openStoryModeWith(storyData){
  if(!storyData || !storyData.scenes || !storyData.scenes.length){
    alert('No story content could be built for this topic yet — try "Detailed Explanation" or a more specific search.');
    return;
  }
  _storyData=storyData;
  _storyIdx=0;
  _storyPlaying=true;
  const ppBtn=document.getElementById('storyPlayPause');
  if(ppBtn)ppBtn.textContent='⏸ Pause';
  document.getElementById('storyMode').classList.add('active');
  renderStoryScenes();
  startStoryAutoplay();
  activateOverlay('storyMode',closeStoryMode);
}

let _storyData=null,_storyIdx=0,_storyTimer=null,_storyPlaying=true;

const STORY_SCENE_MS=7000;

export async function openStoryMode(){
  const r=window._lastResult;
  if(!r) return;
  openStoryModeWith((await findHandStory(r.title))||buildGenericStory(r));
}

const STORY_ICONS={
  battle:`<svg viewBox="0 0 36 36" fill="none"><path d="M18 4l3.5 10.5H32l-8.7 6.3 3.3 10.2L18 25l-8.6 6 3.3-10.2L4 14.5h10.5z" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  ruler:`<svg viewBox="0 0 36 36" fill="none"><path d="M9 14l9-7 9 7M9 14v4c0 5 4 9 9 9s9-4 9-9v-4M9 14H5m22 0h4" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  empire:`<svg viewBox="0 0 36 36" fill="none"><rect x="4" y="8" width="28" height="20" rx="2" stroke-width="1.6"/><line x1="4" y1="15" x2="32" y2="15" stroke-width="1.3"/><circle cx="10" cy="22" r="2" stroke-width="1.3"/><circle cx="18" cy="22" r="2" stroke-width="1.3"/><circle cx="26" cy="22" r="2" stroke-width="1.3"/></svg>`,
  temple:`<svg viewBox="0 0 36 36" fill="none"><path d="M4 30h28M7 30V17l11-9 11 9v13M13 30V21h10v9" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  legacy:`<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="15" stroke-width="1.6"/><circle cx="18" cy="18" r="3" fill="currentColor"/><line x1="18" y1="3" x2="18" y2="33" stroke-width="1.2"/><line x1="3" y1="18" x2="33" y2="18" stroke-width="1.2"/></svg>`,
  transformation:`<svg viewBox="0 0 36 36" fill="none"><path d="M18 4a14 14 0 1 0 9.9 4.1" stroke-width="1.6" stroke-linecap="round"/><path d="M27 4v8h-8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  document:`<svg viewBox="0 0 36 36" fill="none"><rect x="7" y="4" width="22" height="28" rx="2" stroke-width="1.6"/><line x1="11" y1="11" x2="25" y2="11" stroke-width="1.3"/><line x1="11" y1="17" x2="25" y2="17" stroke-width="1.3"/><line x1="11" y1="23" x2="20" y2="23" stroke-width="1.3"/></svg>`,
  movement:`<svg viewBox="0 0 36 36" fill="none"><path d="M6 30l12-24 12 24" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 22h18" stroke-width="1.6"/><circle cx="18" cy="8" r="2" fill="currentColor"/></svg>`,
  default:`<svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="14" stroke-width="1.6"/><path d="M18 10v8l6 4" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
};

function pickStoryIcon(caption,text){
  const s=(caption+' '+text).toLowerCase();
  if(/battle|war|siege|invasion|fight|army|attack/.test(s)) return STORY_ICONS.battle;
  if(/legacy|remember|today|lasting/.test(s)) return STORY_ICONS.legacy;
  if(/transform|haunted|chang|conver/.test(s)) return STORY_ICONS.transformation;
  if(/edict|treaty|resolution|declar|document|constitution/.test(s)) return STORY_ICONS.document;
  if(/movement|march|protest|resist|strike/.test(s)) return STORY_ICONS.movement;
  if(/temple|monument|fort|palace/.test(s)) return STORY_ICONS.temple;
  if(/empire|kingdom|dynasty|throne|capital/.test(s)) return STORY_ICONS.empire;
  if(/emperor|king|ruler|nawab|general|leader|gandhi|ashoka/.test(s)) return STORY_ICONS.ruler;
  return STORY_ICONS.default;
}

function renderStoryScenes(){
  const wrap=document.getElementById('storyScenes');
  const prog=document.getElementById('storyProgress');
  wrap.innerHTML=_storyData.scenes.map((s,i)=>`
    <div class="story-scene${i===_storyIdx?' active':''}" data-idx="${i}">
      <div class="story-scene-bg"></div>
      <div class="story-scene-vignette"></div>
      <div class="story-counter">${i+1} / ${_storyData.scenes.length} · ${escH(_storyData.title||'')}</div>
      <div class="story-scene-content">
        <div class="story-scene-icon">${pickStoryIcon(s.caption,s.text)}</div>
        <div class="story-caption">${escH(s.caption)}</div>
        <div class="story-text">${escH(s.text)}</div>
      </div>
    </div>`).join('');
  prog.innerHTML=_storyData.scenes.map((s,i)=>`<div class="story-progress-bar${i<_storyIdx?' done':''}" data-idx="${i}"><div class="story-progress-fill" style="${i===_storyIdx?'':'width:'+(i<_storyIdx?'100%':'0%')+'!important;transition:none;'}"></div></div>`).join('');
}

function goToScene(idx){
  if(idx<0||idx>=_storyData.scenes.length){ if(idx>=_storyData.scenes.length) closeStoryMode(); return; }
  _storyIdx=idx;
  document.querySelectorAll('.story-scene').forEach((el,i)=>el.classList.toggle('active',i===idx));
  document.querySelectorAll('.story-progress-bar').forEach((el,i)=>{
    const fill=el.querySelector('.story-progress-fill');
    el.classList.toggle('done',i<idx);
    if(i<idx){ fill.style.transition='none'; fill.style.width='100%'; }
    else if(i===idx){ fill.style.transition='none'; fill.style.width='0%'; requestAnimationFrame(()=>{fill.style.transition=`width ${STORY_SCENE_MS}ms linear`;fill.style.width='100%';}); }
    else{ fill.style.transition='none'; fill.style.width='0%'; }
  });
  resetStoryAutoplay();
}

function startStoryAutoplay(){
  clearTimeout(_storyTimer);
  const fill=document.querySelectorAll('.story-progress-fill')[_storyIdx];
  if(fill){ fill.style.transition='none'; fill.style.width='0%'; requestAnimationFrame(()=>{fill.style.transition=`width ${STORY_SCENE_MS}ms linear`;fill.style.width='100%';}); }
  if(_storyPlaying){ _storyTimer=setTimeout(()=>goToScene(_storyIdx+1),STORY_SCENE_MS); }
}

function resetStoryAutoplay(){ if(_storyPlaying) startStoryAutoplay(); else clearTimeout(_storyTimer); }

function closeStoryMode(){
  clearTimeout(_storyTimer);
  deactivateOverlay('storyMode');
}

document.getElementById('storyClose').addEventListener('click',closeStoryMode);

document.getElementById('storyNext').addEventListener('click',()=>goToScene(_storyIdx+1));

document.getElementById('storyPrev').addEventListener('click',()=>goToScene(Math.max(0,_storyIdx-1)));

document.getElementById('storyPlayPause').addEventListener('click',function(){
  _storyPlaying=!_storyPlaying;
  this.textContent=_storyPlaying?'⏸ Pause':'▶ Play';
  if(_storyPlaying) startStoryAutoplay(); else clearTimeout(_storyTimer);
});

document.addEventListener('keydown',e=>{
  if(!document.getElementById('storyMode').classList.contains('active')) return;
  if(e.key==='ArrowRight') goToScene(_storyIdx+1);
  if(e.key==='ArrowLeft') goToScene(Math.max(0,_storyIdx-1));
});

export { STORY_ICONS, STORY_LIBRARY, STORY_SCENE_MS, _storyData, _storyIdx, _storyPlaying, _storyTimer, buildGenericStory, closeStoryMode, findHandStory, goToScene, openStoryMode, openStoryModeWith, pickStoryIcon, renderStoryScenes, resetStoryAutoplay, startStoryAutoplay };
