// Legacy module: features/gate/welcome-popup
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { randomQuote } from '../../data/quotes.mjs';

let _wpQuoteTimer=null;

function flickerToNewQuote(){
  const qEl=document.getElementById('wpQuote');
  const aEl=document.getElementById('wpAttr');
  qEl.style.opacity='0';
  aEl.style.opacity='0';
  setTimeout(()=>{
    const pick=randomQuote();
    qEl.textContent=pick.q;
    aEl.textContent=pick.a;
    qEl.style.opacity='1';
    aEl.style.opacity='1';
  },350);
}

function showWelcomePopup(name){
  document.getElementById('wpName').textContent=name;
  const pick=randomQuote();
  const qEl=document.getElementById('wpQuote');
  const aEl=document.getElementById('wpAttr');
  qEl.style.transition='opacity .35s ease';
  aEl.style.transition='opacity .35s ease';
  qEl.textContent=pick.q;
  aEl.textContent=pick.a;
  const popup=document.getElementById('welcomePopup');
  popup.classList.add('visible');
  clearInterval(_wpQuoteTimer);
  _wpQuoteTimer=setInterval(flickerToNewQuote,4500); // rotates to a fresh random quote every 4.5s while popup is open
}

document.getElementById('wpContinue').addEventListener('click',()=>{
  document.getElementById('welcomePopup').classList.remove('visible');
  clearInterval(_wpQuoteTimer);
});

export { _wpQuoteTimer, flickerToNewQuote, showWelcomePopup };
