// Legacy module: features/quiz/topic-quiz
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from '../gate/gate-shell.mjs';
import { historianCorrectLine, historianTimeoutLine, historianWrongLine } from './historian.mjs';
import { TQ_DIFFICULTY, generateTopicQuestions } from '../topic-hub.mjs';
import { activateOverlay, deactivateOverlay } from '../../core/overlay.mjs';
import { showTqResults } from './scholar-record.mjs';

let _tqQuestions=[],_tqIdx=0,_tqScore=0,_tqAnswered=false,_tqHard=false,_tqR=null,_tqDiff='easy',_tqTimer=null,_tqTimeLeft=60,_tqStreak=0;

function openTqDifficultyScreen(r,kind){
  _tqR=r;_tqHard=(kind==='challenge');
  document.getElementById('tqDiffTitle').textContent=_tqHard?'🏆 Challenge Mode — Choose Difficulty':'🎯 Guess Mode — Choose Difficulty';
  document.getElementById('tqDiffScreen').classList.add('active');
  document.querySelector('.tq-shell').style.display='none';
  document.getElementById('tqResults').classList.remove('active');
  activateOverlay('topicQuiz',()=>{ stopTqTimer(); deactivateOverlay('topicQuiz'); document.getElementById('tqDiffScreen').classList.remove('active'); });
}

document.querySelectorAll('.tq-diff-card').forEach(btn=>{
  btn.addEventListener('click',()=>startTopicQuiz(_tqR,_tqHard,btn.dataset.diff));
});

function startTopicQuiz(r,hard,diffKey){
  _tqQuestions=generateTopicQuestions(r,diffKey);
  if(!_tqQuestions.length){ alert('Not enough structured facts were found for this topic to build a quiz yet — try a more specific search.'); return; }
  _tqIdx=0;_tqScore=0;_tqHard=hard;_tqDiff=diffKey;_tqStreak=0;
  const diffLabel=diffKey.charAt(0).toUpperCase()+diffKey.slice(1);
  document.getElementById('tqLabel').textContent=(hard?'🏆 Challenge Mode — ':'🎯 Guess Mode — ')+diffLabel;
  document.getElementById('tqDiffScreen').classList.remove('active');
  document.querySelector('.tq-shell').style.display='block';
  document.getElementById('tqResults').classList.remove('active');
  showTqQuestion();
}

function showTqQuestion(){
  const q=_tqQuestions[_tqIdx];
  _tqAnswered=false;
  document.getElementById('tqProgressText').textContent=`Question ${_tqIdx+1} of ${_tqQuestions.length}`;
  document.getElementById('tqScoreText').textContent=`Score: ${_tqScore}`;
  document.getElementById('tqQText').textContent=q.q;
  const wrap=document.getElementById('tqOptions');
  wrap.innerHTML=q.options.map((o,i)=>`<button class="guess-opt-btn" data-correct="${i===q.correct}">${escH(o)}</button>`).join('');
  wrap.querySelectorAll('.guess-opt-btn').forEach(btn=>btn.addEventListener('click',()=>handleTqAnswer(btn,q)));
  document.getElementById('tqFeedback').classList.remove('show');
  document.getElementById('tqNextBtn').classList.remove('show');
  startTqTimer();
}

function startTqTimer(){
  clearInterval(_tqTimer);
  const limit=(TQ_DIFFICULTY[_tqDiff]||TQ_DIFFICULTY.easy).time;
  _tqTimeLeft=limit;
  const fill=document.getElementById('tqTimerFill');
  const num=document.getElementById('tqTimerNum');
  fill.classList.remove('warn','danger');num.classList.remove('warn','danger');
  fill.style.transition='none';fill.style.width='100%';num.textContent=_tqTimeLeft;
  requestAnimationFrame(()=>{ fill.style.transition='width 1s linear'; });
  _tqTimer=setInterval(()=>{
    _tqTimeLeft--;
    num.textContent=Math.max(0,_tqTimeLeft);
    fill.style.width=Math.max(0,(_tqTimeLeft/limit)*100)+'%';
    if(_tqTimeLeft<=limit*0.34){fill.classList.add('danger');fill.classList.remove('warn');num.classList.add('danger');num.classList.remove('warn');}
    else if(_tqTimeLeft<=limit*0.6){fill.classList.add('warn');num.classList.add('warn');}
    if(_tqTimeLeft<=0){clearInterval(_tqTimer);handleTqTimeout();}
  },1000);
}

function stopTqTimer(){clearInterval(_tqTimer);}

function handleTqTimeout(){
  if(_tqAnswered)return;
  _tqAnswered=true;
  const q=_tqQuestions[_tqIdx];
  document.querySelectorAll('#tqOptions .guess-opt-btn').forEach(b=>{ b.disabled=true; if(b.dataset.correct==='true')b.classList.add('correct'); });
  _tqStreak=0;
  const fb=document.getElementById('tqFeedback');
  fb.innerHTML=`<div class="guess-feedback-summary">${escH(historianTimeoutLine())} ${escH(q.fact)}</div>`;
  fb.classList.add('show');
  document.getElementById('tqNextBtn').classList.add('show');
}

function handleTqAnswer(btn,q){
  if(_tqAnswered)return;
  _tqAnswered=true;
  stopTqTimer();
  const isCorrect=btn.dataset.correct==='true';
  const priorStreak=_tqStreak;
  if(isCorrect){_tqScore+=_tqHard?20:10;_tqStreak++;} else {_tqStreak=0;}
  document.querySelectorAll('#tqOptions .guess-opt-btn').forEach(b=>{
    b.disabled=true;
    if(b.dataset.correct==='true')b.classList.add('correct');
    else if(b===btn)b.classList.add('wrong');
  });
  const historianLine=isCorrect?historianCorrectLine(_tqStreak):historianWrongLine(priorStreak);
  const fb=document.getElementById('tqFeedback');
  fb.innerHTML=`<div class="guess-feedback-summary">${escH(historianLine)} ${escH(q.fact)}</div>`;
  fb.classList.add('show');
  document.getElementById('tqScoreText').textContent=`Score: ${_tqScore}`;
  document.getElementById('tqNextBtn').classList.add('show');
}

document.getElementById('tqNextBtn').addEventListener('click',()=>{
  _tqIdx++;
  if(_tqIdx>=_tqQuestions.length){ showTqResults(); } else { showTqQuestion(); }
});

export { _tqAnswered, _tqDiff, _tqHard, _tqIdx, _tqQuestions, _tqR, _tqScore, _tqStreak, _tqTimeLeft, _tqTimer, handleTqAnswer, handleTqTimeout, openTqDifficultyScreen, showTqQuestion, startTopicQuiz, startTqTimer, stopTqTimer };
