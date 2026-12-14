// Legacy module: features/result/graph-view
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from '../gate/gate-shell.mjs';
import { getRelatedFromGraph } from '../../data/topic-graph.mjs';
import { activateOverlay, deactivateOverlay } from '../../core/overlay.mjs';

let _graphRootTitle=null;

function _graphSpokesFor(r){
  return [...new Set([...(r.related||[]),...(r.figs||[]).slice(0,4)])].slice(0,8);
}

function renderRelationGraphSvg(rootTitle,spokes,expandedTitle,expandedSpokes){
  const cx=380,cy=260,radius=190;
  const nodes=spokes.map((s,i)=>{
    const angle=(i/spokes.length)*Math.PI*2-Math.PI/2;
    return{title:s,x:cx+radius*Math.cos(angle),y:cy+radius*Math.sin(angle)};
  });
  const edges=nodes.map(n=>`<line class="graph-edge" x1="${cx}" y1="${cy}" x2="${n.x}" y2="${n.y}"/>`).join('');
  const centerNode=`<g class="graph-node center"><circle cx="${cx}" cy="${cy}" r="46"/><text x="${cx}" y="${cy+4}" text-anchor="middle" font-size="11">${escH(rootTitle.length>16?rootTitle.slice(0,15)+'…':rootTitle)}</text></g>`;
  let extraRing='';
  let leafNodes=nodes.map(n=>{
    const isExpanded=expandedTitle&&n.title===expandedTitle;
    const safe=escH(n.title).replace(/'/g,"\\'");
    if(isExpanded&&expandedSpokes&&expandedSpokes.length){
      const r2=78;
      const subNodes=expandedSpokes.map((s,j)=>{
        const angle=(j/expandedSpokes.length)*Math.PI*2-Math.PI/2;
        return{title:s,x:n.x+r2*Math.cos(angle),y:n.y+r2*Math.sin(angle)};
      });
      extraRing+=subNodes.map(sn=>`<line class="graph-edge sub" x1="${n.x}" y1="${n.y}" x2="${sn.x}" y2="${sn.y}"/>`).join('');
      extraRing+=subNodes.map(sn=>{
        const ssafe=escH(sn.title).replace(/'/g,"\\'");
        return `<g class="graph-node sub" onclick="closeGraphView();relClick('${ssafe}')"><circle cx="${sn.x}" cy="${sn.y}" r="24"/><text x="${sn.x}" y="${sn.y+3}" text-anchor="middle" font-size="8">${escH(sn.title.length>12?sn.title.slice(0,11)+'…':sn.title)}</text></g>`;
      }).join('');
    }
    return `<g class="graph-node leaf${isExpanded?' expanded':''}" data-title="${safe}" ondblclick="closeGraphView();relClick('${safe}')"><circle cx="${n.x}" cy="${n.y}" r="34"/><text x="${n.x}" y="${n.y+4}" text-anchor="middle" font-size="9.5">${escH(n.title.length>14?n.title.slice(0,13)+'…':n.title)}</text></g>`;
  }).join('');
  const box=document.getElementById('graphContent');
  box.innerHTML=`<h3>${escH(rootTitle)}</h3><p class="graph-sub">Tap a topic to expand its own connections · double-tap to jump there</p>
    <div class="graph-svg-wrap"><svg viewBox="0 0 760 520" width="100%" style="max-width:680px">${edges}${extraRing}${centerNode}${leafNodes}</svg></div>`;
  box.querySelectorAll('.graph-node.leaf').forEach(node=>{
    node.addEventListener('click',(e)=>{
      const t=node.dataset.title;
      if(expandedTitle===t){ renderRelationGraphSvg(rootTitle,spokes,null,null); return; }
      const sub=getRelatedFromGraph(t);
      renderRelationGraphSvg(rootTitle,spokes,t,(sub||[]).slice(0,5));
    });
  });
}

export function openRelationGraph(r){
  if(!r)return;
  _graphRootTitle=r.title;
  const box=document.getElementById('graphContent');
  const spokes=_graphSpokesFor(r);
  if(!spokes.length){
    box.innerHTML=`<h3>${escH(r.title)}</h3><div class="graph-empty">No connected topics found for this entry yet.</div>`;
  }else{
    renderRelationGraphSvg(r.title,spokes,null,null);
  }
  const gv=document.getElementById('graphView');
  gv.classList.add('active');
  activateOverlay('graphView',closeGraphView);
  document.getElementById('graphClose').focus();
}

export function closeGraphView(){
  deactivateOverlay('graphView');
}

document.getElementById('graphClose').addEventListener('click',closeGraphView);

export { _graphRootTitle, _graphSpokesFor, closeGraphView, openRelationGraph, renderRelationGraphSvg };
