// Ứng dụng Trắc nghiệm Kỹ Thuật Số (Lưu tiến trình tự động đầy đủ)
const STORAGE_KEY = 'kts_quiz_progress_v2';
const LEGACY_KEY = 'kts_quiz_progress_v1';

const CHAPTERS = [
  { id: 1, name: 'Chương 1: Hệ thống số đếm', desc: 'Chuyển đổi hệ cơ số, mã BCD, mã Quá 3, mã Gray, số bù 1/2, phép tính nhị phân.' },
  { id: 2, name: 'Chương 2: Đại số Boole & Cổng Logic', desc: 'Tiên đề Boole, De Morgan, cổng logic cơ bản, hàm đảo/đối ngẫu, bìa Karnaugh.' },
  { id: 3, name: 'Chương 3: Hệ tổ hợp', desc: 'HA/FA, MUX, DEMUX, Decoder 74138/74154, LED 7 đoạn, Encoder 74148, Parity, so sánh.' },
  { id: 4, name: 'Chương 4: Hệ tuần tự & Bộ nhớ', desc: 'Latch RS, Flip-Flop D/JK/T, bộ đếm nối tiếp & chia tần số, ROM/RAM.' }
];

let ALL_QUESTIONS = [];
let Q_BY_ID = {};
let state = {
  mode: 'practice', // 'practice' | 'exam' | 'review'
  chId: null,       // 0..4 or null
  title: '',
  questions: [],
  idx: 0,
  answers: {},      // q.id -> chosen index (0..3)
  timerSec: 0,
  timerId: null
};

let progress = loadProgress();

function defaultProgress() {
  return {
    correct: {},
    wrong: {},
    bookmarks: {},
    answers: {},      // q.id -> chosen option index (lưu vĩnh viễn cho chế độ luyện tập)
    lastIdx: {},      // chId -> câu đang dừng lại ở chương đó
    activeSession: null // phiên đang làm dở (kể cả thi thử)
  };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Object.assign(defaultProgress(), parsed);
    }
  } catch (e) {}
  return defaultProgress();
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (e) {}
}

function saveActiveSession() {
  if (!state.questions.length || state.mode === 'review') return;
  progress.activeSession = {
    mode: state.mode,
    chId: state.chId,
    title: state.title,
    qIds: state.questions.map(q => q.id),
    idx: state.idx,
    answers: state.answers,
    timerSec: state.timerSec
  };
  if (state.mode === 'practice' && state.chId !== null) {
    progress.lastIdx[state.chId] = state.idx;
  }
  saveProgress();
}

function init() {
  ALL_QUESTIONS = [
    ...(window.CH1_QUESTIONS || []),
    ...(window.CH2_QUESTIONS || []),
    ...(window.CH3_QUESTIONS || []),
    ...(window.CH4_QUESTIONS || [])
  ];
  Q_BY_ID = {};
  ALL_QUESTIONS.forEach(q => { Q_BY_ID[q.id] = q; });

  // Theme
  try {
    if (localStorage.getItem('kts_theme') === 'dark') {
      document.body.classList.add('dark');
      document.getElementById('btn-theme').textContent = '☀️ Sáng';
    }
  } catch (e) {}

  document.getElementById('btn-theme').onclick = () => {
    const isDark = document.body.classList.toggle('dark');
    try { localStorage.setItem('kts_theme', isDark ? 'dark' : 'light'); } catch (e) {}
    document.getElementById('btn-theme').textContent = isDark ? '☀️ Sáng' : '🌙 Tối';
  };
  document.getElementById('btn-home').onclick = goHome;

  document.addEventListener('keydown', onKeyDown);
  renderHome();
}

function renderHome() {
  const total = ALL_QUESTIONS.length;
  const correctCount = Object.keys(progress.correct).length;
  const wrongCount = Object.keys(progress.wrong).length;
  const bmCount = Object.keys(progress.bookmarks).length;

  document.getElementById('stat-total').textContent = total;
  document.getElementById('stat-correct').textContent = correctCount;
  document.getElementById('stat-wrong').textContent = wrongCount;
  document.getElementById('stat-bookmarks').textContent = bmCount;

  // Banner tiếp tục phiên làm dở
  const banner = document.getElementById('resume-banner');
  const sess = progress.activeSession;
  if (sess && Array.isArray(sess.qIds) && sess.qIds.length) {
    const ansCount = Object.keys(sess.answers || {}).length;
    document.getElementById('resume-title').textContent = sess.title;
    document.getElementById('resume-desc').textContent =
      `Đang ở câu ${(sess.idx || 0) + 1}/${sess.qIds.length} • Đã trả lời ${ansCount} câu` +
      (sess.mode === 'exam' ? ` • Còn ${Math.floor(sess.timerSec / 60)}p ${sess.timerSec % 60}s` : '');
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }

  const grid = document.getElementById('chapter-grid');
  grid.innerHTML = '';

  CHAPTERS.forEach(ch => {
    const qs = ALL_QUESTIONS.filter(q => q.ch === ch.id);
    const done = qs.filter(q => progress.correct[q.id]).length;
    const answered = qs.filter(q => progress.answers[q.id] !== undefined).length;
    const pct = qs.length ? Math.round((done / qs.length) * 100) : 0;
    const card = document.createElement('div');
    card.className = 'chapter-card';
    card.innerHTML = `
      <div>
        <div class="chapter-tag">Chương ${ch.id} • ${qs.length} câu</div>
        <h4>${ch.name.replace(/^Chương \d+:\s*/, '')}</h4>
        <p>${ch.desc}</p>
        <div class="chapter-prog">Đã làm ${answered}/${qs.length} • Đúng ${done} (${pct}%)</div>
        <div class="mini-bar"><div class="mini-fill" style="width:${pct}%"></div></div>
      </div>
      <div class="mode-actions">
        <button class="btn btn-primary btn-sm" onclick="startChapter(${ch.id}, false)">${answered > 0 ? 'Tiếp tục học' : 'Học theo thứ tự'}</button>
        <button class="btn btn-outline btn-sm" onclick="startChapter(${ch.id}, true)">Trộn câu</button>
      </div>
    `;
    grid.appendChild(card);
  });

  // Card "Tất cả"
  const allDone = Object.keys(progress.correct).length;
  const allAns = Object.keys(progress.answers).length;
  const allPct = total ? Math.round((allDone / total) * 100) : 0;
  const allCard = document.createElement('div');
  allCard.className = 'chapter-card';
  allCard.innerHTML = `
    <div>
      <div class="chapter-tag">Tổng hợp • ${total} câu</div>
      <h4>Tất cả 4 chương</h4>
      <p>Ôn tập toàn bộ ngân hàng câu hỏi Kỹ Thuật Số.</p>
      <div class="chapter-prog">Đã làm ${allAns}/${total} • Đúng ${allDone} (${allPct}%)</div>
      <div class="mini-bar"><div class="mini-fill" style="width:${allPct}%"></div></div>
    </div>
    <div class="mode-actions">
      <button class="btn btn-primary btn-sm" onclick="startChapter(0, false)">${allAns > 0 ? 'Tiếp tục học' : 'Học từ câu 1'}</button>
      <button class="btn btn-outline btn-sm" onclick="startChapter(0, true)">Trộn tất cả</button>
    </div>
  `;
  grid.appendChild(allCard);
}

function showView(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goHome() {
  if (state.mode === 'exam' && state.questions.length) {
    saveActiveSession();
  }
  stopTimer();
  renderHome();
  showView('view-home');
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startChapter(chId, isShuffle) {
  let qs = chId === 0 ? ALL_QUESTIONS.slice() : ALL_QUESTIONS.filter(q => q.ch === chId);
  if (!qs.length) return alert('Chưa có câu hỏi cho mục này.');
  if (isShuffle) qs = shuffle(qs);

  // Khôi phục lại các đáp án đã làm trước đó của các câu trong chương này
  const restoredAnswers = {};
  qs.forEach(q => {
    if (progress.answers[q.id] !== undefined) {
      restoredAnswers[q.id] = progress.answers[q.id];
    }
  });

  // Nếu học theo thứ tự, tự động nhảy đến vị trí dừng lần trước (hoặc câu chưa làm đầu tiên)
  let startIdx = 0;
  if (!isShuffle) {
    if (typeof progress.lastIdx[chId] === 'number' && progress.lastIdx[chId] < qs.length) {
      startIdx = progress.lastIdx[chId];
    } else {
      const firstUnanswered = qs.findIndex(q => restoredAnswers[q.id] === undefined);
      if (firstUnanswered >= 0) startIdx = firstUnanswered;
    }
  }

  const chObj = CHAPTERS.find(c => c.id === chId);
  const title = chId === 0 ? 'Tất cả 4 chương' : chObj.name;
  launchQuiz('practice', title, qs, 0, { chId: isShuffle ? null : chId, idx: startIdx, answers: restoredAnswers });
}

function startExam(count) {
  const qs = shuffle(ALL_QUESTIONS).slice(0, Math.min(count, ALL_QUESTIONS.length));
  const minutes = count === 20 ? 15 : count === 40 ? 30 : 45;
  launchQuiz('exam', `Thi thử ${qs.length} câu`, qs, minutes * 60, { chId: null, idx: 0, answers: {} });
}

function startSpecial(type) {
  const map = type === 'wrong' ? progress.wrong : progress.bookmarks;
  const ids = new Set(Object.keys(map).map(Number));
  const qs = ALL_QUESTIONS.filter(q => ids.has(q.id));
  if (!qs.length) {
    alert(type === 'wrong' ? 'Bạn chưa có câu nào làm sai!' : 'Bạn chưa đánh dấu câu nào!');
    return;
  }
  // Khi ôn câu làm sai thì cho chọn lại từ đầu (answers trống)
  const restoredAnswers = {};
  if (type === 'bookmark') {
    qs.forEach(q => {
      if (progress.answers[q.id] !== undefined) restoredAnswers[q.id] = progress.answers[q.id];
    });
  }
  launchQuiz('practice', type === 'wrong' ? 'Ôn câu làm sai' : 'Ôn câu đánh dấu', qs, 0, {
    chId: null, idx: 0, answers: restoredAnswers
  });
}

function resumeSession() {
  const sess = progress.activeSession;
  if (!sess || !Array.isArray(sess.qIds)) return;
  const qs = sess.qIds.map(id => Q_BY_ID[id]).filter(Boolean);
  if (!qs.length) return discardSession();
  launchQuiz(sess.mode, sess.title, qs, sess.timerSec || 0, {
    chId: sess.chId ?? null,
    idx: Math.min(sess.idx || 0, qs.length - 1),
    answers: sess.answers || {}
  });
}

function discardSession() {
  progress.activeSession = null;
  saveProgress();
  renderHome();
}

function resetProgress() {
  if (!confirm('Xóa toàn bộ lịch sử đáp án, đúng/sai và đánh dấu?')) return;
  progress = defaultProgress();
  saveProgress();
  renderHome();
}

function exportProgress() {
  const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'tien-do-ky-thuat-so.json';
  a.click();
  URL.revokeObjectURL(a.href);
}

function importProgress(ev) {
  const file = ev.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      progress = Object.assign(defaultProgress(), parsed);
      saveProgress();
      renderHome();
      alert('Đã khôi phục tiến độ thành công!');
    } catch (e) {
      alert('File tiến độ không hợp lệ.');
    }
  };
  reader.readAsText(file);
  ev.target.value = '';
}

function launchQuiz(mode, title, qs, timerSec, opts = {}) {
  stopTimer();
  state = {
    mode,
    chId: opts.chId ?? null,
    title,
    questions: qs,
    idx: opts.idx || 0,
    answers: Object.assign({}, opts.answers || {}),
    timerSec,
    timerId: null
  };

  document.getElementById('quiz-title').textContent = title;
  document.getElementById('quiz-mode-badge').textContent =
    mode === 'exam' ? 'Thi thử' : mode === 'review' ? 'Xem lại' : 'Luyện tập';
  document.getElementById('btn-submit-exam').classList.toggle('hidden', mode !== 'exam');
  document.getElementById('quiz-timer').classList.toggle('hidden', mode !== 'exam');
  document.getElementById('btn-hint').classList.toggle('hidden', mode === 'exam');

  if (mode === 'exam' && timerSec > 0) {
    updateTimerUI();
    state.timerId = setInterval(() => {
      state.timerSec--;
      updateTimerUI();
      if (state.timerSec % 5 === 0) saveActiveSession();
      if (state.timerSec <= 0) {
        stopTimer();
        alert('Hết giờ làm bài! Hệ thống sẽ tự động nộp bài.');
        submitExam();
      }
    }, 1000);
  }

  saveActiveSession();
  document.getElementById('nav-search').value = '';
  showView('view-quiz');
  renderQuestion();
  renderNavigator();
}

function stopTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function updateTimerUI() {
  const m = String(Math.floor(state.timerSec / 60)).padStart(2, '0');
  const s = String(state.timerSec % 60).padStart(2, '0');
  document.getElementById('quiz-timer').textContent = `${m}:${s}`;
}

function renderQuestion() {
  const q = state.questions[state.idx];
  if (!q) return;

  const chosen = state.answers[q.id];
  const showResult = (state.mode === 'practice' && chosen !== undefined) || state.mode === 'review';

  document.getElementById('q-number').textContent = `Câu ${q.id} (${state.idx + 1}/${state.questions.length})`;
  document.getElementById('q-text').innerHTML = q.q;

  // Nút làm lại câu này (chỉ hiện ở chế độ luyện tập khi đã trả lời)
  document.getElementById('btn-retry-q').classList.toggle(
    'hidden',
    !(state.mode === 'practice' && chosen !== undefined)
  );

  // Diagram
  const diagEl = document.getElementById('q-diagram');
  if (q.fig && window.renderDiagram) {
    const svg = window.renderDiagram(q.fig);
    if (svg) {
      diagEl.innerHTML = svg;
      diagEl.classList.remove('hidden');
    } else {
      diagEl.classList.add('hidden');
    }
  } else {
    diagEl.classList.add('hidden');
  }

  // Bookmark button
  const bmBtn = document.getElementById('btn-bookmark');
  bmBtn.textContent = progress.bookmarks[q.id] ? '★ Đã đánh dấu' : '☆ Đánh dấu';

  // Options
  const list = document.getElementById('options-list');
  list.innerHTML = '';
  const labels = ['A', 'B', 'C', 'D'];
  q.opts.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'opt-btn';
    if (showResult) {
      if (i === q.ans) btn.classList.add('correct');
      else if (i === chosen && i !== q.ans) btn.classList.add('wrong');
      btn.disabled = true;
    } else if (i === chosen) {
      btn.classList.add('selected');
    }
    btn.innerHTML = `<span class="opt-key">${labels[i]}</span><span>${opt}</span>`;
    btn.onclick = () => selectOption(i);
    list.appendChild(btn);
  });

  // Explanation
  const expBox = document.getElementById('explain-box');
  document.getElementById('explain-text').innerHTML = q.exp || 'Không có giải thích bổ sung.';
  if (showResult && q.exp) expBox.classList.remove('hidden');
  else expBox.classList.add('hidden');

  // Prev / Next buttons
  document.getElementById('btn-prev').disabled = state.idx === 0;
  document.getElementById('btn-next').textContent =
    state.idx === state.questions.length - 1 ? 'Hoàn thành' : 'Câu sau →';

  updateLiveScore();
}

function selectOption(optIdx) {
  const q = state.questions[state.idx];
  if (state.mode === 'review') return;
  if (state.mode === 'practice' && state.answers[q.id] !== undefined) return;

  state.answers[q.id] = optIdx;

  if (state.mode === 'practice') {
    progress.answers[q.id] = optIdx;
    if (optIdx === q.ans) {
      progress.correct[q.id] = true;
      delete progress.wrong[q.id];
    } else {
      progress.wrong[q.id] = true;
      delete progress.correct[q.id];
    }
  }

  saveActiveSession();
  renderQuestion();
  renderNavigator();
}

function retryCurrentQuestion() {
  const q = state.questions[state.idx];
  if (!q || state.mode !== 'practice') return;
  delete state.answers[q.id];
  delete progress.answers[q.id];
  saveActiveSession();
  renderQuestion();
  renderNavigator();
}

function toggleExplain() {
  const box = document.getElementById('explain-box');
  box.classList.toggle('hidden');
}

function toggleBookmark() {
  const q = state.questions[state.idx];
  if (progress.bookmarks[q.id]) delete progress.bookmarks[q.id];
  else progress.bookmarks[q.id] = true;
  saveProgress();
  renderQuestion();
}

function prevQuestion() {
  if (state.idx > 0) {
    state.idx--;
    saveActiveSession();
    renderQuestion();
    renderNavigator();
  }
}

function nextQuestion() {
  if (state.idx < state.questions.length - 1) {
    state.idx++;
    saveActiveSession();
    renderQuestion();
    renderNavigator();
  } else if (state.mode === 'exam') {
    submitExam();
  } else {
    progress.activeSession = null;
    saveProgress();
    goHome();
  }
}

function updateLiveScore() {
  let answered = 0, correct = 0;
  state.questions.forEach(q => {
    const a = state.answers[q.id];
    if (a !== undefined) {
      answered++;
      if (a === q.ans) correct++;
    }
  });
  document.getElementById('live-answered').textContent = answered;
  document.getElementById('live-correct').textContent = state.mode === 'exam' ? '?' : correct;
  const pct = state.questions.length ? Math.round((answered / state.questions.length) * 100) : 0;
  document.getElementById('quiz-progress').style.width = `${pct}%`;
}

function renderNavigator() {
  const grid = document.getElementById('nav-grid');
  const query = document.getElementById('nav-search').value.trim();
  document.getElementById('nav-count').textContent = state.questions.length;
  grid.innerHTML = '';

  state.questions.forEach((q, i) => {
    if (query && !String(q.id).includes(query)) return;
    const btn = document.createElement('button');
    btn.className = 'nav-item';
    btn.textContent = q.id;
    if (i === state.idx) btn.classList.add('current');
    const a = state.answers[q.id];
    if (a !== undefined) {
      if (state.mode === 'exam') btn.classList.add('answered');
      else btn.classList.add(a === q.ans ? 'correct' : 'wrong');
    }
    btn.onclick = () => {
      state.idx = i;
      saveActiveSession();
      renderQuestion();
      renderNavigator();
    };
    grid.appendChild(btn);
  });
}

function submitExam() {
  stopTimer();
  let correct = 0;
  state.questions.forEach(q => {
    const a = state.answers[q.id];
    if (a !== undefined) progress.answers[q.id] = a;
    if (a === q.ans) {
      correct++;
      progress.correct[q.id] = true;
      delete progress.wrong[q.id];
    } else {
      progress.wrong[q.id] = true;
      delete progress.correct[q.id];
    }
  });
  progress.activeSession = null;
  saveProgress();

  const score = ((correct / state.questions.length) * 10).toFixed(2);
  document.getElementById('res-score').textContent = score;
  document.getElementById('res-summary').textContent =
    `Bạn trả lời đúng ${correct} / ${state.questions.length} câu (${Math.round((correct / state.questions.length) * 100)}%).`;
  showView('view-result');
}

function reviewExamAnswers() {
  state.mode = 'review';
  state.idx = 0;
  document.getElementById('quiz-mode-badge').textContent = 'Xem lại bài thi';
  document.getElementById('btn-submit-exam').classList.add('hidden');
  document.getElementById('quiz-timer').classList.add('hidden');
  document.getElementById('btn-hint').classList.remove('hidden');
  showView('view-quiz');
  renderQuestion();
  renderNavigator();
}

function onKeyDown(e) {
  if (!document.getElementById('view-quiz').classList.contains('active')) return;
  if (document.activeElement.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  if (k === 'a' || k === '1') selectOption(0);
  else if (k === 'b' || k === '2') selectOption(1);
  else if (k === 'c' || k === '3') selectOption(2);
  else if (k === 'd' || k === '4') selectOption(3);
  else if (e.key === 'ArrowRight' || e.key === 'Enter') nextQuestion();
  else if (e.key === 'ArrowLeft') prevQuestion();
}

window.addEventListener('DOMContentLoaded', init);
