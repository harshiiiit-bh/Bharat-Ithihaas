// Legacy module: features/quiz/guess-mode
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from '../gate/gate-shell.mjs';
import { fetchLazyData } from '../../services/lazy-data.mjs';
import { historianCorrectLine, historianTimeoutLine, historianVerdict, historianWrongLine } from './historian.mjs';
import { _overlayUntraps, trapFocus } from '../../core/overlay.mjs';
import { showToast } from '../../core/toast.mjs';

let GUESS_BANK=[];

let _guessDifficulty='easy',_guessCount=5,_guessQuestions=[],_guessIdx=0,_guessScore=0,_guessAnswered=false,_guessStreak=0;

const GUESS_TIME_LIMITS={easy:60,medium:45,hard:30,extreme:15};

let _guessTimer=null,_guessTimeLeft=60;

function shuffleArr(arr){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

function getGuessQuestions(difficulty,count){
  const pool=difficulty==='all'?GUESS_BANK:GUESS_BANK.filter(q=>q.difficulty===difficulty);
  return shuffleArr(pool).slice(0,Math.min(count,pool.length));
}

document.querySelectorAll('#guessDifficultyPills .guess-pill-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('#guessDifficultyPills .guess-pill-btn').forEach(b=>b.classList.remove('selected'));
    btn.classList.add('selected');
    _guessDifficulty=btn.dataset.val;
  });
});

document.querySelectorAll('#guessCountPills .guess-pill-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('#guessCountPills .guess-pill-btn').forEach(b=>b.classList.remove('selected'));
    btn.classList.add('selected');
    _guessCount=parseInt(btn.dataset.val);
  });
});

document.querySelector('#guessDifficultyPills .guess-pill-btn[data-val="easy"]').classList.add('selected');

document.querySelector('#guessCountPills .guess-pill-btn[data-val="5"]').classList.add('selected');

document.getElementById('guessCard').addEventListener('click',()=>{
  document.getElementById('guessMode').classList.add('active');
  document.getElementById('guessSetup').style.display='block';
  document.getElementById('guessQuestionScreen').classList.remove('active');
  document.getElementById('guessResults').classList.remove('active');
  if(_overlayUntraps.has('guessMode'))_overlayUntraps.get('guessMode')();
  _overlayUntraps.set('guessMode',trapFocus(document.getElementById('guessMode')));
});

document.getElementById('guessClose').addEventListener('click',()=>{
  document.getElementById('guessMode').classList.remove('active');
  stopGuessTimer();
  if(_overlayUntraps.has('guessMode')){ _overlayUntraps.get('guessMode')(); _overlayUntraps.delete('guessMode'); }
});

document.getElementById('guessStartBtn').addEventListener('click',startGuessQuiz);

async function startGuessQuiz(){
  const btn=document.getElementById('guessStartBtn');
  if(GUESS_BANK.length===0){
    const origLabel=btn.textContent;
    btn.disabled=true; btn.textContent='Loading…';
    GUESS_BANK=await fetchLazyData('GUESS_BANK','data-guess-bank',[]);
    btn.disabled=false; btn.textContent=origLabel;
    if(GUESS_BANK.length===0){ showToast('Could not load quiz questions — check your connection.','⚠️'); return; }
  }
  _guessQuestions=getGuessQuestions(_guessDifficulty,_guessCount);
  if(!_guessQuestions.length) return;
  _guessIdx=0;_guessScore=0;_guessStreak=0;
  document.getElementById('guessSetup').style.display='none';
  document.getElementById('guessResults').classList.remove('active');
  document.getElementById('guessQuestionScreen').classList.add('active');
  showGuessQuestion();
}

function showGuessQuestion(){
  const q=_guessQuestions[_guessIdx];
  _guessAnswered=false;
  document.getElementById('guessProgressText').textContent=`Question ${_guessIdx+1} of ${_guessQuestions.length}`;
  document.getElementById('guessScoreText').textContent=`Score: ${_guessScore}`;
  document.getElementById('guessEmojiStage').textContent=q.emoji;
  document.getElementById('guessQText').textContent=q.q;
  const optsShuffled=shuffleArr(q.options.map((text,i)=>({text,isCorrect:i===q.correct})));
  const optsWrap=document.getElementById('guessOptions');
  optsWrap.innerHTML=optsShuffled.map((o,i)=>`<button class="guess-opt-btn" data-correct="${o.isCorrect}">${escH(o.text)}</button>`).join('');
  optsWrap.querySelectorAll('.guess-opt-btn').forEach(btn=>{
    btn.addEventListener('click',()=>handleGuessAnswer(btn,q));
  });
  document.getElementById('guessFeedback').classList.remove('show');
  document.getElementById('guessNextBtn').classList.remove('show');
  startGuessTimer();
}

function startGuessTimer(){
  clearInterval(_guessTimer);
  const limit=GUESS_TIME_LIMITS[_guessDifficulty]||60;
  _guessTimeLeft=limit;
  const fill=document.getElementById('guessTimerFill');
  const num=document.getElementById('guessTimerNum');
  fill.classList.remove('warn','danger');
  num.classList.remove('warn','danger');
  fill.style.transition='none';
  fill.style.width='100%';
  num.textContent=_guessTimeLeft;
  requestAnimationFrame(()=>{ fill.style.transition='width 1s linear'; });
  _guessTimer=setInterval(()=>{
    _guessTimeLeft--;
    num.textContent=Math.max(0,_guessTimeLeft);
    fill.style.width=Math.max(0,(_guessTimeLeft/limit)*100)+'%';
    if(_guessTimeLeft<=limit*0.34){ fill.classList.add('danger');fill.classList.remove('warn');num.classList.add('danger');num.classList.remove('warn'); }
    else if(_guessTimeLeft<=limit*0.6){ fill.classList.add('warn');num.classList.add('warn'); }
    if(_guessTimeLeft<=0){ clearInterval(_guessTimer); handleGuessTimeout(); }
  },1000);
}

function stopGuessTimer(){ clearInterval(_guessTimer); }

function handleGuessTimeout(){
  if(_guessAnswered) return;
  _guessAnswered=true;
  const q=_guessQuestions[_guessIdx];
  document.querySelectorAll('#guessOptions .guess-opt-btn').forEach(b=>{
    b.disabled=true;
    if(b.dataset.correct==='true') b.classList.add('correct');
  });
  _guessStreak=0;
  const fb=document.getElementById('guessFeedback');
  fb.innerHTML=buildGuessFeedbackHTML(q,false,true,historianTimeoutLine());
  fb.classList.add('show');
  document.getElementById('guessNextBtn').classList.add('show');
}

function buildGuessFeedbackHTML(q,isCorrect,timedOut,historianLead){
  const pointsHtml=(q.points&&q.points.length)
    ? `<div class="guess-feedback-points-label">Key Points</div><ul class="guess-feedback-points">${q.points.map(p=>`<li>${escH(p)}</li>`).join('')}</ul>`
    : '';
  return `<div class="guess-feedback-summary">${escH(historianLead)} ${escH(q.fact)}</div>${pointsHtml}`;
}

function handleGuessAnswer(btn,q){
  if(_guessAnswered) return;
  _guessAnswered=true;
  stopGuessTimer();
  const isCorrect=btn.dataset.correct==='true';
  const priorStreak=_guessStreak;
  if(isCorrect){_guessScore++;_guessStreak++;} else {_guessStreak=0;}
  document.querySelectorAll('#guessOptions .guess-opt-btn').forEach(b=>{
    b.disabled=true;
    if(b.dataset.correct==='true') b.classList.add('correct');
    else if(b===btn) b.classList.add('wrong');
  });
  const historianLine=isCorrect?historianCorrectLine(_guessStreak):historianWrongLine(priorStreak);
  const fb=document.getElementById('guessFeedback');
  fb.innerHTML=buildGuessFeedbackHTML(q,isCorrect,false,historianLine);
  fb.classList.add('show');
  document.getElementById('guessScoreText').textContent=`Score: ${_guessScore}`;
  document.getElementById('guessNextBtn').classList.add('show');
}

document.getElementById('guessNextBtn').addEventListener('click',()=>{
  _guessIdx++;
  if(_guessIdx>=_guessQuestions.length){ showGuessResults(); }
  else{ showGuessQuestion(); }
});

function showGuessResults(){
  stopGuessTimer();
  document.getElementById('guessQuestionScreen').classList.remove('active');
  document.getElementById('guessResults').classList.add('active');
  const total=_guessQuestions.length;
  document.getElementById('guessFinalScore').textContent=`${_guessScore}/${total}`;
  const pct=total?Math.round((_guessScore/total)*100):0;
  document.getElementById('guessFinalMsg').textContent=historianVerdict(pct);
}

document.getElementById('guessRetryBtn').addEventListener('click',()=>{
  document.getElementById('guessResults').classList.remove('active');
  document.getElementById('guessSetup').style.display='block';
});

document.getElementById('guessExitBtn').addEventListener('click',()=>{
  document.getElementById('guessMode').classList.remove('active');
});

export { GUESS_BANK, GUESS_TIME_LIMITS, _guessAnswered, _guessCount, _guessDifficulty, _guessIdx, _guessQuestions, _guessScore, _guessStreak, _guessTimeLeft, _guessTimer, buildGuessFeedbackHTML, getGuessQuestions, handleGuessAnswer, handleGuessTimeout, showGuessQuestion, showGuessResults, shuffleArr, startGuessQuiz, startGuessTimer, stopGuessTimer };
