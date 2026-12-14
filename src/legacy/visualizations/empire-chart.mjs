// Legacy module: visualizations/empire-chart
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from '../features/gate/gate-shell.mjs';
import { EMPIRE_TIMELINE_DATA } from '../data/empire-timeline.mjs';
import { queryInput, selectMode } from '../features/search/gateway.mjs';
import { runQuery } from '../features/search/run-query.mjs';

function renderEmpireChart(){
  const svg=document.getElementById('empireChartSvg');
  if(!svg) return;
  const data=EMPIRE_TIMELINE_DATA;
  const W=1000,H=480,padL=190,padR=30,padT=20,padB=40;
  const minY=-3300,maxY=2026;
  const rowH=(H-padT-padB)/data.length;
  const xFor=y=>padL+((y-minY)/(maxY-minY))*(W-padL-padR);
  let svgParts=[];
  // gridlines + axis labels every 500 years
  for(let yr=-3000; yr<=2000; yr+=500){
    const x=xFor(yr);
    svgParts.push(`<line class="ec-axis-line" x1="${x}" y1="${padT}" x2="${x}" y2="${H-padB}"/>`);
    const lbl=yr<0?Math.abs(yr)+' BCE':yr+' CE';
    svgParts.push(`<text class="ec-label" x="${x}" y="${H-padB+18}" text-anchor="middle">${lbl}</text>`);
  }
  data.forEach((d,i)=>{
    const y=padT+i*rowH+rowH*0.22;
    const barH=rowH*0.56;
    const x1=xFor(d.from), x2=xFor(d.to);
    svgParts.push(`<text class="ec-name" x="${padL-14}" y="${y+barH*0.72}" text-anchor="end">${escH(d.name)}</text>`);
    svgParts.push(`<rect class="ec-bar" data-idx="${i}" x="${x1}" y="${y}" width="${Math.max(2,x2-x1)}" height="${barH}" rx="5" fill="${d.color}" opacity="0.85"/>`);
  });
  svg.innerHTML=svgParts.join('');
  // legend
  const legend=document.getElementById('ecLegend');
  if(legend){
    legend.innerHTML=data.map(d=>`<div class="ec-legend-item"><span class="ec-legend-dot" style="background:${d.color}"></span>${escH(d.name)}</div>`).join('');
  }
  // tooltip interactivity
  const tooltip=document.getElementById('ecTooltip');
  const wrap=svg.closest('.empire-chart-wrap');
  svg.querySelectorAll('.ec-bar').forEach(bar=>{
    bar.addEventListener('mouseenter',e=>{
      const d=data[+bar.dataset.idx];
      const span=(d.from<0?Math.abs(d.from)+' BCE':d.from+' CE')+' — '+(d.to<0?Math.abs(d.to)+' BCE':d.to+' CE');
      tooltip.innerHTML=`<span class="tt-title">${escH(d.name)}</span>${span}<br>${escH(d.note)}`;
      tooltip.classList.add('show');
    });
    bar.addEventListener('mousemove',e=>{
      const r=wrap.getBoundingClientRect();
      tooltip.style.left=(e.clientX-r.left+14)+'px';
      tooltip.style.top=(e.clientY-r.top-10)+'px';
    });
    bar.addEventListener('mouseleave',()=>tooltip.classList.remove('show'));
    bar.addEventListener('click',()=>{
      const d=data[+bar.dataset.idx];
      selectMode('era');queryInput.value=d.name;
      document.getElementById('gateway-sec').scrollIntoView({behavior:'smooth',block:'start'});
      setTimeout(()=>runQuery(d.name),350);
    });
  });
}

renderEmpireChart();

export { renderEmpireChart };
