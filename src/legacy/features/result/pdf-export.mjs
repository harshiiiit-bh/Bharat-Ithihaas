// Legacy module: features/result/pdf-export
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from '../gate/gate-shell.mjs';
import { toast } from './render.mjs';

export function exportResultAsPdf(){
  const r=window._lastResult;
  if(!r){toast('Nothing to export yet');return;}
  const w=window.open('','_blank');
  if(!w){toast('Please allow pop-ups to export a PDF');return;}
  const bodyHtml=document.querySelector('#resultArea .res-main')?.innerHTML||'<p>No content.</p>';
  w.document.write(`<!DOCTYPE html><html><head><title>${escH(r.title)} — Bhārat Itihās</title>
    <style>body{font-family:Georgia,serif;max-width:680px;margin:2rem auto;padding:0 1.5rem;color:#1a1a1a;line-height:1.6;}
    h1{font-size:1.8rem;margin-bottom:.2rem;}h4{margin-top:1.6rem;color:#5a3d8a;}
    .src{margin-top:2rem;font-size:.85rem;color:#666;}</style></head>
    <body><h1>${escH(r.title)}</h1><p><em>${escH(r.period||'')}</em></p>${bodyHtml}
    <p class="src">Source: <a href="${r.url}">${r.url}</a></p>
    <script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script>
    </body></html>`);
  w.document.close();
}

export { exportResultAsPdf };
