// Legacy module: features/reading-depth
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { safeStore } from '../services/storage.mjs';

const READING_DEPTH_KEY='bharatReadingDepth';

function getReadingDepth(){ return safeStore.get(READING_DEPTH_KEY,'standard'); }

export function setReadingDepth(d){ safeStore.set(READING_DEPTH_KEY,d); renderReadingDepthControls(); }

function renderReadingDepthControls(){
  const wrap=document.getElementById('depthControls');
  if(!wrap)return;
  const cur=getReadingDepth();
  wrap.querySelectorAll('.depth-btn').forEach(b=>b.classList.toggle('active',b.dataset.depth===cur));
}

export { READING_DEPTH_KEY, getReadingDepth, renderReadingDepthControls, setReadingDepth };
