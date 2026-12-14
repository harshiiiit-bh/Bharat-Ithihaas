// Legacy module: features/journey
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from './gate/gate-shell.mjs';
import { queryInput, selectMode } from './search/gateway.mjs';
import { safeStore } from '../services/storage.mjs';
import { runQuery } from './search/run-query.mjs';
import { openScholarRecord } from './quiz/scholar-record.mjs';

const JOURNEY_KEY='bharatItihasJourney';

function getJourney(){ try{ return JSON.parse(localStorage.getItem(JOURNEY_KEY))||[]; }catch{ return []; } }

function addToJourney(topic){
  let j=getJourney();
  j=j.filter(t=>t.toLowerCase()!==topic.toLowerCase());
  j.push(topic);
  if(j.length>12) j=j.slice(-12);
  try{ localStorage.setItem(JOURNEY_KEY,JSON.stringify(j)); }catch{}
  return j;
}

function renderJourneyTrail(){
  const j=getJourney();
  const box=document.getElementById('journeyTrail');
  if(!box) return;
  if(j.length<2){ box.style.display='none'; return; }
  box.style.display='block';
  box.innerHTML=`<div class="journey-label">📍 Your Journey So Far</div><div class="journey-path">${j.map((t,i)=>`<span class="journey-stop" onclick="relClick('${escH(t).replace(/'/g,"\\'")}')">${escH(t)}</span>${i<j.length-1?'<span class="journey-arrow">→</span>':''}`).join('')}</div>`;
}

function setLocationHash(title){
  try{ history.replaceState(null,'','#/topic/'+encodeURIComponent(title)); }catch{}
}

function parseLocationHash(){
  const m=location.hash.match(/^#\/topic\/(.+)$/);
  return m?decodeURIComponent(m[1]):null;
}

let _rabbitHoleTrail=[];

function recordRabbitHoleStep(title,via){
  _rabbitHoleTrail.push({title,via,t:Date.now()});
  if(_rabbitHoleTrail.length>30)_rabbitHoleTrail=_rabbitHoleTrail.slice(-30);
  renderRabbitHoleTrail();
}

function renderRabbitHoleTrail(){
  const box=document.getElementById('rabbitHoleTrail');
  if(!box)return;
  if(_rabbitHoleTrail.length<2){ box.style.display='none'; return; }
  box.style.display='block';
  box.innerHTML=`<div class="journey-label">🐇 This Session's Rabbit Hole</div><div class="journey-path">${_rabbitHoleTrail.map((s,i)=>`<span class="journey-stop${s.via==='related'?' rh-related':''}" onclick="relClick('${escH(s.title).replace(/'/g,"\\'")}')">${escH(s.title)}</span>${i<_rabbitHoleTrail.length-1?'<span class="journey-arrow">→</span>':''}`).join('')}</div>`;
}

const STREAK_KEY='bharatStreak';

function bumpDailyStreak(){
  const today=new Date().toISOString().slice(0,10);
  const s=safeStore.get(STREAK_KEY,{count:0,lastDay:null,best:0});
  if(s.lastDay===today)return s; // already counted today
  const yest=new Date(Date.now()-86400000).toISOString().slice(0,10);
  s.count=(s.lastDay===yest)?s.count+1:1;
  s.lastDay=today;
  s.best=Math.max(s.best||0,s.count);
  safeStore.set(STREAK_KEY,s);
  renderStreakBadge(s);
  return s;
}

function renderStreakBadge(s){
  s=s||safeStore.get(STREAK_KEY,{count:0,best:0});
  const el=document.getElementById('streakBadge');
  if(!el)return;
  if(!s.count){ el.style.display='none'; return; }
  el.style.display='inline-flex';
  el.innerHTML=`🔥 <span>${s.count}</span> day streak`;
  el.title=`Best streak: ${s.best} day${s.best===1?'':'s'} — tap to view your full record`;
}

document.getElementById('streakBadge')?.addEventListener('click',openScholarRecord);

document.getElementById('streakBadge')?.style.setProperty('cursor','pointer');

const FAVORITES_KEY='bharatFavorites';

function getFavorites(){ return safeStore.get(FAVORITES_KEY,[]); }

function isFavorite(title){ return getFavorites().some(f=>f.toLowerCase()===title.toLowerCase()); }

export function toggleFavorite(title){
  let favs=getFavorites();
  if(isFavorite(title)) favs=favs.filter(f=>f.toLowerCase()!==title.toLowerCase());
  else favs.push(title);
  safeStore.set(FAVORITES_KEY,favs);
  renderFavoriteButton(title);
  renderFavoritesList();
  return isFavorite(title);
}

function renderFavoriteButton(title){
  const btn=document.getElementById('favToggleBtn');
  if(!btn)return;
  const on=isFavorite(title);
  btn.classList.toggle('is-fav',on);
  btn.innerHTML=on?'★ Saved':'☆ Save';
  btn.setAttribute('aria-pressed',on?'true':'false');
}

function renderFavoritesList(){
  const box=document.getElementById('favoritesList');
  if(!box)return;
  const favs=getFavorites();
  if(!favs.length){ box.innerHTML='<p class="fav-empty">No saved topics yet — tap ☆ Save on any result to bookmark it here.</p>'; return; }
  box.innerHTML=favs.map(f=>`<div class="related-item" onclick="relClick('${escH(f).replace(/'/g,"\\'")}')">${escH(f)} <span class="fav-remove" onclick="event.stopPropagation();toggleFavorite('${escH(f).replace(/'/g,"\\'")}');renderFavoritesList();">✕</span></div>`).join('');
}

function renderContinueBanner(){
  const box=document.getElementById('continueBanner');
  if(!box)return;
  const j=getJourney();
  if(!j.length){ box.style.display='none'; return; }
  const last=j[j.length-1];
  box.style.display='flex';
  box.innerHTML=`<span>Continue where you left off:</span><button onclick="document.getElementById('continueBanner').style.display='none';switchToTopicAndSearch('${escH(last).replace(/'/g,"\\'")}')">${escH(last)} →</button>`;
}

export function switchToTopicAndSearch(title){
  selectMode('topic');
  queryInput.value=title;
  runQuery(title);
}

export { FAVORITES_KEY, JOURNEY_KEY, STREAK_KEY, _rabbitHoleTrail, addToJourney, bumpDailyStreak, getFavorites, getJourney, isFavorite, parseLocationHash, recordRabbitHoleStep, renderContinueBanner, renderFavoriteButton, renderFavoritesList, renderJourneyTrail, renderRabbitHoleTrail, renderStreakBadge, setLocationHash, switchToTopicAndSearch, toggleFavorite };
