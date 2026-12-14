// Legacy module: features/result/empire-map
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { escH } from '../gate/gate-shell.mjs';

const EMPIRE_REGIONS={
  "maurya empire":{label:"Mauryan Extent · c. 250 BCE",cx:46,cy:42,rx:30,ry:34},
  "mughal empire":{label:"Mughal Extent · c. 1700 CE",cx:42,cy:38,rx:32,ry:38},
  "maratha empire":{label:"Maratha Extent · c. 1760 CE",cx:40,cy:50,rx:26,ry:30},
  "delhi sultanate":{label:"Delhi Sultanate Extent",cx:44,cy:35,rx:24,ry:26},
  "vijayanagara empire":{label:"Vijayanagara Extent",cx:42,cy:68,rx:20,ry:22},
  "gupta empire":{label:"Gupta Extent · c. 400 CE",cx:46,cy:38,rx:26,ry:28},
  "british raj":{label:"British India · c. 1900 CE",cx:44,cy:45,rx:34,ry:48},
  "chola dynasty":{label:"Chola Extent · c. 1030 CE",cx:40,cy:72,rx:18,ry:24},
  "indus valley civilisation":{label:"Indus Valley Sites",cx:30,cy:28,rx:18,ry:20},
  "vardhana dynasty":{label:"Harsha's Realm · c. 640 CE",cx:44,cy:32,rx:24,ry:24},
  "rashtrakuta dynasty":{label:"Rashtrakuta Extent · c. 800 CE",cx:40,cy:58,rx:24,ry:26},
  "sikh empire":{label:"Sikh Empire · c. 1830 CE",cx:32,cy:24,rx:16,ry:18},
  "pala empire":{label:"Pala Extent · c. 820 CE",cx:60,cy:42,rx:18,ry:20},
};

function getEmpireRegion(title){
  const key=title.toLowerCase().trim();
  if(EMPIRE_REGIONS[key]) return EMPIRE_REGIONS[key];
  for(const k of Object.keys(EMPIRE_REGIONS)){ if(key.includes(k)||k.includes(key)) return EMPIRE_REGIONS[k]; }
  return null;
}

function buildEmpireMapSvg(region){
  if(!region) return '';
  return `<div class="empire-map-box">
    <div class="empire-map-label">${escH(region.label)}</div>
    <svg viewBox="0 0 100 100" class="empire-map-svg">
      <path d="M30 8 L55 6 L68 18 L72 30 L65 38 L70 50 L60 65 L58 80 L45 95 L35 85 L32 70 L20 60 L18 40 L25 25 Z" fill="rgba(255,255,255,0.04)" stroke="var(--t-accent)" stroke-width="0.8" opacity="0.55"/>
      <ellipse cx="${region.cx}" cy="${region.cy}" rx="${region.rx}" ry="${region.ry}" fill="var(--t-glow)" stroke="var(--t-accent)" stroke-width="1" class="empire-pulse"/>
    </svg>
  </div>`;
}

export { EMPIRE_REGIONS, buildEmpireMapSvg, getEmpireRegion };
