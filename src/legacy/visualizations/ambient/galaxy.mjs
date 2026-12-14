// Legacy module: visualizations/ambient/galaxy
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
(function(){
  const layers=[
    {id:'stars-far',count:320,minSz:.5,maxSz:1.2,speed:.008,col:['#fff','#e8e0ff','#ffe8e0']},
    {id:'stars-mid',count:180,minSz:.8,maxSz:1.8,speed:.018,col:['#fff','#ffd580','#80d4ff','#ff9999']},
    {id:'stars-near',count:80,minSz:1.2,maxSz:2.8,speed:.035,col:['#fff','#ffe0a0','#a0e8ff']},
  ];
  layers.forEach(({id,count,minSz,maxSz,speed,col})=>{
    const el=document.getElementById(id);
    const stars=[];
    for(let i=0;i<count;i++){
      const s=document.createElement('div');
      const sz=minSz+Math.random()*(maxSz-minSz);
      const c=col[Math.floor(Math.random()*col.length)];
      const dur=2+Math.random()*5;
      const del=Math.random()*6;
      const op=.15+Math.random()*.75;
      s.style.cssText=`position:absolute;border-radius:50%;width:${sz}px;height:${sz}px;background:${c};left:${Math.random()*100}%;top:${Math.random()*100}%;opacity:${op};box-shadow:0 0 ${sz*2}px ${c};animation:twinkle ${dur}s ${del}s linear infinite;`;
      el.appendChild(s);
      stars.push({el:s,ox:Math.random()*100,oy:Math.random()*100});
    }
    el._stars=stars;el._speed=speed;
  });
  /* twinkle keyframes injected */
  if(!document.getElementById('twinkle-kf')){
    const st=document.createElement('style');st.id='twinkle-kf';
    st.textContent='@keyframes twinkle{0%,100%{opacity:.05;}50%{opacity:1;}}';
    document.head.appendChild(st);
  }
  /* parallax on scroll */
  let lastY=0;
  window.addEventListener('scroll',()=>{
    const sy=window.scrollY;
    const dy=sy-lastY;lastY=sy;
    layers.forEach(({id,speed})=>{
      const el=document.getElementById(id);
      if(!el)return;
      const cur=parseFloat(el.dataset.offset||0)+dy*speed;
      el.dataset.offset=cur;
      el.style.transform=`translateY(${-cur}px)`;
    });
  },{passive:true});
  /* parallax on mouse (desktop 3D tilt feel) */
  window.addEventListener('mousemove',e=>{
    const cx=e.clientX/window.innerWidth-.5;
    const cy=e.clientY/window.innerHeight-.5;
    layers.forEach(({id,speed})=>{
      const el=document.getElementById(id);
      if(!el)return;
      const curOff=parseFloat(el.dataset.offset||0);
      el.style.transform=`translateY(${-curOff}px) translateX(${cx*speed*400}px) translateY(${cy*speed*200}px)`;
    });
  });
})();

(function(){
  const w=document.getElementById('embers');
  const n=window.innerWidth<600?12:26;
  for(let i=0;i<n;i++){
    const el=document.createElement('div');el.className='ep';
    const sz=2+Math.random()*3;
    el.style.cssText=`left:${Math.random()*100}vw;width:${sz}px;height:${sz}px;animation-duration:${9+Math.random()*12}s;animation-delay:-${Math.random()*16}s;`;
    el.style.setProperty('--d',(Math.random()*70-35)+'px');
    w.appendChild(el);
  }
})();

(function(){
  const w=document.getElementById('gateStars');
  for(let i=0;i<220;i++){
    const s=document.createElement('div');s.className='gstar';
    const sz=Math.random()*2.4;
    const c=Math.random()>.85?'#ffd580':Math.random()>.7?'#a0d4ff':'#ffffff';
    s.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;width:${sz}px;height:${sz}px;background:${c};animation-duration:${1.5+Math.random()*4}s;animation-delay:-${Math.random()*6}s;`;
    w.appendChild(s);
  }
})();
