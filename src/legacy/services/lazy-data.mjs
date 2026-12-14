// Legacy module: services/lazy-data
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
const _lazyDataCache={};

const LAZY_DATA_FILES={
  'data-guess-bank':'guess-bank.json',
  'data-story-library':'story-library.json',
  'data-extended-quotes':'extended-quotes.json',
};
function fetchLazyData(name,elementId,fallback){
  if(_lazyDataCache[name])return _lazyDataCache[name];
  // Data now lives in /data/*.json (fetched lazily, cached for the session),
  // with an inline <script type="application/json"> fallback if present.
  const p=new Promise(resolve=>{
    const finish=(value)=>{ resolve(value); };
    (async()=>{
      try{
        const file=LAZY_DATA_FILES[elementId];
        if(file){
          const base=(import.meta.env&&import.meta.env.BASE_URL)||'/';
          const res=await fetch(base+'data/'+file,{cache:'force-cache'});
          if(res.ok) return finish(await res.json());
          throw new Error('HTTP '+res.status);
        }
        const el=document.getElementById(elementId);
        if(!el)throw new Error('missing data element #'+elementId);
        finish(JSON.parse(el.textContent));
      }catch(err){
        try{
          const el=document.getElementById(elementId);
          if(el){ return finish(JSON.parse(el.textContent)); }
        }catch(_e){}
        console.warn('Lazy data load failed for',name,'- using fallback.',err);
        delete _lazyDataCache[name]; // allow a retry on next call rather than caching the failure forever
        finish(fallback);
      }
    })();
  });
  _lazyDataCache[name]=p;
  return p;
}

export { _lazyDataCache, fetchLazyData };
