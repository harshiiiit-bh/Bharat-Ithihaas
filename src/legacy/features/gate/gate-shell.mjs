// Legacy module: features/gate/gate-shell
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
const gate=document.getElementById('gate'),site=document.getElementById('site');

document.body.style.overflow='hidden';

document.documentElement.style.overflow='hidden';

export function escH(s){const d=document.createElement('div');d.innerText=s==null?'':String(s);return d.innerHTML;}

export { escH, gate, site };
