// Legacy module: features/quiz/historian
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
const HISTORIAN={
  correct:{
    base:[
      "✅ Indeed! The scribes shall record this moment of clarity.",
      "✅ Correct! Even the ancient sages nod in approval.",
      "✅ Yes! History itself sighs in relief.",
      "✅ Just so! A worthy successor to the chroniclers of old.",
      "✅ Precisely right! The royal court murmurs with approval.",
      "✅ Correct! Mark this date — a scholar has arrived.",
    ],
    streak3:[
      "✅ Three in a row! The court historian sits up straighter.",
      "✅ A streak begins! Even the stone pillars seem to listen closer now.",
      "✅ Three triumphs! Someone has clearly read more than the syllabus demands.",
      "✅ The chronicle notes an unusual run of brilliance. Continue, scholar.",
    ],
    streak6:[
      "✅ SIX correct! The royal trumpets sound — unnecessarily, but they insist.",
      "✅ A streak of six! I am being asked, quite seriously, if you are a reincarnated vizier.",
      "✅ Six! At this rate I shall have to invent a new title just for you.",
      "✅ Astonishing. The court scribes have started a betting pool on how far you'll go.",
    ],
    streak10:[
      "✅ TEN in a row?! I must sit down. Someone fetch the royal physician — for ME.",
      "✅ A perfect ten-streak. Legends will speak of this. I will personally see to it.",
      "✅ Ten correct answers! At this point I am merely a narrator to your inevitable greatness.",
    ],
  },
  wrong:[
    "❌ Alas! Wrong. The court historian weeps softly into his scroll.",
    "❌ Incorrect! Somewhere, an ancient king sighs in disappointment.",
    "❌ Not quite. Even the wisest ministers erred once — though rarely on something this simple.",
    "❌ Wrong, I'm afraid. The royal chronicle has, regretfully, noted it down.",
    "❌ Oh dear. That answer would not have survived peer review at Nalanda.",
    "❌ Incorrect! Do not worry — even great empires fell for less embarrassing reasons.",
  ],
  wrongAfterStreak:[
    "💔 And the streak ends! Magnificent while it lasted — truly, a tragedy worthy of verse.",
    "💔 Alas, the streak crumbles like an unguarded fort. It was glorious while it stood.",
    "💔 The empire of your winning streak has fallen. History remembers it fondly.",
  ],
  timeout:[
    "⏰ Time's up! The hourglass shows no mercy, scholar.",
    "⏰ The sands ran out! Even Akbar's swiftest messenger could not have saved this one.",
    "⏰ Too slow! The court clock waits for no one, however royal.",
    "⏰ Time has expired. The chronicle records hesitation, not failure — but still, hesitation.",
  ],
  verdict:{
    100:["Flawless. The chronicle bows to you.","A perfect record! I shall personally inscribe your name in gold leaf.","Not a single error. The royal court has nothing left to teach you."],
    80:["Exceptional knowledge of Indian history.","Most impressive! You have clearly spent time among the old scrolls.","The court is thoroughly satisfied — a rare honor."],
    60:["Solid grasp — a few gaps worth exploring.","Respectable! A few corners of the chronicle remain unread.","Good work, though the elders raise one eyebrow, not two."],
    40:["A good start. Time to dive deeper into the chronicle.","An honest effort — the chronicle has seen worse, and far better.","There is potential here, buried under a few centuries of confusion."],
    0:["Every scholar begins somewhere — go explore and try again.","The court historian remains hopeful. Barely. But hopeful.","A humble beginning. Even great dynasties started from nothing."],
  },
};

const _historianLastLine={};

function historianPick(category){
  const pool=HISTORIAN[category];
  if(!pool||!pool.length)return '';
  let pick=pool[Math.floor(Math.random()*pool.length)];
  if(pool.length>1){
    while(pick===_historianLastLine[category]){ pick=pool[Math.floor(Math.random()*pool.length)]; }
  }
  _historianLastLine[category]=pick;
  return pick;
}

function historianCorrectLine(streak){
  if(streak>=10)return pickFromNested('correct','streak10');
  if(streak>=6)return pickFromNested('correct','streak6');
  if(streak>=3)return pickFromNested('correct','streak3');
  return pickFromNested('correct','base');
}

function pickFromNested(group,subkey){
  const pool=HISTORIAN[group][subkey];
  const cacheKey=group+'.'+subkey;
  let pick=pool[Math.floor(Math.random()*pool.length)];
  if(pool.length>1){
    while(pick===_historianLastLine[cacheKey]){ pick=pool[Math.floor(Math.random()*pool.length)]; }
  }
  _historianLastLine[cacheKey]=pick;
  return pick;
}

function historianWrongLine(priorStreak){
  return priorStreak>=3 ? historianPick('wrongAfterStreak') : historianPick('wrong');
}

function historianTimeoutLine(){
  return historianPick('timeout');
}

function historianVerdict(pct){
  const tier=pct===100?'100':pct>=80?'80':pct>=60?'60':pct>=40?'40':'0';
  return pickFromNested('verdict',tier);
}

export { HISTORIAN, _historianLastLine, historianCorrectLine, historianPick, historianTimeoutLine, historianVerdict, historianWrongLine, pickFromNested };
