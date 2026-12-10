import {
  CHAPTERS,
  CHAPTER_MAP,
  ALL_CHUNKS,
  CHUNK_MAP,
  PACE_CONFIG,
  RECALL_INTERVALS,
  STARTER_CARDS,
  DEFAULT_START_DATE,
  END_SCHEDULE_DATE
} from './data.js';

export const STORAGE_KEY = 'neet27_state_v3';
const LEGACY_STORAGE_KEY = 'neet2027_smart_pace_roadmap_v1';

/* ==========================================================================
   LOCAL IST DATE HELPERS (Never use toISOString().slice(0,10))
   ========================================================================== */
export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key) {
  const [y, m, d] = String(key).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(key, n) {
  const dt = parseDateKey(key);
  dt.setDate(dt.getDate() + n);
  return getLocalDateKey(dt);
}

export function diffDays(aKey, bKey) {
  return Math.round((parseDateKey(bKey) - parseDateKey(aKey)) / 86400000);
}

export function formatPrettyDate(key) {
  return parseDateKey(key).toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
}

export function formatShortDate(key) {
  return parseDateKey(key).toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric'
  });
}

export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/* ==========================================================================
   DEFAULT STATE & VALIDATION
   ========================================================================== */
export function createDefaultState() {
  return {
    version: 3,
    completedChunks: {}, // { [chunkId]: { completedAt: "YYYY-MM-DD", slot: "morning"|"evening"|"night"|"syllabus", paceAtCompletion: string } }
    customTasks: [],     // [{ id, date, title, done, createdAt }]
    dailyLog: {},        // { ["YYYY-MM-DD"]: { minutesStudied: number, isRestDay: boolean, isExamDay: boolean, note: string } }
    recallCards: [],     // [{ id, subject, chapterId, front, back, stage: 0|1|2|3|4, nextDue: "YYYY-MM-DD" }]
    mockTests: [],       // [{ id, date, title, bioC, bioW, chemC, chemW, physC, physW }]
    rebalanceFromDate: null,
    settings: {
      pace: 'fresh',                  // "fresh" | "moderate" | "revision"
      focusStyle: 'single-chapter',   // "single-chapter" | "mix-subjects"
      scheduleView: 'my-pace',        // "my-pace" | "suggested-dates"
      examMode: false,
      startDate: DEFAULT_START_DATE,
      activeChapterIds: {
        Biology: 'bio-03',
        Chemistry: 'chem-01',
        Physics: 'phys-01'
      },
      focusChapterId: 'chem-01',
      theme: 'light'                  // "light" | "dark"
    }
  };
}

function validateState(raw) {
  const def = createDefaultState();
  if (!raw || typeof raw !== 'object') return def;

  const s = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
  const active = s.activeChapterIds && typeof s.activeChapterIds === 'object' ? s.activeChapterIds : {};

  const validPaces = ['fresh', 'moderate', 'revision'];
  const validFocus = ['single-chapter', 'mix-subjects'];
  const validSched = ['my-pace', 'suggested-dates'];
  const validThemes = ['light', 'dark'];

  const completedChunks = {};
    if (raw.completedChunks && typeof raw.completedChunks === 'object') {
    for (const [cid, meta] of Object.entries(raw.completedChunks)) {
      if (CHUNK_MAP[cid] && meta && typeof meta === 'object') {
        const completedAt = typeof meta.completedAt === 'string' ? meta.completedAt : getLocalDateKey();
        const stage = Number.isFinite(Number(meta.recallStage))
          ? Math.min(4, Math.max(0, Number(meta.recallStage)))
          : 0;
        const nextRecallDue = typeof meta.nextRecallDue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(meta.nextRecallDue)
          ? meta.nextRecallDue
          : addDays(completedAt, 1);
        completedChunks[cid] = {
          completedAt,
          slot: ['morning', 'evening', 'night', 'syllabus'].includes(meta.slot) ? meta.slot : 'syllabus',
          paceAtCompletion: typeof meta.paceAtCompletion === 'string' ? meta.paceAtCompletion : 'fresh',
          recallStage: stage,
          nextRecallDue
        };
      }
    }
  }

  const customTasks = Array.isArray(raw.customTasks)
    ? raw.customTasks
        .filter(t => t && typeof t.title === 'string' && t.title.trim())
        .map(t => ({
          id: String(t.id || generateId('task')),
          date: typeof t.date === 'string' ? t.date : getLocalDateKey(),
          title: t.title.trim(),
          done: Boolean(t.done),
          createdAt: typeof t.createdAt === 'string' ? t.createdAt : getLocalDateKey()
        }))
    : [];

  const dailyLog = {};
  if (raw.dailyLog && typeof raw.dailyLog === 'object') {
    for (const [dateKey, entry] of Object.entries(raw.dailyLog)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateKey) && entry && typeof entry === 'object') {
        dailyLog[dateKey] = {
          minutesStudied: Math.max(0, Number(entry.minutesStudied) || 0),
          isRestDay: Boolean(entry.isRestDay),
          isExamDay: Boolean(entry.isExamDay),
          note: typeof entry.note === 'string' ? entry.note : ''
        };
      }
    }
  }

  const recallCards = Array.isArray(raw.recallCards)
    ? raw.recallCards
        .filter(c => c && typeof c.front === 'string' && typeof c.back === 'string')
        .map(c => ({
          id: String(c.id || generateId('rc')),
          subject: ['Biology', 'Chemistry', 'Physics'].includes(c.subject) ? c.subject : 'Biology',
          chapterId: CHAPTER_MAP[c.chapterId] ? c.chapterId : null,
          front: c.front,
          back: c.back,
          stage: Math.min(4, Math.max(0, Number(c.stage) || 0)),
          nextDue: typeof c.nextDue === 'string' ? c.nextDue : getLocalDateKey()
        }))
    : [];

  const mockTests = Array.isArray(raw.mockTests)
    ? raw.mockTests
        .filter(m => m && typeof m.title === 'string')
        .map(m => ({
          id: String(m.id || generateId('mock')),
          date: typeof m.date === 'string' ? m.date : getLocalDateKey(),
          title: m.title.trim() || 'Mock Test',
          bioC: Math.max(0, Math.min(90, Number(m.bioC) || 0)),
          bioW: Math.max(0, Math.min(90, Number(m.bioW) || 0)),
          chemC: Math.max(0, Math.min(45, Number(m.chemC) || 0)),
          chemW: Math.max(0, Math.min(45, Number(m.chemW) || 0)),
          physC: Math.max(0, Math.min(45, Number(m.physC) || 0)),
          physW: Math.max(0, Math.min(45, Number(m.physW) || 0))
        }))
    : [];

  return {
    version: 3,
    completedChunks,
    customTasks,
    dailyLog,
    recallCards,
    mockTests,
    rebalanceFromDate: typeof raw.rebalanceFromDate === 'string' ? raw.rebalanceFromDate : null,
    settings: {
      pace: validPaces.includes(s.pace) ? s.pace : def.settings.pace,
      focusStyle: validFocus.includes(s.focusStyle) ? s.focusStyle : def.settings.focusStyle,
      scheduleView: validSched.includes(s.scheduleView) ? s.scheduleView : def.settings.scheduleView,
      examMode: Boolean(s.examMode),
      startDate: /^\d{4}-\d{2}-\d{2}$/.test(s.startDate) ? s.startDate : def.settings.startDate,
      activeChapterIds: {
        Biology: CHAPTER_MAP[active.Biology]?.subj === 'Biology' ? active.Biology : def.settings.activeChapterIds.Biology,
        Chemistry: CHAPTER_MAP[active.Chemistry]?.subj === 'Chemistry' ? active.Chemistry : def.settings.activeChapterIds.Chemistry,
        Physics: CHAPTER_MAP[active.Physics]?.subj === 'Physics' ? active.Physics : def.settings.activeChapterIds.Physics
      },
      focusChapterId: CHAPTER_MAP[s.focusChapterId] ? s.focusChapterId : def.settings.focusChapterId,
      theme: validThemes.includes(s.theme) ? s.theme : def.settings.theme
    }
  };
}

function tryMigrateLegacy() {
  try {
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!legacyRaw) return null;
    const legacy = JSON.parse(legacyRaw);
    const next = createDefaultState();

    // Map legacy pace/flow
    if (legacy.pace === 'steady') next.settings.pace = 'moderate';
    if (legacy.pace === 'quick') next.settings.pace = 'revision';
    if (legacy.flow === 'mix') next.settings.focusStyle = 'mix-subjects';
    if (typeof legacy.examMode === 'boolean') next.settings.examMode = legacy.examMode;
    if (typeof legacy.startDate === 'string') next.settings.startDate = legacy.startDate;

    // Map legacy chunk ids (e.g. b01_1 -> bio-01-c1)
    const legacyChapMap = Object.fromEntries(CHAPTERS.map(c => [c.legacyId, c.id]));
    if (legacy.completedChunks && typeof legacy.completedChunks === 'object') {
      for (const [oldCid, meta] of Object.entries(legacy.completedChunks)) {
        const [oldChapId, idx] = oldCid.split('_');
        const newChapId = legacyChapMap[oldChapId];
        if (newChapId && idx) {
          const newCid = `${newChapId}-c${idx}`;
          if (CHUNK_MAP[newCid]) {
            next.completedChunks[newCid] = {
              completedAt: meta?.date || getLocalDateKey(),
              slot: 'syllabus',
              paceAtCompletion: next.settings.pace
            };
          }
        }
      }
    }

    if (Array.isArray(legacy.customTasks)) {
      next.customTasks = legacy.customTasks.map(t => ({
        id: t.id || generateId('task'),
        date: t.date || getLocalDateKey(),
        title: t.text || t.title || 'Task',
        done: Boolean(t.done),
        createdAt: t.date || getLocalDateKey()
      }));
    }

    if (Array.isArray(legacy.cards)) {
      next.recallCards = legacy.cards.map(c => ({
        id: c.id || generateId('rc'),
        subject: c.subj || 'Biology',
        chapterId: null,
        front: c.front || '',
        back: c.back || '',
        stage: Number(c.stage) || 0,
        nextDue: c.dueDate || getLocalDateKey()
      }));
    }

    if (Array.isArray(legacy.mocks)) {
      next.mockTests = legacy.mocks.map(m => ({
        id: m.id || generateId('mock'),
        date: m.date || getLocalDateKey(),
        title: m.name || 'Mock Test',
        bioC: Number(m.bC) || 0,
        bioW: Number(m.bW) || 0,
        chemC: Number(m.cC) || 0,
        chemW: Number(m.cW) || 0,
        physC: Number(m.pC) || 0,
        physW: Number(m.pW) || 0
      }));
    }

    return validateState(next);
  } catch {
    return null;
  }
}

/* ==========================================================================
   SINGLE SOURCE OF TRUTH STORE
   ========================================================================== */
class Store {
  constructor() {
    this.state = this._load();
    this.listeners = new Set();
    this._undoAction = null;
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return validateState(JSON.parse(raw));
      const migrated = tryMigrateLegacy();
      if (migrated) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
    } catch {
      // Fallback to default state
    }
    return createDefaultState();
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore storage quota errors
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _emit(undoPayload = null) {
    this._save();
    for (const fn of this.listeners) {
      fn(this.state, undoPayload);
    }
  }

  getState() {
    return this.state;
  }

  setUndoAction(label, restoreFn) {
    this._undoAction = { label, restoreFn };
  }

  undoLast() {
    if (!this._undoAction) return false;
    const { restoreFn } = this._undoAction;
    this._undoAction = null;
    restoreFn();
    this._emit(null);
    return true;
  }

  /* ---------------- CHUNK COMPLETION (UNIVERSAL) ---------------- */
  isChunkDone(chunkId) {
    return Boolean(this.state.completedChunks[chunkId]);
  }

  toggleChunk(chunkId, slot = 'syllabus', dateKey = getLocalDateKey()) {
    if (!CHUNK_MAP[chunkId]) return;
    const prev = this.state.completedChunks[chunkId]
      ? { ...this.state.completedChunks[chunkId] }
      : null;

    if (prev) {
      delete this.state.completedChunks[chunkId];
      this.setUndoAction('Marked incomplete', () => {
        this.state.completedChunks[chunkId] = prev;
      });
      this._emit({ message: 'Marked incomplete' });
    } else {
      this.state.completedChunks[chunkId] = {
        completedAt: dateKey,
        slot,
        paceAtCompletion: this.state.settings.pace,
        recallStage: 0,
        nextRecallDue: addDays(dateKey, 1)
      };
      this.setUndoAction('Marked done', () => {
        delete this.state.completedChunks[chunkId];
      });
      this._emit({ message: 'Marked done' });
    }
  }

  reviewChunkRecall(chunkId, remembered, todayKey = getLocalDateKey()) {
    const entry = this.state.completedChunks[chunkId];
    if (!entry) return;
    const prevStage = entry.recallStage ?? 0;
    const prevDue = entry.nextRecallDue;

    if (remembered) {
      const nextStage = Math.min(4, prevStage + 1);
      const interval = RECALL_INTERVALS[Math.min(nextStage - 1, RECALL_INTERVALS.length - 1)] || 21;
      entry.recallStage = nextStage;
      entry.nextRecallDue = addDays(todayKey, interval);
      this.setUndoAction('Chunk refreshed', () => {
        entry.recallStage = prevStage;
        entry.nextRecallDue = prevDue;
      });
      this._emit({ message: nextStage >= 4 ? 'Chunk Locked In!' : `Next refresh in ${interval}d` });
    } else {
      entry.recallStage = 0;
      entry.nextRecallDue = addDays(todayKey, 1);
      this.setUndoAction('Reset chunk recall', () => {
        entry.recallStage = prevStage;
        entry.nextRecallDue = prevDue;
      });
      this._emit({ message: 'Reset to tomorrow' });
    }
  }

  /* ---------------- SETTINGS & MODES ---------------- */
  updateSettings(patch) {
    this.state.settings = {
      ...this.state.settings,
      ...patch,
      activeChapterIds: {
        ...this.state.settings.activeChapterIds,
        ...(patch.activeChapterIds || {})
      }
    };
    this._emit(null);
  }

  setActiveChapter(subject, chapId) {
    if (!CHAPTER_MAP[chapId]) return;
    this.state.settings.activeChapterIds[subject] = chapId;
    this.state.settings.focusChapterId = chapId;
    this._emit({ message: `Active ${subject} chapter updated` });
  }

  /* ---------------- DAILY LOG (REST DAYS, EXAM DAYS, TIMER MINUTES) ---------------- */
  getDailyLog(dateKey) {
    return this.state.dailyLog[dateKey] || {
      minutesStudied: 0,
      isRestDay: false,
      isExamDay: false,
      note: ''
    };
  }

  toggleRestDay(dateKey) {
    const cur = this.getDailyLog(dateKey);
    const prev = Boolean(cur.isRestDay);
    this.state.dailyLog[dateKey] = { ...cur, isRestDay: !prev };
    this.setUndoAction(!prev ? 'Marked as Rest Day' : 'Rest Day removed', () => {
      this.state.dailyLog[dateKey].isRestDay = prev;
    });
    this._emit({ message: !prev ? 'Marked as Rest Day' : 'Rest Day removed' });
  }

  logStudyMinutes(dateKey, mins) {
    const cur = this.getDailyLog(dateKey);
    this.state.dailyLog[dateKey] = {
      ...cur,
      minutesStudied: cur.minutesStudied + Math.max(1, Math.round(mins))
    };
    this._emit(null);
  }

  toggleExamSurvivalDone(dateKey) {
    const cur = this.getDailyLog(dateKey);
    const prev = Boolean(cur.isExamDay);
    this.state.dailyLog[dateKey] = { ...cur, isExamDay: !prev };
    this.setUndoAction(!prev ? 'Survival revision done' : 'Survival revision unchecked', () => {
      this.state.dailyLog[dateKey].isExamDay = prev;
    });
    this._emit({ message: !prev ? 'Survival revision done' : 'Survival revision unchecked' });
  }

  shiftRoadmapFromToday(todayKey = getLocalDateKey()) {
    this.state.rebalanceFromDate = todayKey;
    this._emit({ message: 'Remaining chunks shifted from today' });
  }

  /* ---------------- CUSTOM TASKS ---------------- */
  addCustomTask(title, dateKey = getLocalDateKey()) {
    const clean = title.trim();
    if (!clean) return;
    const task = {
      id: generateId('task'),
      date: dateKey,
      title: clean,
      done: false,
      createdAt: dateKey
    };
    this.state.customTasks.push(task);
    this.setUndoAction('Task added', () => {
      this.state.customTasks = this.state.customTasks.filter(t => t.id !== task.id);
    });
    this._emit({ message: 'Task added' });
  }

  toggleCustomTask(id) {
    const task = this.state.customTasks.find(t => t.id === id);
    if (!task) return;
    const prev = task.done;
    task.done = !prev;
    this.setUndoAction(task.done ? 'Task done' : 'Task reopened', () => {
      task.done = prev;
    });
    this._emit({ message: task.done ? 'Task done' : 'Task reopened' });
  }

  deleteCustomTask(id) {
    const idx = this.state.customTasks.findIndex(t => t.id === id);
    if (idx === -1) return;
    const removed = this.state.customTasks[idx];
    this.state.customTasks.splice(idx, 1);
    this.setUndoAction('Task deleted', () => {
      this.state.customTasks.splice(idx, 0, removed);
    });
    this._emit({ message: 'Task deleted' });
  }

  /* ---------------- RECALL CARDS (1-3-7-21) ---------------- */
  addRecallCard({ subject, chapterId = null, front, back }, todayKey = getLocalDateKey()) {
    const card = {
      id: generateId('rc'),
      subject: subject || 'Biology',
      chapterId: CHAPTER_MAP[chapterId] ? chapterId : null,
      front: front.trim(),
      back: back.trim(),
      stage: 0,
      nextDue: todayKey
    };
    this.state.recallCards.unshift(card);
    this._emit({ message: 'Saved to Recall' });
  }

  loadStarterRecallCards(todayKey = getLocalDateKey()) {
    const existingIds = new Set(this.state.recallCards.map(c => c.id));
    let added = 0;
    for (const sc of STARTER_CARDS) {
      if (!existingIds.has(sc.id)) {
        this.state.recallCards.push({
          ...sc,
          stage: 0,
          nextDue: todayKey
        });
        added++;
      }
    }
    this._emit({ message: added ? `Loaded ${added} starter NMC cards` : 'Starter cards already loaded' });
  }

  reviewRecallCard(cardId, remembered, todayKey = getLocalDateKey()) {
    const card = this.state.recallCards.find(c => c.id === cardId);
    if (!card) return;
    const prevStage = card.stage;
    const prevDue = card.nextDue;

    if (remembered) {
      const nextStage = Math.min(4, card.stage + 1);
      const intervalDays = RECALL_INTERVALS[Math.min(nextStage - 1, RECALL_INTERVALS.length - 1)] || 21;
      card.stage = nextStage;
      card.nextDue = addDays(todayKey, intervalDays);
    } else {
      card.stage = 0;
      card.nextDue = addDays(todayKey, 1);
    }

    this.setUndoAction(remembered ? 'Reviewed card' : 'Reset card to 1d', () => {
      card.stage = prevStage;
      card.nextDue = prevDue;
    });
    this._emit({ message: remembered ? `Next review in ${RECALL_INTERVALS[Math.min(card.stage - 1, 3)] || 21}d` : 'Reset to tomorrow' });
  }

  deleteRecallCard(cardId) {
    const idx = this.state.recallCards.findIndex(c => c.id === cardId);
    if (idx === -1) return;
    const removed = this.state.recallCards[idx];
    this.state.recallCards.splice(idx, 1);
    this.setUndoAction('Card deleted', () => {
      this.state.recallCards.splice(idx, 0, removed);
    });
    this._emit({ message: 'Card deleted' });
  }

  /* ---------------- MOCK TESTS ---------------- */
  saveMockTest(mockInput) {
    if (mockInput.id) {
      const idx = this.state.mockTests.findIndex(m => m.id === mockInput.id);
      if (idx !== -1) {
        this.state.mockTests[idx] = { ...this.state.mockTests[idx], ...mockInput };
        this._emit({ message: 'Mock test updated' });
        return;
      }
    }
    const created = {
      id: generateId('mock'),
      date: mockInput.date || getLocalDateKey(),
      title: mockInput.title.trim() || 'Mock Test',
      bioC: Number(mockInput.bioC) || 0,
      bioW: Number(mockInput.bioW) || 0,
      chemC: Number(mockInput.chemC) || 0,
      chemW: Number(mockInput.chemW) || 0,
      physC: Number(mockInput.physC) || 0,
      physW: Number(mockInput.physW) || 0
    };
    this.state.mockTests.push(created);
    this._emit({ message: 'Mock score saved' });
  }

  deleteMockTest(id) {
    const idx = this.state.mockTests.findIndex(m => m.id === id);
    if (idx === -1) return;
    const removed = this.state.mockTests[idx];
    this.state.mockTests.splice(idx, 1);
    this.setUndoAction('Mock deleted', () => {
      this.state.mockTests.splice(idx, 0, removed);
    });
    this._emit({ message: 'Mock deleted' });
  }

  /* ---------------- BACKUP / IMPORT / RESET ---------------- */
  exportJSON() {
    return JSON.stringify(this.state, null, 2);
  }

  importJSON(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    this.state = validateState(parsed);
    this._emit({ message: 'Backup restored' });
  }

  resetAll() {
    this.state = createDefaultState();
    this._emit({ message: 'All progress reset' });
  }
}

export const store = new Store();

/* ==========================================================================
   SELECTORS & DERIVED COMPUTATIONS (PURE FUNCTIONS OVER STORE STATE)
   ========================================================================== */
function getOrderedSubjectChunks(state, subj) {
  const activeId = state.settings.activeChapterIds?.[subj];
  const t1 = CHAPTERS.filter(c => c.subj === subj && c.tier === 'Tier 1');
  const t2 = CHAPTERS.filter(c => c.subj === subj && c.tier === 'Tier 2');
  const ordered = [...t1, ...t2];
  if (activeId) {
    const idx = ordered.findIndex(c => c.id === activeId);
    if (idx > 0) {
      const [active] = ordered.splice(idx, 1);
      ordered.unshift(active);
    }
  }
  return ordered.flatMap(c => c.chunks);
}

function getOrderedSingleChapterPool(state) {
  const focusId = state.settings.focusChapterId;
  const focusChap = focusId ? CHAPTER_MAP[focusId] : null;
  const subjOrder = focusChap
    ? [focusChap.subj, ...['Chemistry', 'Physics', 'Biology'].filter(s => s !== focusChap.subj)]
    : ['Chemistry', 'Physics', 'Biology'];

  const chunks = [];
  if (focusChap) {
    chunks.push(...focusChap.chunks);
  }
  for (const subj of subjOrder) {
    for (const ch of getOrderedSubjectChunks(state, subj)) {
      if (!focusChap || ch.chapId !== focusChap.id) {
        chunks.push(ch);
      }
    }
  }
  return chunks;
}

export function getOrderedChunks(state) {
  const bioChunks = getOrderedSubjectChunks(state, 'Biology');
  const chemChunks = getOrderedSubjectChunks(state, 'Chemistry');
  const physChunks = getOrderedSubjectChunks(state, 'Physics');

  if (state.settings.focusStyle === 'single-chapter') {
    return getOrderedSingleChapterPool(state);
  }

  const mixed = [];
  let bi = 0, ci = 0, pi = 0;
  while (bi < bioChunks.length || ci < chemChunks.length || pi < physChunks.length) {
    for (let k = 0; k < 2 && bi < bioChunks.length; k++) mixed.push(bioChunks[bi++]);
    if (ci < chemChunks.length) mixed.push(chemChunks[ci++]);
    if (pi < physChunks.length) mixed.push(physChunks[pi++]);
  }
  return mixed;
}

export function getDueRecallCards(state, dateKey = getLocalDateKey()) {
  return state.recallCards.filter(c => c.nextDue <= dateKey);
}

export function getDueChunkRecalls(state, dateKey = getLocalDateKey()) {
  return Object.entries(state.completedChunks)
    .filter(([cid, meta]) => CHUNK_MAP[cid] && meta.recallStage < 4 && meta.nextRecallDue <= dateKey)
    .map(([cid, meta]) => ({ chunk: CHUNK_MAP[cid], meta }))
    .sort((a, b) => a.meta.nextRecallDue.localeCompare(b.meta.nextRecallDue));
}

export function getAllStudiedChunks(state) {
  return Object.entries(state.completedChunks)
    .filter(([cid]) => Boolean(CHUNK_MAP[cid]))
    .map(([cid, meta]) => ({ chunk: CHUNK_MAP[cid], meta }))
    .sort((a, b) => a.meta.nextRecallDue.localeCompare(b.meta.nextRecallDue));
}

function pickNextChunks(pool, count, completedMap, excludeIds) {
  const picked = [];
  for (const ch of pool) {
    if (picked.length >= count) break;
    if (!completedMap[ch.chunkId] && !excludeIds.has(ch.chunkId)) {
      picked.push(ch);
      excludeIds.add(ch.chunkId);
    }
  }
  return picked;
}

export function getTodayPlan(state, dateKey = getLocalDateKey()) {
  const paceCfg = PACE_CONFIG[state.settings.pace] || PACE_CONFIG.fresh;
  const perSlot = paceCfg.chunksPerSlot;
  const completedEntries = Object.entries(state.completedChunks);

  // Completed today, grouped by slot
  const doneTodayEvening = [];
  const doneTodayNight = [];
  const doneTodayOther = [];

  for (const [cid, meta] of completedEntries) {
    if (meta.completedAt === dateKey && CHUNK_MAP[cid]) {
      if (meta.slot === 'evening') doneTodayEvening.push(CHUNK_MAP[cid]);
      else if (meta.slot === 'night') doneTodayNight.push(CHUNK_MAP[cid]);
      else doneTodayOther.push(CHUNK_MAP[cid]);
    }
  }

  // Earned Morning Recall: ONLY if user has >= 1 completed chunk OR >= 1 recall card
  const totalCompletedCount = completedEntries.length;
  const dueCards = getDueRecallCards(state, dateKey);
  const dueChunkRecalls = getDueChunkRecalls(state, dateKey);
  const hasEarnedMorning = totalCompletedCount > 0 || state.recallCards.length > 0;

  const excludeIds = new Set([
    ...doneTodayEvening.map(c => c.chunkId),
    ...doneTodayNight.map(c => c.chunkId)
  ]);

  const bioPool = getOrderedSubjectChunks(state, 'Biology');
  const chemPool = getOrderedSubjectChunks(state, 'Chemistry');
  const physPool = getOrderedSubjectChunks(state, 'Physics');

  let queuedEvening = [];
  let queuedNight = [];
  let roadmapWeekLabel = null;
  let isBehindRoadmap = false;

  if (state.settings.scheduleView === 'suggested-dates') {
    const weeks = getRoadmapWeeks(state, dateKey);
    for (const w of weeks) {
      for (const d of w.days) {
        if (d.dateKey < dateKey && !d.isSunday && !d.isRestDay && d.chunks.length > 0) {
          isBehindRoadmap = true;
        }
        if (d.dateKey === dateKey) {
          roadmapWeekLabel = w.label;
          const mapped = d.chunks.filter(c => !excludeIds.has(c.chunkId));
          const needEvening = Math.max(0, perSlot - doneTodayEvening.length);
          const needNight = Math.max(0, perSlot - doneTodayNight.length);
          const bioMapped = mapped.filter(c => c.subj === 'Biology');
          const otherMapped = mapped.filter(c => c.subj !== 'Biology');
          queuedEvening = bioMapped.slice(0, needEvening);
          const remainingMapped = [...bioMapped.slice(queuedEvening.length), ...otherMapped];
          queuedNight = remainingMapped.slice(0, needNight);
        }
      }
    }
  } else {
    // EVENING SLOT (7-8 PM): ALWAYS Biology first until all Biology chunks are finished
    const needEvening = Math.max(0, perSlot - doneTodayEvening.length);
    queuedEvening = pickNextChunks(
      [...bioPool, ...chemPool, ...physPool],
      needEvening,
      state.completedChunks,
      excludeIds
    );

    // NIGHT SLOT (10-11 PM):
    // - mix-subjects: Chem on Mon/Tue/Thu/Fri (1,2,4,5), Phys on Wed/Sat (3,6)
    // - single-chapter: next chunk of user's selected active chapter
    const needNight = Math.max(0, perSlot - doneTodayNight.length);
    let nightPool;
    if (state.settings.focusStyle === 'mix-subjects') {
      const dow = parseDateKey(dateKey).getDay();
      const isPhysDay = dow === 3 || dow === 6;
      nightPool = isPhysDay
        ? [...physPool, ...chemPool, ...bioPool]
        : [...chemPool, ...physPool, ...bioPool];
    } else {
      nightPool = getOrderedSingleChapterPool(state);
    }

    queuedNight = pickNextChunks(
      nightPool,
      needNight,
      state.completedChunks,
      excludeIds
    );
  }

  const eveningChunks = [...doneTodayEvening, ...queuedEvening];
  const nightChunks = [...doneTodayNight, ...queuedNight];

  const todayTasks = state.customTasks.filter(t => t.date === dateKey);
  const dailyLog = state.dailyLog[dateKey] || { minutesStudied: 0, isRestDay: false, isExamDay: false, note: '' };

  let survivalSuggestion = 'Review your saved Recall cards for 25 minutes.';
  if (dueCards.length > 0) {
    survivalSuggestion = `Review ${dueCards.length} due Recall card${dueCards.length > 1 ? 's' : ''}: "${dueCards[0].front}"`;
  } else if (dueChunkRecalls.length > 0) {
    const first = dueChunkRecalls[0].chunk;
    survivalSuggestion = `Quick 25-min refresh of ${first.chapName}: ${first.title}`;
  } else if (totalCompletedCount > 0) {
    const recentCid = completedEntries[completedEntries.length - 1][0];
    const recentChunk = CHUNK_MAP[recentCid];
    if (recentChunk) {
      survivalSuggestion = `Quick 25-min recap of ${recentChunk.chapName}: ${recentChunk.title}`;
    }
  }

  return {
    dateKey,
    paceCfg,
    hasEarnedMorning,
    dueCards,
    dueChunkRecalls,
    eveningChunks,
    nightChunks,
    doneTodayOther,
    todayTasks,
    dailyLog,
    survivalSuggestion,
    roadmapWeekLabel,
    isBehindRoadmap
  };
}

export function getRoadmapWeeks(state, todayKey = getLocalDateKey()) {
  const start = state.settings.startDate || DEFAULT_START_DATE;
  const paceCfg = PACE_CONFIG[state.settings.pace] || PACE_CONFIG.fresh;
  const perSlot = paceCfg.chunksPerSlot;

  const totalDays = Math.max(7, diffDays(start, END_SCHEDULE_DATE) + 1);
  const days = [];
  for (let i = 0; i < totalDays; i++) {
    const dateKey = addDays(start, i);
    const dt = parseDateKey(dateKey);
    const isSunday = dt.getDay() === 0;
    const log = state.dailyLog[dateKey] || { isRestDay: false };
    days.push({
      dateKey,
      dayOfWeek: dt.getDay(),
      isSunday,
      isRestDay: Boolean(log.isRestDay),
      chunks: [],
      completedOnDate: []
    });
  }

  const dayMap = Object.fromEntries(days.map(d => [d.dateKey, d]));

  // 1. Place already-completed chunks on their actual completion date
  for (const [cid, meta] of Object.entries(state.completedChunks)) {
    const chunk = CHUNK_MAP[cid];
    if (!chunk) continue;
    const targetDay = dayMap[meta.completedAt] || (meta.completedAt < start ? days[0] : null);
    if (targetDay) {
      targetDay.completedOnDate.push(chunk);
    }
  }

  // 2. Enforce "Biology Every Day" on every non-rest, non-Sunday study day
  const bioPool = getOrderedSubjectChunks(state, 'Biology');
  const chemPool = getOrderedSubjectChunks(state, 'Chemistry');
  const physPool = getOrderedSubjectChunks(state, 'Physics');
  const singlePool = getOrderedSingleChapterPool(state);

  const scheduledIds = new Set();
  const anchorDate = state.settings.scheduleView === 'suggested-dates'
    ? (state.rebalanceFromDate || start)
    : (state.rebalanceFromDate || todayKey);

  const useMixSchedule = state.settings.scheduleView === 'suggested-dates' || state.settings.focusStyle === 'mix-subjects';

  for (const day of days) {
    if (day.dateKey < anchorDate) continue;
    if (day.isSunday || day.isRestDay) continue;

    // Evening Slot: ALWAYS Biology first until all Biology chunks are scheduled
    const eveningDone = day.completedOnDate.filter(c => state.completedChunks[c.chunkId]?.slot === 'evening').length;
    const needEvening = Math.max(0, perSlot - eveningDone);
    const eveningChunks = pickNextChunks(
      [...bioPool, ...chemPool, ...physPool],
      needEvening,
      state.completedChunks,
      scheduledIds
    );

    // Night Slot: Chem (Mon/Tue/Thu/Fri) / Phys (Wed/Sat) in mix/suggested mode, or single-chapter pool
    const nightDone = day.completedOnDate.filter(c => state.completedChunks[c.chunkId]?.slot === 'night').length;
    const needNight = Math.max(0, perSlot - nightDone);
    let nightPool;
    if (useMixSchedule) {
      const isPhysDay = day.dayOfWeek === 3 || day.dayOfWeek === 6;
      nightPool = isPhysDay
        ? [...physPool, ...chemPool, ...bioPool]
        : [...chemPool, ...physPool, ...bioPool];
    } else {
      nightPool = singlePool;
    }

    const nightChunks = pickNextChunks(
      nightPool,
      needNight,
      state.completedChunks,
      scheduledIds
    );

    day.chunks.push(...eveningChunks, ...nightChunks);
  }

  // Group into 7-day weeks
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    const slice = days.slice(i, i + 7);
    const weekNumber = Math.floor(i / 7) + 1;
    const completedThisWeek = slice.flatMap(d => d.completedOnDate);

    weeks.push({
      weekIndex: weeks.length,
      label: `W${String(weekNumber).padStart(2, '0')}`,
      rangeLabel: `${formatShortDate(slice[0].dateKey)} – ${formatShortDate(slice[slice.length - 1].dateKey)}`,
      days: slice,
      completedThisWeek
    });
  }

  return weeks;
}

export function getOverallProgress(state) {
  const totalChunks = ALL_CHUNKS.length;
  const doneChunks = Object.keys(state.completedChunks).filter(id => CHUNK_MAP[id]).length;
  const tier1Chunks = ALL_CHUNKS.filter(c => c.tier === 'Tier 1');
  const tier1Done = tier1Chunks.filter(c => state.completedChunks[c.chunkId]).length;

  const bySubject = {};
  for (const subj of ['Biology', 'Chemistry', 'Physics']) {
    const subjChunks = ALL_CHUNKS.filter(c => c.subj === subj);
    const subjDone = subjChunks.filter(c => state.completedChunks[c.chunkId]).length;
    bySubject[subj] = {
      total: subjChunks.length,
      done: subjDone,
      pct: subjChunks.length ? Math.round((subjDone / subjChunks.length) * 100) : 0
    };
  }

  return {
    totalChunks,
    doneChunks,
    pct: totalChunks ? Math.round((doneChunks / totalChunks) * 100) : 0,
    tier1Total: tier1Chunks.length,
    tier1Done,
    tier1Pct: tier1Chunks.length ? Math.round((tier1Done / tier1Chunks.length) * 100) : 0,
    bySubject
  };
}

export function getProgressOverview(state, todayKey = getLocalDateKey()) {
  // 1. 350+ Readiness (Normalized to NEET 720-mark scale)
  let completedEstQ = 0;
  let totalEstQ = 0;
  for (const ch of CHAPTERS) {
    const estQ = parseInt(ch.qs, 10) || 2;
    totalEstQ += estQ;
    const doneInChap = ch.chunks.filter(k => state.completedChunks[k.chunkId]).length;
    if (ch.chunks.length > 0 && doneInChap > 0) {
      completedEstQ += (estQ * doneInChap) / ch.chunks.length;
    }
  }
  const totalPossibleMarks = 720;
  const marksUnlocked = totalEstQ > 0 ? Math.round((completedEstQ / totalEstQ) * 720) : 0;

  const sortedMocks = [...state.mockTests]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(m => calcMockStats(m).total);
  const latestMock = sortedMocks.length ? sortedMocks[sortedMocks.length - 1] : null;
  const bestMock = sortedMocks.length ? Math.max(...sortedMocks) : null;

  // 2. Subject Mastery (Tier-1 First)
  const subjectMastery = ['Biology', 'Chemistry', 'Physics'].map(subj => {
    const allSubj = ALL_CHUNKS.filter(c => c.subj === subj);
    const t1Subj = allSubj.filter(c => c.tier === 'Tier 1');
    const totalDone = allSubj.filter(c => state.completedChunks[c.chunkId]).length;
    const tier1Done = t1Subj.filter(c => state.completedChunks[c.chunkId]).length;
    return {
      subj,
      tier1Done,
      tier1Total: t1Subj.length,
      tier1Pct: t1Subj.length ? Math.round((tier1Done / t1Subj.length) * 100) : 0,
      totalDone,
      totalChunks: allSubj.length,
      totalPct: allSubj.length ? Math.round((totalDone / allSubj.length) * 100) : 0
    };
  });

  // 3. Memory Health across studied chunks
  let fresh = 0;
  let strengthening = 0;
  let lockedIn = 0;
  let dueForRefresh = 0;
  let totalStudied = 0;

  for (const [cid, meta] of Object.entries(state.completedChunks)) {
    if (!CHUNK_MAP[cid]) continue;
    totalStudied++;
    const stage = meta.recallStage ?? 0;
    const isDue = meta.nextRecallDue <= todayKey;
    if (stage >= 4) {
      lockedIn++;
    } else if (isDue) {
      dueForRefresh++;
    } else if (stage >= 3) {
      lockedIn++;
    } else if (stage === 2) {
      strengthening++;
    } else {
      fresh++;
    }
  }

  // 4. 14-Day Consistency Strip + Streak + Total Study Minutes
  const completedDates = new Set(Object.values(state.completedChunks).map(m => m.completedAt));
  const consistency14 = [];
  for (let i = 13; i >= 0; i--) {
    const dKey = addDays(todayKey, -i);
    const log = state.dailyLog[dKey];
    let status = 'idle';
    if (completedDates.has(dKey) || (log && log.minutesStudied > 0)) status = 'studied';
    else if (log && log.isExamDay) status = 'exam';
    consistency14.push({ dateKey: dKey, status, isToday: dKey === todayKey });
  }

  let currentStreak = 0;
  for (let i = 0; i < 365; i++) {
    const dKey = addDays(todayKey, -i);
    const log = state.dailyLog[dKey];
    const active = completedDates.has(dKey) || (log && (log.minutesStudied > 0 || log.isExamDay));
    if (active) currentStreak++;
    else if (i === 0) continue; // Today hasn't ended yet
    else break;
  }

  const totalStudyMinutes = Object.values(state.dailyLog).reduce((acc, d) => acc + (d.minutesStudied || 0), 0);

  // 5. Pace Projection (chunks completed in last 7 days)
  const sevenDaysAgo = addDays(todayKey, -6);
  const last7Count = Object.values(state.completedChunks).filter(
    m => m.completedAt >= sevenDaysAgo && m.completedAt <= todayKey
  ).length;
  const tier1Remaining = ALL_CHUNKS.filter(c => c.tier === 'Tier 1' && !state.completedChunks[c.chunkId]).length;

  let paceProjection = null;
  if (tier1Remaining === 0) {
    paceProjection = 'All Tier-1 Must-Do chunks are complete!';
  } else if (last7Count >= 2) {
    const daysNeeded = Math.ceil((tier1Remaining / last7Count) * 7);
    const finishDate = addDays(todayKey, daysNeeded);
    paceProjection = `At ${last7Count} chunks/week, Tier-1 finishes in ~${Math.ceil(daysNeeded / 7)} weeks (${formatShortDate(finishDate)}).`;
  }

  return {
    marksUnlocked,
    totalPossibleMarks,
    latestMock,
    bestMock,
    subjectMastery,
    memoryHealth: { fresh, strengthening, lockedIn, dueForRefresh, totalStudied },
    consistency14,
    currentStreak,
    totalStudyMinutes,
    paceProjection
  };
}

export function calcMockStats(mock) {
  const bioScore = mock.bioC * 4 - mock.bioW;
  const chemScore = mock.chemC * 4 - mock.chemW;
  const physScore = mock.physC * 4 - mock.physW;
  const total = bioScore + chemScore + physScore;
  const totalCorrect = mock.bioC + mock.chemC + mock.physC;
  const totalWrong = mock.bioW + mock.chemW + mock.physW;
  const attempted = totalCorrect + totalWrong;
  const accuracy = attempted ? Math.round((totalCorrect / attempted) * 100) : 0;
  return {
    bioScore,
    chemScore,
    physScore,
    total,
    negativeLost: totalWrong,
    accuracy
  };
}
