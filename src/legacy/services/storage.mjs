// Legacy module: services/storage
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
const safeStore={
  get(key,fallback){ try{ const v=localStorage.getItem(key); return v==null?fallback:JSON.parse(v); }catch{ return fallback; } },
  set(key,val){ try{ localStorage.setItem(key,JSON.stringify(val)); return true; }catch{ return false; } },
  remove(key){ try{ localStorage.removeItem(key); }catch{} }
};

export { safeStore };
