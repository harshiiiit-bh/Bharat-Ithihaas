// Learning lab: difficulty levels, generated quizzes (from curated records,
// never fabricated facts), flashcards, chronology challenge, map-ID test and
// progress analytics persisted to localStorage.
import {
  dynasties, rulers, battles, operations, monuments, documents, modern,
} from '../../services/registry';
import { esc, yearLabel } from './shared';

interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  explain: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

interface ProgressState {
  attempts: number;
  correct: number;
  byTopic: Record<string, { attempts: number; correct: number }>;
  bestStreak: number;
  flashcardsSeen: string[];
}

const KEY = 'bharat-progress-v4';

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { attempts: 0, correct: 0, byTopic: {}, bestStreak: 0, flashcardsSeen: [] };
}
function saveProgress(p: ProgressState) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {}
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const capitalOf = (d: any): string | null =>
  Array.isArray(d.capital) && d.capital.length ? d.capital[0] : null;

export function buildQuizBank(): QuizQuestion[] {
  const qs: QuizQuestion[] = [];
  const dyns = dynasties.records as any[];
  const caps = dyns.map(capitalOf).filter(Boolean) as string[];
  const uniqCaps = Array.from(new Set(caps));

  // 1. Capital-of-dynasty
  for (const d of dyns) {
    const cap = capitalOf(d);
    if (!cap) continue;
    const distractorPool = uniqCaps.filter((c) => c !== cap);
    const opts = shuffle([cap, ...shuffle(distractorPool).slice(0, 3)]);
    qs.push({
      q: `What was the principal capital of the ${d.name}?`,
      options: opts,
      answer: opts.indexOf(cap),
      explain: `${d.name} (${yearLabel(d.startYear)}–${yearLabel(d.endYear)}) was centred on ${cap}.`,
      topic: 'Dynasties', difficulty: 'easy',
    });
  }
  // 2. Battle year
  for (const b of battles.records as any[]) {
    if (b.approximate) continue;
    const options = shuffle([b.startYear, b.startYear + 11, b.startYear - 17, b.startYear + 29]);
    qs.push({
      q: `In which year did the following conflict take place: ${b.name}?`,
      options: options.map((y) => yearLabel(y)),
      answer: options.indexOf(b.startYear),
      explain: `${b.name} is dated to ${yearLabel(b.startYear)}. ${b.context}`,
      topic: 'Conflicts', difficulty: 'medium',
    });
  }
  // 3. Ruler → dynasty
  for (const r of rulers.records as any[]) {
    if (!r.dynasty) continue;
    const dynNames = Array.from(new Set((rulers.records as any[]).map((x: any) => x.dynasty).filter(Boolean)));
    const opts = shuffle([r.dynasty, ...shuffle(dynNames.filter((x) => x !== r.dynasty)).slice(0, 3)]);
    qs.push({
      q: `Which dynasty or ruling house did ${r.name} belong to?`,
      options: opts,
      answer: opts.indexOf(r.dynasty),
      explain: `${r.name} — ${r.reign || yearLabel(r.startYear)} — ${r.dynasty}.`,
      topic: 'Rulers', difficulty: 'medium',
    });
  }
  // 4. Monument → builder
  for (const m of monuments.records as any[]) {
    if (!m.builtBy) continue;
    const builders = Array.from(new Set((monuments.records as any[]).map((x: any) => x.builtBy).filter(Boolean)));
    if (builders.length < 4) continue;
    const opts = shuffle([m.builtBy, ...shuffle(builders.filter((x) => x !== m.builtBy)).slice(0, 3)]);
    qs.push({
      q: `Who commissioned the ${m.name}?`,
      options: opts,
      answer: opts.indexOf(m.builtBy),
      explain: `${m.name} at ${m.location?.name || m.region} — ${m.period || yearLabel(m.startYear)}.`,
      topic: 'Monuments', difficulty: 'easy',
    });
  }
  // 5. Operation → record type / service
  for (const o of operations.records as any[]) {
    if (!o.services?.length) continue;
    const svc = o.services[0];
    const allSvc = Array.from(new Set((operations.records as any[]).flatMap((x: any) => x.services || [])));
    if (allSvc.length < 4) continue;
    const opts = shuffle([svc, ...shuffle(allSvc.filter((x) => x !== svc)).slice(0, 3)]);
    qs.push({
      q: `${o.name} primarily involved which service?`,
      options: opts,
      answer: opts.indexOf(svc),
      explain: `${o.name} (${o.startYear}) — ${o.theatre || o.region}.`,
      topic: 'Military operations', difficulty: 'hard',
    });
  }
  // 6. Document year
  for (const d of documents.records as any[]) {
    if (d.startYear < 1700) continue;
    const opts = shuffle([d.startYear, d.startYear + 9, d.startYear - 13, d.startYear + 21]);
    qs.push({
      q: `When was the ${d.name} adopted or enacted?`,
      options: opts.map((y) => yearLabel(y)),
      answer: opts.indexOf(d.startYear),
      explain: `${d.name} — ${yearLabel(d.startYear)}. ${d.context}`,
      topic: 'Documents', difficulty: 'medium',
    });
  }
  // 7. Modern milestones
  for (const m of modern.records as any[]) {
    const opts = shuffle([m.startYear, m.startYear + 7, m.startYear - 12, m.startYear + 19]);
    qs.push({
      q: `In which year did this milestone occur: ${m.name}?`,
      options: opts.map((y) => yearLabel(y)),
      answer: opts.indexOf(m.startYear),
      explain: `${m.name} — ${yearLabel(m.startYear)}.`,
      topic: 'Modern India', difficulty: 'easy',
    });
  }
  return qs;
}

export function renderLearning(container: HTMLElement) {
  const progress = loadProgress();
  const bank = buildQuizBank();
  const topics = Array.from(new Set(bank.map((q) => q.topic)));

  container.innerHTML = `
    <div class="learn-tabs" role="tablist">
      <button class="learn-tab is-active" data-learn="quiz" role="tab">Quiz</button>
      <button class="learn-tab" data-learn="flashcards" role="tab">Flashcards</button>
      <button class="learn-tab" data-learn="chronology" role="tab">Chronology</button>
      <button class="learn-tab" data-learn="mapid" role="tab">Map ID</button>
      <button class="learn-tab" data-learn="progress" role="tab">Progress</button>
      <button class="learn-tab" data-learn="revision" role="tab">Revision notes</button>
    </div>
    <div id="learnBody"></div>`;

  const body = container.querySelector('#learnBody') as HTMLElement;
  let active = 'quiz';

  container.querySelectorAll('.learn-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      container.querySelectorAll('.learn-tab').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      active = String((tab as HTMLElement).dataset.learn);
      render();
    });
  });

  function render() {
    if (active === 'quiz') renderQuiz();
    else if (active === 'flashcards') renderFlashcards();
    else if (active === 'chronology') renderChronology();
    else if (active === 'mapid') renderMapId();
    else if (active === 'progress') renderProgress();
    else renderRevision();
  }

  /* ── Quiz with difficulty + topic filter ── */
  function renderQuiz() {
    body.innerHTML = `
      <div class="studio-toolbar">
        <select class="studio-select" id="quizTopic" aria-label="Quiz topic">
          <option value="">All topics</option>
          ${topics.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}
        </select>
        <select class="studio-select" id="quizDiff" aria-label="Quiz difficulty">
          <option value="all">All levels</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <button class="mini-btn primary" id="quizStart">Start quiz (10 Q)</button>
      </div>
      <div id="quizStage"></div>`;
    (body.querySelector('#quizStart') as HTMLElement).addEventListener('click', () => {
      const topic = (body.querySelector('#quizTopic') as HTMLSelectElement).value;
      const diff = (body.querySelector('#quizDiff') as HTMLSelectElement).value;
      let pool = bank.filter((q) => (!topic || q.topic === topic) && (diff === 'all' || q.difficulty === diff));
      if (!pool.length) pool = bank;
      const qs = shuffle(pool).slice(0, 10);
      runQuiz(qs);
    });
  }

  function runQuiz(qs: QuizQuestion[]) {
    let idx = 0, score = 0, streak = 0;
    const stage = body.querySelector('#quizStage') as HTMLElement;
    function show() {
      if (idx >= qs.length) return finish();
      const q = qs[idx];
      stage.innerHTML = `
        <div class="quiz-head"><span>Question ${idx + 1} of ${qs.length}</span><span class="quiz-score">Score ${score}</span></div>
        <div class="quiz-q">${esc(q.q)}</div>
        <div class="quiz-opts">${q.options.map((o, i) => `<button class="quiz-opt" data-i="${i}">${esc(o)}</button>`).join('')}</div>
        <div class="quiz-feedback" id="quizFb"></div>`;
      stage.querySelectorAll('.quiz-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = +String((btn as HTMLElement).dataset.i);
          const correct = i === q.answer;
          if (correct) { score++; streak++; } else streak = 0;
          progress.attempts++;
          if (correct) progress.correct++;
          progress.bestStreak = Math.max(progress.bestStreak, streak);
          const tp = progress.byTopic[q.topic] || { attempts: 0, correct: 0 };
          tp.attempts++; if (correct) tp.correct++;
          progress.byTopic[q.topic] = tp;
          saveProgress(progress);
          stage.querySelectorAll('.quiz-opt').forEach((b, j) => {
            (b as HTMLButtonElement).disabled = true;
            if (j === q.answer) b.classList.add('is-correct');
            if (j === i && !correct) b.classList.add('is-wrong');
          });
          (stage.querySelector('#quizFb') as HTMLElement).innerHTML = `
            <div class="${correct ? 'fb-ok' : 'fb-no'}">${correct ? '✓ Correct' : '✗ Not quite'}</div>
            <p>${esc(q.explain)}</p>
            <button class="mini-btn primary" id="quizNext">${idx + 1 >= qs.length ? 'See results' : 'Next question →'}</button>`;
          (stage.querySelector('#quizNext') as HTMLElement).addEventListener('click', () => { idx++; show(); });
        });
      });
    }
    function finish() {
      stage.innerHTML = `
        <div class="quiz-result">
          <div class="quiz-result-score">${score} / ${qs.length}</div>
          <div class="quiz-result-msg">${score >= 8 ? 'Outstanding — a true historian.' : score >= 5 ? 'Solid work. Keep exploring the archives.' : 'A good start — revisit the dossiers and try again.'}</div>
          <button class="mini-btn primary" id="quizAgain">↻ New quiz</button>
        </div>`;
      (stage.querySelector('#quizAgain') as HTMLElement).addEventListener('click', renderQuiz);
    }
    show();
  }

  /* ── Flashcards ── */
  function renderFlashcards() {
    const cards: Array<{ front: string; back: string; id: string }> = [
      ...(dynasties.records as any[]).map((d) => ({ id: d.id, front: d.name, back: `${yearLabel(d.startYear)}–${yearLabel(d.endYear)} · ${d.context}` })),
      ...(monuments.records as any[]).map((m) => ({ id: m.id, front: m.name, back: `${m.location?.name || ''} · ${m.context}` })),
      ...(documents.records as any[]).map((d) => ({ id: d.id, front: d.name, back: `${yearLabel(d.startYear)} · ${d.context}` })),
    ];
    let i = Math.floor(Math.random() * cards.length);
    let flipped = false;
    const card = cards[i];
    body.innerHTML = `
      <div class="flash-wrap">
        <button class="flash-card ${flipped ? 'is-flipped' : ''}" id="flashCard" aria-label="Flashcard — click to flip">
          <span class="flash-front">${esc(card.front)}</span>
          <span class="flash-hint">click to reveal</span>
        </button>
        <div class="flash-controls">
          <button class="mini-btn" id="flashPrev">← Previous</button>
          <span class="studio-count">${i + 1} / ${cards.length}</span>
          <button class="mini-btn primary" id="flashNext">Next →</button>
        </div>
      </div>`;
    const fc = body.querySelector('#flashCard') as HTMLElement;
    let showing = false;
    fc.addEventListener('click', () => {
      showing = !showing;
      fc.classList.toggle('is-flipped', showing);
      fc.innerHTML = showing
        ? `<span class="flash-front">${esc(card.front)}</span><span class="flash-back">${esc(card.back)}</span>`
        : `<span class="flash-front">${esc(card.front)}</span><span class="flash-hint">click to reveal</span>`;
      if (!progress.flashcardsSeen.includes(card.id)) {
        progress.flashcardsSeen.push(card.id);
        saveProgress(progress);
      }
    });
    (body.querySelector('#flashPrev') as HTMLElement).addEventListener('click', () => {
      i = (i - 1 + cards.length) % cards.length; renderFlashcards();
    });
    (body.querySelector('#flashNext') as HTMLElement).addEventListener('click', () => {
      i = (i + 1) % cards.length; renderFlashcards();
    });
  }

  /* ── Chronology challenge ── */
  function renderChronology() {
    const pool = [...(dynasties.records as any[]), ...(battles.records as any[]), ...(monuments.records as any[])]
      .filter((r) => typeof r.startYear === 'number');
    const picked = shuffle(pool).slice(0, 5).sort((a, b) => a.startYear - b.startYear);
    body.innerHTML = `
      <p class="studio-note">Place these five events in chronological order by selecting them from earliest to latest.</p>
      <div class="chrono-shuf" id="chronoShuf">${shuffle(picked).map((r) => `<button class="chrono-item" data-id="${esc(r.id)}" data-year="${r.startYear}">${esc(r.name)}</button>`).join('')}</div>
      <div class="chrono-slot" id="chronoSlot" aria-live="polite">Your sequence: <span>—</span></div>
      <div class="chrono-fb" id="chronoFb"></div>`;
    const chosen: any[] = [];
    const slot = body.querySelector('#chronoSlot span') as HTMLElement;
    const fb = body.querySelector('#chronoFb') as HTMLElement;
    body.querySelectorAll('.chrono-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        if ((btn as HTMLButtonElement).disabled) return;
        (btn as HTMLButtonElement).disabled = true;
        (btn as HTMLElement).classList.add('is-chosen');
        chosen.push(picked.find((p) => p.id === (btn as HTMLElement).dataset.id));
        slot.textContent = chosen.map((c) => `${c.name} (${yearLabel(c.startYear)})`).join(' → ');
        if (chosen.length === picked.length) {
          const ok = chosen.every((c, i) => c.id === picked[i].id);
          fb.innerHTML = `<div class="${ok ? 'fb-ok' : 'fb-no'}">${ok ? '✓ Perfect chronological order!' : '✗ Not quite. Correct order:'}</div>
            <ol class="chrono-answer">${picked.map((p) => `<li>${esc(p.name)} — ${yearLabel(p.startYear)}</li>`).join('')}</ol>
            <button class="mini-btn primary" id="chronoAgain">↻ New challenge</button>`;
          (fb.querySelector('#chronoAgain') as HTMLElement).addEventListener('click', renderChronology);
        }
      });
    });
  }

  /* ── Map ID test ── */
  function renderMapId() {
    const pool = (monuments.records as any[]).filter((m) => m.location && typeof m.location.lat === 'number');
    const target = pool[Math.floor(Math.random() * pool.length)];
    const opts = shuffle([target, ...shuffle(pool.filter((m) => m.id !== target.id)).slice(0, 3)]);
    body.innerHTML = `
      <p class="studio-note">A monument or site is located at approximately ${target.location.lat.toFixed(2)}°N, ${target.location.lng.toFixed(2)}°E in ${esc(target.location.modern || target.region)}. Which is it?</p>
      <div class="quiz-opts">${opts.map((m) => `<button class="quiz-opt" data-id="${esc(m.id)}">${esc(m.name)}</button>`).join('')}</div>
      <div class="quiz-feedback" id="mapFb"></div>`;
    const fb = body.querySelector('#mapFb') as HTMLElement;
    body.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ok = (btn as HTMLElement).dataset.id === target.id;
        fb.innerHTML = `<div class="${ok ? 'fb-ok' : 'fb-no'}">${ok ? '✓ Correct' : '✗ That was ' + esc(target.name)}</div><p>${esc(target.name)} — ${esc(target.context)}</p><button class="mini-btn primary" id="mapAgain">↻ Next site</button>`;
        (fb.querySelector('#mapAgain') as HTMLElement).addEventListener('click', renderMapId);
      });
    });
  }

  /* ── Progress analytics ── */
  function renderProgress() {
    const pct = progress.attempts ? Math.round((progress.correct / progress.attempts) * 100) : 0;
    body.innerHTML = `
      <div class="progress-grid">
        <div class="progress-stat"><span class="num">${progress.attempts}</span>Questions attempted</div>
        <div class="progress-stat"><span class="num">${pct}%</span>Accuracy</div>
        <div class="progress-stat"><span class="num">${progress.bestStreak}</span>Best streak</div>
        <div class="progress-stat"><span class="num">${progress.flashcardsSeen.length}</span>Cards seen</div>
      </div>
      <h4 class="learn-sub">By topic</h4>
      <div class="topic-bars">${Object.entries(progress.byTopic).map(([t, v]) => {
        const p = v.attempts ? Math.round((v.correct / v.attempts) * 100) : 0;
        return `<div class="topic-bar"><span class="tb-label">${esc(t)}</span><span class="tb-track"><span class="tb-fill" style="width:${p}%"></span></span><span class="tb-pct">${p}% (${v.correct}/${v.attempts})</span></div>`;
      }).join('') || '<p class="studio-note">No quiz history yet — take a quiz to build your profile.</p>'}</div>
      <h4 class="learn-sub">Revision notes</h4>
      <p class="studio-note">Downloadable study material can be exported from the Revision notes tab.</p>`;
  }

  /* ── Revision notes + download ── */
  function renderRevision() {
    const sections: Array<{ title: string; lines: string[] }> = [
      { title: 'Dynasties', lines: (dynasties.records as any[]).map((d) => `${d.name} (${yearLabel(d.startYear)}–${yearLabel(d.endYear)}): ${d.context}`) },
      { title: 'Key conflicts', lines: (battles.records as any[]).map((b) => `${b.name} (${yearLabel(b.startYear)}): ${b.context}`) },
      { title: 'Monuments', lines: (monuments.records as any[]).map((m) => `${m.name} (${m.location?.name || m.region}): ${m.context}`) },
      { title: 'Documents', lines: (documents.records as any[]).map((d) => `${d.name} (${yearLabel(d.startYear)}): ${d.context}`) },
    ];
    body.innerHTML = `
      <div class="rev-head"><p class="studio-note">Condensed revision notes assembled from the curated local records. Download as plain text.</p>
      <button class="mini-btn primary" id="revDownload">⬇ Download study notes (.txt)</button></div>
      <div class="rev-sections">${sections.map((s) => `<details class="rev-sec"><summary>${esc(s.title)} (${s.lines.length})</summary><ul>${s.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></details>`).join('')}</div>`;
    (body.querySelector('#revDownload') as HTMLElement).addEventListener('click', () => {
      const text = sections.map((s) => `\n=== ${s.title} ===\n` + s.lines.map((l) => '• ' + l).join('\n')).join('\n');
      const blob = new Blob(['Bharat Itihaas — Revision Notes\n' + text], { type: 'text/plain' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'bharat-itihaas-revision-notes.txt';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  }

  render();
}
