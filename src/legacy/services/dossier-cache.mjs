// Legacy module: services/dossier-cache
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { safeStore } from './storage.mjs';

const DOSSIER_CACHE_KEY='bharatDossierCache';

const DOSSIER_CACHE_MAX=40;

const _dossierMemCache=new Map();

function _loadDossierDiskCache(){ return safeStore.get(DOSSIER_CACHE_KEY,{}); }

function getCachedDossier(title){
  const key=title.toLowerCase();
  if(_dossierMemCache.has(key)) return _dossierMemCache.get(key);
  const disk=_loadDossierDiskCache();
  if(disk[key]){ _dossierMemCache.set(key,disk[key].data); return disk[key].data; }
  return null;
}

function setCachedDossier(title,data){
  const key=title.toLowerCase();
  _dossierMemCache.set(key,data);
  const disk=_loadDossierDiskCache();
  disk[key]={data,t:Date.now()};
  // trim oldest entries beyond the cap
  const entries=Object.entries(disk).sort((a,b)=>b[1].t-a[1].t);
  const trimmed=Object.fromEntries(entries.slice(0,DOSSIER_CACHE_MAX));
  safeStore.set(DOSSIER_CACHE_KEY,trimmed);
}

const LAST_GOOD_KEY='bharatLastGoodByQuery';

function rememberLastGood(query,data){
  const m=safeStore.get(LAST_GOOD_KEY,{});
  m[query.toLowerCase()]={data,t:Date.now()};
  safeStore.set(LAST_GOOD_KEY,m);
}

function getLastGood(query){
  const m=safeStore.get(LAST_GOOD_KEY,{});
  return m[query.toLowerCase()]?.data||null;
}

export { DOSSIER_CACHE_KEY, DOSSIER_CACHE_MAX, LAST_GOOD_KEY, _dossierMemCache, _loadDossierDiskCache, getCachedDossier, getLastGood, rememberLastGood, setCachedDossier };
