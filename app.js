import { CATEGORIES, MINIMAL_PAIRS, TONE_GUIDE, VOCAB } from "./data/vocab.js";

const STORAGE_KEY = "belajarbahasachinese:mastered:v1";

const state = {
  tab: "flashcards",
  fcCategory: "all",
  quizCategory: "all",
  showPinyinFront: true,
  hideMastered: false,
  deck: [...VOCAB],
  index: 0,
  flipped: false,
  mastered: loadMastered(),
  quizScore: 0,
  quizStreak: 0,
  quizCurrent: null,
  quizAnswered: false,
};

function loadMastered() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveMastered() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.mastered]));
  } catch {
    /* ignore storage errors */
  }
}

function categoryLabel(id) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

function speakChinese(text) {
  const statusEl = document.getElementById("audio-status");
  if (!("speechSynthesis" in window)) {
    if (statusEl) statusEl.textContent = "Browser ini belum mendukung audio speechSynthesis.";
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "zh-CN";
  const slow = document.getElementById("slow-audio")?.checked ?? false;
  utter.rate = slow ? 0.65 : 0.92;
  const voices = window.speechSynthesis.getVoices();
  const zhVoice =
    voices.find((v) => v.lang.toLowerCase().startsWith("zh-cn")) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("zh"));
  if (zhVoice) utter.voice = zhVoice;
  window.speechSynthesis.speak(utter);
  if (statusEl) statusEl.textContent = "";
}

function rebuildDeck(preserveCurrentId = true) {
  const currentId = preserveCurrentId ? state.deck[state.index]?.id : null;
  let items = VOCAB.filter((item) => state.fcCategory === "all" || item.category === state.fcCategory);
  if (state.hideMastered) {
    items = items.filter((item) => !state.mastered.has(item.id));
  }
  state.deck = items;
  if (currentId) {
    const nextIdx = state.deck.findIndex((i) => i.id === currentId);
    state.index = nextIdx >= 0 ? nextIdx : 0;
  } else {
    state.index = 0;
  }
  state.flipped = false;
  renderFlashcard();
}

function updateMasteredPill() {
  const pill = document.getElementById("mastered-pill");
  if (pill) {
    pill.textContent = `${state.mastered.size} / ${VOCAB.length} hafal`;
  }
}

function renderCategories(containerId, activeId, onPick) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = "";
  for (const cat of CATEGORIES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `chip${cat.id === activeId ? " active" : ""}`;
    btn.textContent = cat.label;
    btn.addEventListener("click", () => onPick(cat.id));
    el.appendChild(btn);
  }
}

function renderFlashcard() {
  updateMasteredPill();
  const cardEl = document.getElementById("flashcard");
  const catEl = document.getElementById("card-category");
  const counterEl = document.getElementById("card-counter");
  const hanziEl = document.getElementById("card-hanzi");
  const pinyinEl = document.getElementById("card-pinyin");
  const backEl = document.getElementById("card-back");
  const hintEl = document.getElementById("card-hint");
  const masterBtn = document.getElementById("btn-mastered");

  if (state.deck.length === 0) {
    catEl.textContent = categoryLabel(state.fcCategory);
    counterEl.textContent = "0 / 0";
    hanziEl.textContent = "Semua sudah hafal!";
    pinyinEl.textContent = "太棒了 (tài bàng le)";
    backEl.hidden = true;
    hintEl.textContent = "Matikan filter 'Sembunyikan yang hafal' atau pilih kategori lain.";
    cardEl.classList.remove("is-mastered");
    masterBtn.classList.remove("active");
    return;
  }

  const item = state.deck[state.index];
  const isMastered = state.mastered.has(item.id);

  catEl.textContent = categoryLabel(item.category);
  counterEl.textContent = `${state.index + 1} / ${state.deck.length}`;
  hanziEl.textContent = item.hanzi;
  pinyinEl.textContent = state.showPinyinFront || state.flipped ? item.pinyin : "••••••";

  document.getElementById("card-id").textContent = item.idMeaning;
  document.getElementById("card-en").textContent = item.enMeaning;
  document.getElementById("card-ex-hanzi").textContent = item.exampleHanzi;
  document.getElementById("card-ex-pinyin").textContent = item.examplePinyin;
  document.getElementById("card-ex-id").textContent = item.exampleId;

  const noteEl = document.getElementById("card-note");
  if (item.note) {
    noteEl.textContent = `Catatan: ${item.note}`;
    noteEl.hidden = false;
  } else {
    noteEl.hidden = true;
  }

  backEl.hidden = !state.flipped;
  hintEl.textContent = state.flipped
    ? "Spasi: tutup · S: dengar · K: tandai hafal · ←/→: pindah"
    : "Klik kartu atau tekan Spasi untuk melihat arti";

  cardEl.classList.toggle("is-mastered", isMastered);
  masterBtn.classList.toggle("active", isMastered);
  masterBtn.textContent = isMastered ? "Sudah Hafal ✓ (K)" : "Tandai Hafal (K)";
}

function renderTones() {
  const grid = document.getElementById("tone-grid");
  grid.innerHTML = "";
  for (const t of TONE_GUIDE) {
    const card = document.createElement("article");
    card.className = "tone-card";
    card.innerHTML = `
      <h3>${t.name} <span class="tone-contour">(${t.mark} · ${t.contour})</span></h3>
      <svg class="tone-svg" viewBox="0 0 120 80" aria-hidden="true">
        <line x1="8" y1="18" x2="112" y2="18" stroke="#e5dfd5" stroke-dasharray="3 3" />
        <line x1="8" y1="42" x2="112" y2="42" stroke="#e5dfd5" stroke-dasharray="3 3" />
        <line x1="8" y1="64" x2="112" y2="64" stroke="#e5dfd5" stroke-dasharray="3 3" />
        <path d="${t.path}" fill="none" stroke="#b91c1c" stroke-width="4" stroke-linecap="round" />
      </svg>
      <p>${t.desc}</p>
    `;
    grid.appendChild(card);
  }

  const pairs = document.getElementById("pairs-list");
  pairs.innerHTML = "";
  for (const group of MINIMAL_PAIRS) {
    const row = document.createElement("div");
    row.className = "pair-row";
    for (const item of group.items) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pair-btn";
      btn.innerHTML = `
        <div class="pair-hanzi">${item.hanzi}</div>
        <div class="pair-pinyin">${item.pinyin} (N${item.tone})</div>
        <div class="pair-meaning">${item.meaning}</div>
      `;
      btn.addEventListener("click", () => speakChinese(item.hanzi));
      row.appendChild(btn);
    }
    pairs.appendChild(row);
  }
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function nextQuizQuestion() {
  const pool = VOCAB.filter(
    (item) => state.quizCategory === "all" || item.category === state.quizCategory,
  );
  const question = pool[Math.floor(Math.random() * pool.length)];
  const distractors = shuffle(VOCAB.filter((v) => v.id !== question.id)).slice(0, 3);
  const options = shuffle([question, ...distractors]);

  state.quizCurrent = question;
  state.quizAnswered = false;

  document.getElementById("quiz-hanzi").textContent = question.hanzi;
  document.getElementById("quiz-pinyin").textContent = question.pinyin;
  document.getElementById("quiz-feedback").textContent = "";
  document.getElementById("quiz-next").hidden = true;

  const optsEl = document.getElementById("quiz-options");
  optsEl.innerHTML = "";
  for (const opt of options) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-opt";
    btn.textContent = opt.idMeaning;
    btn.dataset.id = opt.id;
    btn.addEventListener("click", () => handleQuizAnswer(btn, opt.id === question.id));
    optsEl.appendChild(btn);
  }
}

function handleQuizAnswer(clickedBtn, isCorrect) {
  if (state.quizAnswered) return;
  state.quizAnswered = true;

  const buttons = [...document.querySelectorAll(".quiz-opt")];
  for (const btn of buttons) {
    btn.disabled = true;
    if (btn.dataset.id === state.quizCurrent.id) {
      btn.classList.add("correct");
    }
  }

  const fb = document.getElementById("quiz-feedback");
  if (isCorrect) {
    state.quizScore += 1;
    state.quizStreak += 1;
    fb.textContent = `Benar! ${state.quizCurrent.hanzi} (${state.quizCurrent.pinyin}) = ${state.quizCurrent.idMeaning}.`;
  } else {
    clickedBtn.classList.add("wrong");
    state.quizStreak = 0;
    fb.textContent = `Belum tepat. Yang benar: ${state.quizCurrent.idMeaning} (${state.quizCurrent.enMeaning}).`;
  }

  document.getElementById("quiz-score").textContent = String(state.quizScore);
  document.getElementById("quiz-streak").textContent = String(state.quizStreak);
  document.getElementById("quiz-next").hidden = false;
}

function switchTab(tabId) {
  state.tab = tabId;
  for (const btn of document.querySelectorAll(".tab")) {
    const active = btn.dataset.tab === tabId;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  }
  for (const panel of document.querySelectorAll(".panel")) {
    const active = panel.id === `panel-${tabId}`;
    panel.hidden = !active;
    panel.classList.toggle("active", active);
  }
  if (tabId === "quiz" && !state.quizCurrent) {
    nextQuizQuestion();
  }
}

function bindEvents() {
  for (const btn of document.querySelectorAll(".tab")) {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  }

  document.getElementById("flashcard").addEventListener("click", (ev) => {
    if (ev.target.closest("button")) return;
    if (state.deck.length === 0) return;
    state.flipped = !state.flipped;
    renderFlashcard();
  });

  document.getElementById("btn-flip").addEventListener("click", () => {
    if (state.deck.length === 0) return;
    state.flipped = !state.flipped;
    renderFlashcard();
  });

  document.getElementById("btn-prev").addEventListener("click", () => {
    if (state.deck.length === 0) return;
    state.index = (state.index - 1 + state.deck.length) % state.deck.length;
    state.flipped = false;
    renderFlashcard();
  });

  document.getElementById("btn-next").addEventListener("click", () => {
    if (state.deck.length === 0) return;
    state.index = (state.index + 1) % state.deck.length;
    state.flipped = false;
    renderFlashcard();
  });

  document.getElementById("btn-speak").addEventListener("click", () => {
    const item = state.deck[state.index];
    if (item) speakChinese(item.hanzi);
  });

  document.getElementById("btn-speak-example").addEventListener("click", (ev) => {
    ev.stopPropagation();
    const item = state.deck[state.index];
    if (item) speakChinese(item.exampleHanzi);
  });

  document.getElementById("btn-mastered").addEventListener("click", () => {
    const item = state.deck[state.index];
    if (!item) return;
    if (state.mastered.has(item.id)) {
      state.mastered.delete(item.id);
    } else {
      state.mastered.add(item.id);
    }
    saveMastered();
    if (state.hideMastered) {
      rebuildDeck(false);
    } else {
      renderFlashcard();
    }
  });

  document.getElementById("btn-shuffle").addEventListener("click", () => {
    state.deck = shuffle(state.deck);
    state.index = 0;
    state.flipped = false;
    renderFlashcard();
  });

  document.getElementById("show-pinyin-front").addEventListener("change", (ev) => {
    state.showPinyinFront = ev.target.checked;
    renderFlashcard();
  });

  document.getElementById("hide-mastered").addEventListener("change", (ev) => {
    state.hideMastered = ev.target.checked;
    rebuildDeck(true);
  });

  document.getElementById("quiz-speak").addEventListener("click", () => {
    if (state.quizCurrent) speakChinese(state.quizCurrent.hanzi);
  });

  document.getElementById("quiz-next").addEventListener("click", nextQuizQuestion);

  document.getElementById("btn-reset-progress").addEventListener("click", () => {
    state.mastered.clear();
    saveMastered();
    rebuildDeck(true);
  });

  window.addEventListener("keydown", (ev) => {
    if (state.tab !== "flashcards") return;
    if (ev.target.matches("input, textarea, select")) return;
    if (ev.code === "Space") {
      ev.preventDefault();
      document.getElementById("btn-flip").click();
    } else if (ev.key === "ArrowRight") {
      document.getElementById("btn-next").click();
    } else if (ev.key === "ArrowLeft") {
      document.getElementById("btn-prev").click();
    } else if (ev.key.toLowerCase() === "s") {
      document.getElementById("btn-speak").click();
    } else if (ev.key.toLowerCase() === "k") {
      document.getElementById("btn-mastered").click();
    }
  });
}

function init() {
  const pickFc = (cat) => {
    state.fcCategory = cat;
    renderCategories("fc-categories", state.fcCategory, pickFc);
    rebuildDeck(false);
  };
  const pickQuiz = (cat) => {
    state.quizCategory = cat;
    renderCategories("quiz-categories", state.quizCategory, pickQuiz);
    nextQuizQuestion();
  };

  renderCategories("fc-categories", state.fcCategory, pickFc);
  renderCategories("quiz-categories", state.quizCategory, pickQuiz);
  renderTones();
  rebuildDeck(false);
  bindEvents();
}

init();
