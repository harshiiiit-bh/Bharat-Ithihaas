// Legacy module: data/ticks
// Migrated verbatim from the v3 single-file index.html. The original ordering
// of these statements is preserved, and imports/exports are generated from a
// scope-analysis pass so shared state keeps its original binding.
import { queryInput, selectMode } from '../features/search/gateway.mjs';
import { runQuery } from '../features/search/run-query.mjs';

const TICKS=[
  {yr:"3300 BCE",t:"Indus Valley Civilization begins — one of Earth's earliest urban cultures"},
  {yr:"599 BCE",t:"Mahavira is born in Vaishali — founder of modern Jainism"},
  {yr:"563 BCE",t:"Siddhartha Gautama (Buddha) is born in Lumbini, Nepal"},
  {yr:"327 BCE",t:"Alexander the Great invades northwestern India, reaching the Indus"},
  {yr:"321 BCE",t:"Chandragupta Maurya founds the Maurya Empire, overthrowing the Nandas"},
  {yr:"269 BCE",t:"Ashoka ascends to the Mauryan throne after a bloody succession war"},
  {yr:"261 BCE",t:"Kalinga War — Ashoka witnesses 100,000 deaths and renounces violence forever"},
  {yr:"185 BCE",t:"Pushyamitra Shunga overthrows the last Mauryan emperor, founding the Shunga dynasty"},
  {yr:"320 CE",t:"Chandragupta I founds the Gupta Empire — beginning India's Golden Age"},
  {yr:"476 CE",t:"Aryabhata is born — he will explain zero, pi, and the rotation of Earth"},
  {yr:"606 CE",t:"Harsha Vardhana becomes King of Kanauj and unites much of North India"},
  {yr:"712 CE",t:"Muhammad bin Qasim conquers Sindh — first Arab conquest of the subcontinent"},
  {yr:"985 CE",t:"Rajaraja Chola I begins reign — builds the Brihadeeswarar Temple"},
  {yr:"1192 CE",t:"Battle of Tarain — Muhammad of Ghor defeats Prithviraj Chauhan"},
  {yr:"1206 CE",t:"Qutb ud-Din Aibak founds the Delhi Sultanate and begins the Qutb Minar"},
  {yr:"1336 CE",t:"Vijayanagara Empire is founded — the last great Hindu empire of the south"},
  {yr:"1498 CE",t:"Vasco da Gama reaches Calicut, opening the sea route from Europe to India"},
  {yr:"1526 CE",t:"Babur defeats Ibrahim Lodi at Panipat — the Mughal Empire begins"},
  {yr:"1556 CE",t:"Akbar the Great becomes Mughal Emperor at age 13 — his reign transforms India"},
  {yr:"1600 CE",t:"British East India Company is founded with a charter from Queen Elizabeth I"},
  {yr:"1627 CE",t:"Shivaji Maharaj is born — he will create the Maratha Empire from a mountain fort"},
  {yr:"1658 CE",t:"Aurangzeb imprisons his father Shah Jahan and seizes the Mughal throne"},
  {yr:"1680 CE",t:"Shivaji dies — but the Maratha confederacy he built will outlast the Mughals"},
  {yr:"1739 CE",t:"Nadir Shah sacks Delhi and carries away the Peacock Throne and Koh-i-Noor"},
  {yr:"1757 CE",t:"Battle of Plassey — Robert Clive defeats Siraj ud-Daulah, sealing British control"},
  {yr:"1799 CE",t:"Tipu Sultan, the Tiger of Mysore, dies defending his capital Seringapatam"},
  {yr:"1857 CE",t:"The Great Revolt of 1857 erupts — India's first organized war of independence"},
  {yr:"1869 CE",t:"Mohandas Karamchand Gandhi is born in Porbandar, Gujarat"},
  {yr:"1875 CE",t:"Dayananda Saraswati founds the Arya Samaj, igniting Hindu social reform"},
  {yr:"1885 CE",t:"Indian National Congress is founded in Bombay with 72 delegates"},
  {yr:"1897 CE",t:"Bal Gangadhar Tilak launches Shivaji Festival, turning history into protest"},
  {yr:"1905 CE",t:"Partition of Bengal by Lord Curzon ignites the Swadeshi Movement"},
  {yr:"1906 CE",t:"Muslim League is founded in Dhaka — reshaping Indian political destiny"},
  {yr:"1915 CE",t:"Gandhi returns to India from South Africa and is welcomed by millions"},
  {yr:"1919 CE",t:"Jallianwala Bagh Massacre — British troops fire on 379+ unarmed civilians"},
  {yr:"1920 CE",t:"Gandhi launches Non-Cooperation Movement — first mass civil disobedience"},
  {yr:"1928 CE",t:"Simon Commission is boycotted nationwide — 'Simon Go Back' echoes everywhere"},
  {yr:"1929 CE",t:"Jawaharlal Nehru hoists the Tricolour at Lahore — demanding full independence"},
  {yr:"1930 CE",t:"Gandhi leads the 390 km Dandi Salt March against the British salt tax"},
  {yr:"1931 CE",t:"Bhagat Singh, Rajguru and Sukhdev are hanged at Lahore Central Jail"},
  {yr:"1942 CE",t:"Quit India Movement — Gandhi declares Do or Die from Gowalia Tank, Bombay"},
  {yr:"1943 CE",t:"Bengal Famine — two to three million die as British policies divert food"},
  {yr:"1943 CE",t:"Subhas Chandra Bose takes command of the Indian National Army in Singapore"},
  {yr:"1946 CE",t:"Royal Indian Navy Mutiny — 20,000 sailors revolt against the British in Bombay"},
  {yr:"1947 CE",t:"India attains independence at midnight — Nehru delivers the Tryst with Destiny"},
  {yr:"1948 CE",t:"Gandhi is assassinated by Nathuram Godse in New Delhi, aged 78"},
  {yr:"1948 CE",t:"Indian Army liberates Hyderabad in Operation Polo — the Nizam surrenders"},
  {yr:"1950 CE",t:"The Constitution of India comes into force — India becomes a Republic"},
  {yr:"1962 CE",t:"Sino-Indian War — India suffers a humiliating defeat in the Himalayan border conflict"},
  {yr:"1971 CE",t:"Bangladesh Liberation War — India defeats Pakistan; 93,000 soldiers surrender"},
  {yr:"c. 1400 BCE",t:"Battle of the Ten Kings — King Sudas defeats a confederacy of ten tribal kings on the Ravi river"},
  {yr:"c. 1500 BCE",t:"Composition of the Rigveda begins — the oldest surviving Sanskrit text"},
  {yr:"c. 800 BCE",t:"Upanishads are composed, laying the philosophical foundation of Vedanta"},
  {yr:"326 BCE",t:"Battle of the Hydaspes — Alexander the Great defeats King Porus on the Jhelum river"},
  {yr:"305 BCE",t:"Chandragupta Maurya defeats Seleucus I, securing the Hindu Kush frontier"},
  {yr:"250 BCE",t:"Ashoka sends Buddhist missionaries to Sri Lanka, Central Asia, and the Mediterranean"},
  {yr:"78 CE",t:"Kanishka the Great expands the Kushan Empire across Central Asia and North India"},
  {yr:"399 CE",t:"Chinese monk Faxian begins his pilgrimage through Gupta India, recording its prosperity"},
  {yr:"629 CE",t:"Xuanzang arrives in India and studies at Nalanda University for years"},
  {yr:"712 CE",t:"Arab armies under Muhammad bin Qasim establish the first Muslim foothold in Sindh"},
  {yr:"1024 CE",t:"Mahmud of Ghazni raids and destroys the Somnath Temple"},
  {yr:"1191 CE",t:"First Battle of Tarain — Prithviraj Chauhan defeats Muhammad of Ghor"},
  {yr:"1290 CE",t:"Jalal ud-Din Khilji founds the Khilji dynasty of the Delhi Sultanate"},
  {yr:"1398 CE",t:"Timur sacks Delhi, leaving the Sultanate devastated for decades"},
  {yr:"1510 CE",t:"Portuguese capture Goa, establishing their first colonial foothold in India"},
  {yr:"1565 CE",t:"Battle of Talikota — allied Deccan Sultanates crush the Vijayanagara Empire"},
  {yr:"1631 CE",t:"Mumtaz Mahal dies in childbirth — Shah Jahan begins building the Taj Mahal"},
  {yr:"1666 CE",t:"Shivaji makes a daring escape from Aurangzeb's house arrest in Agra"},
  {yr:"1674 CE",t:"Shivaji is crowned Chhatrapati at Raigad, formally founding the Maratha Empire"},
  {yr:"1737 CE",t:"Marathas defeat the Mughals at the Battle of Delhi, asserting dominance in the north"},
  {yr:"1761 CE",t:"Third Battle of Panipat — Afghan forces under Ahmad Shah Abdali defeat the Marathas"},
  {yr:"1764 CE",t:"Battle of Buxar — British East India Company defeats a Mughal-Awadh-Bengal alliance"},
  {yr:"1857 CE",t:"Mangal Pandey's defiance at Barrackpore helps spark the Revolt of 1857"},
  {yr:"1905 CE",t:"Gopal Krishna Gokhale founds the Servants of India Society for social reform"},
  {yr:"1925 CE",t:"Rashtriya Swayamsevak Sangh (RSS) is founded in Nagpur"},
  {yr:"1929 CE",t:"Bhagat Singh and companions bomb the Central Legislative Assembly in Delhi"},
  {yr:"1935 CE",t:"Government of India Act introduces provincial autonomy under British oversight"},
  {yr:"1940 CE",t:"Muslim League passes the Lahore Resolution, demanding separate Muslim states"},
  {yr:"1945 CE",t:"INA soldiers are tried at the Red Fort, igniting nationwide protests demanding their release"},
  {yr:"1947 CE",t:"Radcliffe Line is drawn overnight, partitioning British India into two nations"},
  {yr:"1949 CE",t:"Constituent Assembly adopts the Constitution of India after nearly three years of drafting"},
  {yr:"1956 CE",t:"States Reorganisation Act redraws India's internal boundaries along linguistic lines"},
  {yr:"1965 CE",t:"Indo-Pakistani War of 1965 ends in stalemate after fierce tank battles in Punjab"},
  {yr:"1974 CE",t:"India conducts its first nuclear test, Smiling Buddha, at Pokhran"},
  {yr:"1984 CE",t:"Operation Blue Star and the assassination of Indira Gandhi shake the nation"},
  {yr:"1991 CE",t:"Finance Minister Manmohan Singh liberalizes the Indian economy, ending decades of restriction"},
];

function pickRandomTicks(n){
  const arr=TICKS.slice();
  for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}
  return arr.slice(0,n);
}

(function(){
  const w=document.getElementById('tickerEvents');
  const activeTicks=pickRandomTicks(22); // fresh random selection every page load
  activeTicks.forEach((ev,i)=>{
    const el=document.createElement('div');
    el.className='ticker-item'+(i===0?' visible':'');
    el.innerHTML=`<span class="yr">${ev.yr}</span>${ev.t}`;
    el.addEventListener('click',()=>{
      selectMode('topic');
      const q=ev.t.split('—')[0].replace(/[\d,+]+\s*(BCE|CE|km|,)\s*/gi,'').trim().replace(/\s+/g,' ').slice(0,55);
      queryInput.value=q;
      runQuery(q); // runQuery scrolls straight to the result once ready — lands on results, not the search bar
    });
    w.appendChild(el);
  });
  let cur=0;
  setInterval(()=>{
    const items=w.querySelectorAll('.ticker-item');
    items[cur].classList.remove('visible');
    cur=(cur+1)%items.length;
    items[cur].classList.add('visible');
  },3800);
})();

export { TICKS, pickRandomTicks };
