// Legacy module: features/home/ui-enhancements-3
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { showToast } from '../../core/toast.mjs';

function animateCounters(){
  document.querySelectorAll('.stat-pill .num').forEach(el=>{
    const text=el.textContent.trim();
    const num=parseInt(text.replace(/[^0-9]/g,''));
    if(!num||isNaN(num)||text.includes('+'))return;
    let start=0;
    const step=Math.ceil(num/28);
    const timer=setInterval(()=>{
      start+=step;if(start>=num){start=num;clearInterval(timer);}
      el.textContent=start+(text.includes('+')?' +':'');
    },35);
  });
}

const gateForm2=document.getElementById('gateForm');

if(gateForm2)gateForm2.addEventListener('submit',()=>setTimeout(animateCounters,1300));

document.querySelectorAll('.era-card').forEach(card=>{
  card.addEventListener('mouseenter',()=>{
    const range=card.querySelector('.era-range');
    if(range&&!card._hinted){
      card._hinted=true;
      const hint=document.createElement('div');
      hint.style.cssText='position:absolute;bottom:.7rem;right:.9rem;font-family:JetBrains Mono,monospace;font-size:.6rem;color:rgba(223,168,64,.6);pointer-events:none;';
      hint.textContent='Click to explore →';
      card.appendChild(hint);
    }
  });
});

const _origPositionNode=window.__posNode;

function initReveal(){
  const revObs=new IntersectionObserver((entries)=>{
    entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');}});
  },{threshold:0.08});
  document.querySelectorAll('.reveal,.reveal-left,.reveal-right').forEach(el=>revObs.observe(el));
}

const _origGateSubmit=document.getElementById('gateForm');

if(_origGateSubmit){
  _origGateSubmit.addEventListener('submit',()=>setTimeout(initReveal,1400));
}

initReveal();

window.addEventListener('scroll',()=>{
  const ind=document.getElementById('eraIndicator');
  if(ind) ind.classList.toggle('show',window.scrollY>300);
},{passive:true});

(function(){
  const tickerLabel=document.querySelector('.ticker-label');
  if(!tickerLabel)return;
  const today=new Date();
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const badge=document.createElement('span');
  badge.className='today-badge';
  badge.textContent=today.getDate()+' '+months[today.getMonth()];
  tickerLabel.insertBefore(badge,tickerLabel.firstChild);
})();

(function(){
  const qi=document.getElementById('queryInput');
  const panel=document.getElementById('searchPanel');
  if(!qi||!panel)return;
  qi.addEventListener('focus',()=>panel.style.boxShadow='0 0 0 1px rgba(223,168,64,.2),0 20px 50px rgba(0,0,0,.5)');
  qi.addEventListener('blur',()=>panel.style.boxShadow='');
})();

(function(){
  const gf=document.getElementById('gateForm');
  if(!gf)return;
  gf.addEventListener('submit',function(){
    const name=(document.getElementById('nameInput').value||'').trim()||'Scholar';
    setTimeout(()=>showToast('Welcome, '+name+'! The chronicle is open 🏛','🙏'),1500);
  });
})();

export { _origGateSubmit, _origPositionNode, animateCounters, gateForm2, initReveal };
