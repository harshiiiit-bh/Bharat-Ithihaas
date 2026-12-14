// Legacy module: features/home/ui-enhancements-2
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { QUOTES } from '../../data/quotes.mjs';

(function(){
  const bar=document.getElementById('pageProgress');
  if(!bar)return;
  window.addEventListener('scroll',()=>{
    const docH=document.documentElement.scrollHeight-window.innerHeight;
    if(docH<=0){bar.style.width='0%';return;}
    bar.style.width=Math.min(100,(window.scrollY/docH)*100)+'%';
  },{passive:true});
})();

(function(){
  const QUOTES=[
    {q:"Arise, awake, and stop not till the goal is reached.",a:"Swami Vivekananda"},
    {q:"Be the change you wish to see in the world.",a:"Mahatma Gandhi"},
    {q:"A nation's culture resides in the hearts and souls of its people.",a:"Mahatma Gandhi"},
    {q:"The greatest glory in living lies not in never falling, but in rising every time we fall.",a:"Subhas Chandra Bose"},
    {q:"Swaraj is my birthright and I shall have it.",a:"Bal Gangadhar Tilak"},
    {q:"If blood be shed, let it be our blood.",a:"Mahatma Gandhi"},
    {q:"India has known the innocence and insouciance of childhood, the passion and abandonment of youth, and the ripe wisdom of maturity.",a:"Jawaharlal Nehru"},
    {q:"The future belongs to those who believe in the beauty of their dreams.",a:"Bhagat Singh"},
    {q:"Every Indian should be proud of the great culture and heritage of this country.",a:"A.P.J. Abdul Kalam"},
    {q:"My religion is based on truth and non-violence.",a:"Mahatma Gandhi"},
  ];
  let qi=0;
  const qEl=document.getElementById('heroQuoteText');
  const aEl=document.getElementById('heroQuoteAttr');
  if(!qEl||!aEl)return;
  function setQuote(idx){
    const p=QUOTES[idx%QUOTES.length];
    qEl.style.opacity='0';aEl.style.opacity='0';
    setTimeout(()=>{
      qEl.textContent=p.q;aEl.textContent='— '+p.a;
      qEl.style.transition='opacity .5s ease';aEl.style.transition='opacity .5s ease';
      qEl.style.opacity='1';aEl.style.opacity='1';
    },350);
  }
  setInterval(()=>setQuote(++qi),6000);
})();
