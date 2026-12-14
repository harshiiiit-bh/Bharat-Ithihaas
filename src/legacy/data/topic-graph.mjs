// Legacy module: data/topic-graph
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
const TOPIC_GRAPH={
  "maurya empire":["Chandragupta Maurya","Ashoka","Kalinga War","Chanakya"],
  "chandragupta maurya":["Maurya Empire","Chanakya","Bindusara","Seleucus I Nicator"],
  "ashoka":["Kalinga War","Maurya Empire","Buddhism","Edicts of Ashoka"],
  "kalinga war":["Ashoka","Buddhism","Maurya Empire"],
  "buddhism":["Ashoka","Gautama Buddha","Nalanda University","Maurya Empire"],
  "gupta empire":["Chandragupta I","Aryabhata","Kalidasa","Nalanda University"],
  "delhi sultanate":["Qutb ud-Din Aibak","Alauddin Khilji","Muhammad bin Tughluq","Vijayanagara Empire"],
  "mughal empire":["Babur","Akbar","Shah Jahan","Aurangzeb","Taj Mahal"],
  "akbar":["Mughal Empire","Din-i Ilahi","Rajput states","Humayun"],
  "battle of plassey":["Robert Clive","Siraj ud-Daulah","British Raj","Battle of Buxar"],
  "british raj":["Battle of Plassey","Revolt of 1857","Indian independence movement","Partition of India"],
  "revolt of 1857":["British Raj","Mangal Pandey","Rani Lakshmibai","Bahadur Shah II"],
  "indian independence movement":["Mahatma Gandhi","Quit India Movement","Subhas Chandra Bose","Partition of India"],
  "mahatma gandhi":["Quit India Movement","Dandi March","Indian independence movement","Assassination of Mahatma Gandhi"],
  "maratha empire":["Shivaji","Peshwa","Third Battle of Panipat","Battle of Plassey"],
  "shivaji":["Maratha Empire","Peshwa","Aurangzeb"],
  "vijayanagara empire":["Krishnadevaraya","Battle of Talikota","Delhi Sultanate","Hampi"],
  "taj mahal":["Shah Jahan","Mumtaz Mahal","Mughal Empire","Agra Fort","Humayun's Tomb"],
  "qutb minar":["Delhi Sultanate","Qutb ud-Din Aibak","Red Fort"],
  "brihadeeswarar temple":["Rajaraja I","Chola dynasty","Meenakshi Amman Temple"],
  "hawa mahal":["Jaipur","Rajput states","Amer Fort"],
  "konark sun temple":["Eastern Ganga dynasty","Chola dynasty","Brihadeeswarar Temple"],
  "red fort":["Mughal Empire","Shah Jahan","Indian independence movement","Qutb Minar"],
  "mehrangarh":["Rajput states","Jodhpur","Chittorgarh Fort"],
  "khajuraho group of monuments":["Chandela dynasty","Brihadeeswarar Temple","Konark Sun Temple"],
  "gol gumbaz":["Bijapur Sultanate","Deccan sultanates","Golconda Fort"],
  "chittorgarh fort":["Rajput states","Mehrangarh","Maharana Pratap"],
  "sanchi stupa":["Ashoka","Buddhism","Maurya Empire"],
  "meenakshi amman temple":["Madurai Nayak dynasty","Brihadeeswarar Temple","Chola dynasty"],
  "chand baori":["Rajput states","Step well","Hawa Mahal"],
  "golconda fort":["Qutb Shahi dynasty","Deccan sultanates","Gol Gumbaz"],
  "humayun's tomb":["Humayun","Mughal Empire","Taj Mahal","Akbar"],
  "hampi":["Vijayanagara Empire","Krishnadevaraya","Battle of Talikota"],
  "ellora caves":["Rashtrakuta Dynasty","Kailasa Temple","Ajanta Caves"],
  "ajanta caves":["Buddhism","Satavahana dynasty","Ellora Caves"],
  "fatehpur sikri":["Akbar","Mughal Empire","Din-i Ilahi","Agra Fort"],
  "jaisalmer fort":["Rajput states","Bhati dynasty","Chittorgarh Fort"],
  "agra fort":["Mughal Empire","Akbar","Shah Jahan","Fatehpur Sikri","Taj Mahal"],
  "sun temple, modhera":["Chaulukya dynasty","Konark Sun Temple","Gujarat"],
  "vidhana soudha":["Republic of India","Bengaluru","Mysore Kingdom"],
  "charminar":["Qutb Shahi dynasty","Golconda Fort","Hyderabad","Gol Gumbaz"],
};

function getRelatedFromGraph(title){
  const key=title.toLowerCase().trim();
  if(TOPIC_GRAPH[key]) return TOPIC_GRAPH[key];
  for(const k of Object.keys(TOPIC_GRAPH)){ if(key.includes(k)||k.includes(key)) return TOPIC_GRAPH[k]; }
  return null;
}

export { TOPIC_GRAPH, getRelatedFromGraph };
