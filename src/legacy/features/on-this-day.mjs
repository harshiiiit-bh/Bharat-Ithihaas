// Legacy module: features/on-this-day
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from './gate/gate-shell.mjs';
import { safeStore } from '../services/storage.mjs';
import { getCachedDossier, setCachedDossier } from '../services/dossier-cache.mjs';
import { buildDateDossier } from '../services/dossier-builder.mjs';
import { showToast } from '../core/toast.mjs';

const OTD_DISMISS_KEY='bharatOtdDismissedDay';

async function loadOnThisDay(){
  const card=document.getElementById('onThisDayCard');
  if(!card)return;
  const todayKey=new Date().toISOString().slice(0,10);
  if(safeStore.get(OTD_DISMISS_KEY,null)===todayKey && !safeStore.get('otd-remind-pref',false))return; // user dismissed it today already
  const cacheKey='otd-'+todayKey;
  let r=getCachedDossier(cacheKey);
  card.classList.add('show');
  card.innerHTML=`<div class="otd-head"><h4>📅 On This Day in History</h4><button class="otd-close" aria-label="Dismiss">✕</button></div><div class="otd-body otd-loading">Consulting the archive…</div>`;
  card.querySelector('.otd-close').addEventListener('click',()=>{
    safeStore.set(OTD_DISMISS_KEY,todayKey);
    card.classList.remove('show');
  });
  if(!r){
    try{ r=await buildDateDossier('today'); setCachedDossier(cacheKey,r); }
    catch(e){ card.classList.remove('show'); return; }
  }
  const body=card.querySelector('.otd-body');
  if(!body)return; // card may have been dismissed while awaiting
  const lines=(r.acts&&r.acts.events.length)?r.acts.events:(r.highlights||[]);
  if(!lines.length){ card.classList.remove('show'); return; }
  const remindOn=safeStore.get('otd-remind-pref',false);
  body.innerHTML=`<ul>${lines.slice(0,5).map(l=>`<li onclick="selectMode('topic');queryInput.value='${escH(l.slice(0,40)).replace(/'/g,"\\'")}';document.getElementById('searchPanel').scrollIntoView({behavior:'smooth'});">${escH(l)}</li>`).join('')}</ul>
  <label class="otd-remind"><input type="checkbox" id="otdRemindChk" ${remindOn?'checked':''}> Remind me daily when I open the chronicle</label>`;
  const chk=document.getElementById('otdRemindChk');
  if(chk)chk.addEventListener('change',()=>{
    safeStore.set('otd-remind-pref',chk.checked);
    if(chk.checked)showToast('You\'ll see "On This Day" every time you visit 📅','🔔');
  });
}

export { OTD_DISMISS_KEY, loadOnThisDay };
