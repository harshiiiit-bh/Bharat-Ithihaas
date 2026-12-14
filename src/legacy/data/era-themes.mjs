// Legacy module: data/era-themes
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
const ERA_THEMES=[
  {key:'prehistoric',from:-3300,to:-1300,name:'Indus Valley Age',vars:{'--t-bg1':'#1a1408','--t-bg2':'#0d0a05','--t-accent':'#C99A4A','--t-accent2':'#8B6F3A','--t-glow':'rgba(201,154,74,0.18)'}},
  {key:'vedic',from:-1300,to:-600,name:'Vedic Age',vars:{'--t-bg1':'#1d1408','--t-bg2':'#0f0a04','--t-accent':'#D9A03C','--t-accent2':'#A6651F','--t-glow':'rgba(217,160,60,0.18)'}},
  {key:'mauryan',from:-600,to:-185,name:'Mauryan Era',vars:{'--t-bg1':'#160d12','--t-bg2':'#0a0608','--t-accent':'#C9622E','--t-accent2':'#8B2020','--t-glow':'rgba(201,98,46,0.2)'}},
  {key:'classical',from:-185,to:600,name:'Classical Golden Age',vars:{'--t-bg1':'#0e1410','--t-bg2':'#070b08','--t-accent':'#3FA08A','--t-accent2':'#DFA840','--t-glow':'rgba(63,160,138,0.16)'}},
  {key:'medieval',from:600,to:1206,name:'Medieval Kingdoms',vars:{'--t-bg1':'#150c18','--t-bg2':'#0a060c','--t-accent':'#8B4FC9','--t-accent2':'#C9622E','--t-glow':'rgba(139,79,201,0.16)'}},
  {key:'sultanate',from:1206,to:1526,name:'Delhi Sultanate Era',vars:{'--t-bg1':'#10120e','--t-bg2':'#070806','--t-accent':'#5A8A6E','--t-accent2':'#C9A03C','--t-glow':'rgba(90,138,110,0.16)'}},
  {key:'mughal',from:1526,to:1757,name:'Mughal Era',vars:{'--t-bg1':'#160f0a','--t-bg2':'#0a0705','--t-accent':'#E0AC4E','--t-accent2':'#8B2020','--t-glow':'rgba(224,172,78,0.2)'}},
  {key:'colonial',from:1757,to:1947,name:'Colonial Era',vars:{'--t-bg1':'#0c0e10','--t-bg2':'#050607','--t-accent':'#6B7A8C','--t-accent2':'#A03030','--t-glow':'rgba(107,122,140,0.14)'}},
  {key:'modern',from:1947,to:2027,name:'Independent India',vars:{'--t-bg1':'#070A0F','--t-bg2':'#04050A','--t-accent':'#2EC4B6','--t-accent2':'#E05C42','--t-glow':'rgba(46,196,182,0.14)'}},
];

const DEFAULT_THEME={key:'default',name:'The Chronicle',vars:{'--t-bg1':'#0d0a05','--t-bg2':'#04050A','--t-accent':'#DFA840','--t-accent2':'#E05C42','--t-glow':'rgba(223,168,64,0.14)'}};

function getThemeForYear(year){
  if(year==null) return DEFAULT_THEME;
  for(const t of ERA_THEMES){ if(year>=t.from && year<t.to) return t; }
  return DEFAULT_THEME;
}

function extractYear(text){
  if(!text) return null;
  const rangeMatch=text.match(/(\d{1,4})\s*[–\-]\s*\d{1,4}\s*(BCE|CE)/i);
  if(rangeMatch) return rangeMatch[2].toUpperCase()==='BCE' ? -parseInt(rangeMatch[1]) : parseInt(rangeMatch[1]);
  const bceMatch=text.match(/(\d{1,4})\s*BCE/i);
  if(bceMatch) return -parseInt(bceMatch[1]);
  const ceMatch=text.match(/(\d{3,4})\s*CE/i);
  if(ceMatch) return parseInt(ceMatch[1]);
  const plainYear=text.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/);
  if(plainYear) return parseInt(plainYear[1]);
  return null;
}

let _themeTransitionTimer=null;

function applyEraTheme(year){
  const theme=getThemeForYear(year);
  const root=document.documentElement;
  Object.entries(theme.vars).forEach(([k,v])=>root.style.setProperty(k,v));
  const ind=document.getElementById('eraIndicator');
  const txt=document.getElementById('eraIndicatorText');
  if(txt) txt.textContent=theme.name;
  if(ind){
    ind.classList.add('show');
    clearTimeout(_themeTransitionTimer);
    _themeTransitionTimer=setTimeout(()=>ind.classList.remove('show'),5000);
  }
  return theme;
}

export { DEFAULT_THEME, ERA_THEMES, _themeTransitionTimer, applyEraTheme, extractYear, getThemeForYear };
