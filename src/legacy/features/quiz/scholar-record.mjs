// Legacy module: features/quiz/scholar-record
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from '../gate/gate-shell.mjs';
import { historianVerdict } from './historian.mjs';
import { safeStore } from '../../services/storage.mjs';
import { STREAK_KEY, getFavorites, getJourney } from '../journey.mjs';
import { relClick } from '../search/run-query.mjs';
import { activateOverlay, deactivateOverlay } from '../../core/overlay.mjs';
import { _tqDiff, _tqHard, _tqQuestions, _tqR, _tqScore, stopTqTimer } from './topic-quiz.mjs';

const QUIZ_HISTORY_KEY='bharatQuizHistory';

function recordQuizScore(topic,pct,diff){
  const h=safeStore.get(QUIZ_HISTORY_KEY,{});
  const key=topic.toLowerCase();
  if(!h[key])h[key]=[];
  h[key].push({pct,diff,t:Date.now()});
  if(h[key].length>10)h[key]=h[key].slice(-10);
  safeStore.set(QUIZ_HISTORY_KEY,h);
  const attempts=h[key];
  const best=Math.max(...attempts.map(a=>a.pct));
  return{attempts:attempts.length,best};
}

const TITLE_CASE_SMALL_WORDS=new Set(['of','the','and','in','at','on','to','a','an','for','vs']);

function titleCaseTopic(key){
  return key.split(' ').map((word,i)=>{
    if(!word)return word;
    if(i>0&&TITLE_CASE_SMALL_WORDS.has(word))return word;
    return word.charAt(0).toUpperCase()+word.slice(1);
  }).join(' ');
}

function buildScholarRecordHTML(){
  const journey=getJourney(); // most recent 12 topics only, by design of addToJourney()
  const favs=getFavorites();
  const streak=safeStore.get(STREAK_KEY,{count:0,best:0});
  const quizHistory=safeStore.get(QUIZ_HISTORY_KEY,{});
  const quizTopics=Object.keys(quizHistory);
  const totalQuizAttempts=quizTopics.reduce((sum,k)=>sum+quizHistory[k].length,0);
  const overallBest=quizTopics.length
    ? Math.max(...quizTopics.map(k=>Math.max(...quizHistory[k].map(a=>a.pct))))
    : null;

  // Pick a historian line that reacts to the overall picture, not a fixed score percentage —
  // reuses the existing verdict line banks for tonal consistency with the quiz feedback.
  const historianLine = overallBest===null
    ? "The chronicle awaits your first chapter, scholar. Explore a topic, take a quiz — let us begin."
    : historianVerdict(overallBest);

  const statsHtml=`
    <div class="sr-stats-grid">
      <div class="sr-stat-tile"><span class="sr-stat-num">🔥 ${streak.count||0}</span><span class="sr-stat-label">Day Streak</span></div>
      <div class="sr-stat-tile"><span class="sr-stat-num">${favs.length}</span><span class="sr-stat-label">Saved Topics</span></div>
      <div class="sr-stat-tile"><span class="sr-stat-num">${journey.length}</span><span class="sr-stat-label">Recent Journey</span></div>
      <div class="sr-stat-tile"><span class="sr-stat-num">${totalQuizAttempts}</span><span class="sr-stat-label">Quiz Attempts</span></div>
    </div>`;

  const journeyHtml=journey.length
    ? `<div class="sr-journey-list">${journey.slice().reverse().map(t=>`<button type="button" class="sr-journey-chip" data-topic="${escH(t)}">${escH(t)}</button>`).join('')}</div>`
    : `<div class="sr-empty">No topics explored yet — search for anything to begin your journey.</div>`;

  const favsHtml=favs.length
    ? favs.slice().reverse().map(t=>`<div class="sr-fav-row" data-topic="${escH(t)}"><span>★ ${escH(t)}</span><span class="sr-fav-arrow">→</span></div>`).join('')
    : `<div class="sr-empty">No saved topics yet — tap the ★ on any topic to bookmark it here.</div>`;

  let quizHtml;
  if(quizTopics.length){
    const rows=quizTopics.map(key=>{
      const attempts=quizHistory[key];
      const best=Math.max(...attempts.map(a=>a.pct));
      const last=attempts[attempts.length-1];
      // titles are stored lowercased as the lookup key; show a capitalized approximation
      const displayTitle=titleCaseTopic(key);
      return `<div class="sr-quiz-row" data-topic="${escH(displayTitle)}">
        <span class="sr-quiz-topic">${escH(displayTitle)}</span>
        <span class="sr-quiz-meta">${attempts.length} attempt${attempts.length===1?'':'s'} · <span class="sr-quiz-best">${best}% best</span></span>
      </div>`;
    }).join('');
    quizHtml=rows;
  } else {
    quizHtml=`<div class="sr-empty">No quizzes attempted yet — open any topic and try Challenge Mode or its Guess Mode.</div>`;
  }

  return `
    <div class="sr-header">
      <h2>📜 The Scholar's Record</h2>
      <div class="sr-historian-line">${escH(historianLine)}</div>
    </div>
    ${statsHtml}
    <div class="sr-section">
      <div class="sr-section-title">🧭 Your Journey So Far</div>
      ${journeyHtml}
    </div>
    <div class="sr-section">
      <div class="sr-section-title">★ Saved Topics</div>
      ${favsHtml}
    </div>
    <div class="sr-section">
      <div class="sr-section-title">🏆 Quiz History</div>
      ${quizHtml}
    </div>
  `;
}

function openScholarRecord(){
  document.getElementById('scholarRecordContent').innerHTML=buildScholarRecordHTML();
  activateOverlay('scholarRecord',closeScholarRecord);
  document.getElementById('scholarRecordContent').querySelectorAll('[data-topic]').forEach(el=>{
    el.addEventListener('click',()=>{
      const topic=el.dataset.topic;
      closeScholarRecord();
      setTimeout(()=>relClick(topic),50); // let the overlay finish closing before scrolling to search
    });
  });
}

function closeScholarRecord(){ deactivateOverlay('scholarRecord'); }

document.getElementById('scholarRecordClose').addEventListener('click',closeScholarRecord);

document.getElementById('scholarRecordBtn').addEventListener('click',openScholarRecord);

function showTqResults(){
  stopTqTimer();
  document.querySelector('.tq-shell').style.display='none';
  const max=_tqQuestions.length*(_tqHard?20:10);
  document.getElementById('tqFinalScore').textContent=`${_tqScore}/${max}`;
  const pct=max?Math.round((_tqScore/max)*100):0;
  document.getElementById('tqVerdict').textContent=historianVerdict(pct);
  document.getElementById('tqResults').classList.add('active');
  const topic=_tqR&&_tqR.title?_tqR.title:'general';
  const stats=recordQuizScore(topic,pct,_tqDiff);
  const bestEl=document.getElementById('tqBestScore');
  if(bestEl){
    bestEl.textContent=stats.attempts>1
      ? `Personal best on this topic: ${stats.best}% (${stats.attempts} attempts)`
      : `First attempt on this topic — ${pct}%`;
  }
}

document.getElementById('tqDoneBtn').addEventListener('click',()=>{ stopTqTimer(); deactivateOverlay('topicQuiz'); });

document.getElementById('tqClose').addEventListener('click',()=>{ stopTqTimer(); deactivateOverlay('topicQuiz'); document.getElementById('tqDiffScreen').classList.remove('active'); });

export { QUIZ_HISTORY_KEY, TITLE_CASE_SMALL_WORDS, buildScholarRecordHTML, closeScholarRecord, openScholarRecord, recordQuizScore, showTqResults, titleCaseTopic };
