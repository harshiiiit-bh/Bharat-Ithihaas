// Legacy module: utils/text
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
function parseSections(text){
  const lines=text.split('\n').map(l=>l.trim()).filter(l=>l.length>0);
  const secs={};let cur='Overview';let buf=[];
  const SM=/^(Early life|Background|Origins?|Rise|Reign|Rule|Administration|Military|Campaigns?|Conquest|Legacy|Death|Decline|Fall|Aftermath|Significance|Impact|Economy|Religion|Culture|Architecture|Geography|Family|History|Formation|Events?|Course|Outcome|Causes?|Effects?)$/i;
  for(const l of lines){
    if(SM.test(l)&&l.length<40){if(buf.length)secs[cur]=(secs[cur]||[]).concat(buf);cur=l;buf=[];}
    else if(l.length>30)buf.push(l);
  }
  if(buf.length)secs[cur]=(secs[cur]||[]).concat(buf);
  return secs;
}

function figNames(links){
  const bl=/\b(district|state|river|empire|dynasty|kingdom|war|battle|treaty|movement|party|city|fort|temple|college|university|century|india|period|era|age|congress|committee|council|society|company|administration|government|assembly|conference|commission|board|union|alliance|league|front|organisation|organization|institute|ministry|department|march|day|act\b|nawab of|sultan of|king of|emperor of|raja of|maharaja of|governor of|viceroy of|ruler of)\b/i;
  return links.filter(t=>{if(bl.test(t))return false;const w=t.split(' ');return w.length>=2&&w.length<=4&&/^[A-Z]/.test(t)&&!/^\d/.test(t);}).slice(0,7);
}

const NAME_STOPWORDS=new Set(["The","This","That","These","Those","It","His","Her","Their","Its","They","He","She",
  "January","February","March","April","May","June","July","August","September","October","November","December",
  "India","Indian","British","English","Empire","Kingdom","Dynasty","War","Battle","Movement","Act","Treaty",
  "However","Although","Despite","During","After","Before","Following","According","Today","Later","Eventually","In"]);

const ENTITY_BLOCKLIST=/\b(war|congress|committee|council|society|company|administration|government|assembly|conference|commission|board|union|alliance|league|front|organisation|organization|institute|ministry|department|movement|march|day|act|treaty|empire|dynasty|kingdom|party|sultanate|presidency|nations|disobedience|cooperation)\b/i;

function extractEntitiesFromText(paragraphs,links){
  const linkSet=new Set((links||[]).map(l=>l.toLowerCase()));
  const counts={};
  // 2-4 word capitalized phrases that look like proper names/titles. Matched PER SENTENCE so a
  // capitalized word ending one sentence can never fuse with the capitalized word starting the next.
  const sentences=paragraphs.join(' ').split(/(?<=[.!?])\s+/);
  const re=/\b([A-Z][a-zA-Z.'-]+(?:\s[A-Z][a-zA-Z.'-]+){1,3})\b/g;
  sentences.forEach(sentence=>{
    let m;
    re.lastIndex=0;
    while((m=re.exec(sentence))){
      let phrase=m[1].trim().replace(/[.,;:]+$/,'');
      const firstWord=phrase.split(' ')[0];
      if(NAME_STOPWORDS.has(firstWord))continue;
      if(ENTITY_BLOCKLIST.test(phrase))continue;
      if(phrase.length<5||phrase.length>40)continue;
      counts[phrase]=(counts[phrase]||0)+1;
    }
  });
  const ranked=Object.keys(counts).map(name=>({
    name,
    count:counts[name],
    isLinked:linkSet.has(name.toLowerCase())
  }));
  // confirmed-link names are far more trustworthy as real entities than unlinked text matches
  ranked.sort((a,b)=>(b.isLinked-a.isLinked)*1000+(b.count-a.count));
  return ranked;
}

export { ENTITY_BLOCKLIST, NAME_STOPWORDS, extractEntitiesFromText, figNames, parseSections };
