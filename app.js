import {
  CHAPTERS,
  CHAPTER_MAP,
  CHUNK_MAP,
  PACE_CONFIG,
  DELETED_SYLLABUS
} from './data.js';
import {
  store,
  getLocalDateKey,
  formatPrettyDate,
  getTodayPlan,
  getRoadmapWeeks,
  getOverallProgress,
  getDueRecallCards,
  getDueChunkRecalls,
  getAllStudiedChunks,
  getProgressOverview,
  calcMockStats
} from './store.js';

/* ==========================================================================
   UI STATE (Ephemeral view state only — never domain progress)
   ========================================================================== */
const ui = {
  activeTab: 'today',         // 'today' | 'plan' | 'recall' | 'progress'
  planSubView: 'chapters',    // 'chapters' | 'roadmap'
  progressSubView: 'overview',// 'overview' | 'mocks'
  chapterSubject: 'All',      // 'All' | 'Biology' | 'Chemistry' | 'Physics'
  chapterTier1Only: false,
  chapterSearch: '',
  expandedChapters: new Set(),
  roadmapWeekIndex: null,     // null => auto-select current week
  recallSubjectFilter: 'All', // 'All' | 'Biology' | 'Chemistry' | 'Physics'
  recallShowUpcoming: false,
  recallPracticeMode: null,   // null | 'due' | 'all'
  recallPracticeIndex: 0,
  recallFlipped: false,
  revealedCardIds: new Set(),
  prefillRecall: null,
  activeSheet: null           // null | 'settings' | 'timer' | 'add-recall' | 'mock-form'
};

/* ==========================================================================
   TIMESTAMP-BASED TIMER (Date.now() — drift-free across screen locks)
   ========================================================================== */
const timerState = {
  label: 'Focus Session',
  durationMs: 25 * 60 * 1000,
  remainingMs: 25 * 60 * 1000,
  endTimeMs: null,
  running: false,
  intervalId: null
};

function getTimerRemainingMs() {
  if (!timerState.running || !timerState.endTimeMs) return timerState.remainingMs;
  return Math.max(0, timerState.endTimeMs - Date.now());
}

function formatTimer(ms) {
  const totalSec = Math.ceil(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function startTimer(label = 'Study Session', minutes = 50) {
  stopTimerInterval();
  timerState.label = label;
  timerState.durationMs = minutes * 60 * 1000;
  timerState.remainingMs = timerState.durationMs;
  timerState.endTimeMs = Date.now() + timerState.durationMs;
  timerState.running = true;
  openSheet('timer');
  startTimerInterval();
}

function toggleTimerPause() {
  if (timerState.running) {
    timerState.remainingMs = getTimerRemainingMs();
    timerState.endTimeMs = null;
    timerState.running = false;
    stopTimerInterval();
  } else {
    if (timerState.remainingMs <= 0) timerState.remainingMs = timerState.durationMs;
    timerState.endTimeMs = Date.now() + timerState.remainingMs;
    timerState.running = true;
    startTimerInterval();
  }
  updateTimerDOM();
}

function resetTimer(minutes = null) {
  stopTimerInterval();
  if (minutes) timerState.durationMs = minutes * 60 * 1000;
  timerState.remainingMs = timerState.durationMs;
  timerState.endTimeMs = null;
  timerState.running = false;
  updateTimerDOM();
}

function finishTimerAndLog() {
  const elapsedMs = timerState.durationMs - getTimerRemainingMs();
  const elapsedMins = Math.max(1, Math.round(elapsedMs / 60000));
  stopTimerInterval();
  timerState.running = false;
  timerState.endTimeMs = null;
  store.logStudyMinutes(getLocalDateKey(), elapsedMins);
  closeSheet();
  showToast(`Logged ${elapsedMins} min of study`, false);
}

function startTimerInterval() {
  stopTimerInterval();
  timerState.intervalId = setInterval(() => {
    const rem = getTimerRemainingMs();
    updateTimerDOM();
    if (rem <= 0) {
      stopTimerInterval();
      timerState.running = false;
      timerState.remainingMs = 0;
      const mins = Math.round(timerState.durationMs / 60000);
      store.logStudyMinutes(getLocalDateKey(), mins);
      showToast(`Session complete · ${mins} min logged`, false);
      updateTimerDOM();
    }
  }, 250);
}

function stopTimerInterval() {
  if (timerState.intervalId) {
    clearInterval(timerState.intervalId);
    timerState.intervalId = null;
  }
}

function updateTimerDOM() {
  const digits = document.getElementById('timerDigits');
  const toggleBtn = document.getElementById('timerToggleBtn');
  if (digits) digits.textContent = formatTimer(getTimerRemainingMs());
  if (toggleBtn) {
    toggleBtn.textContent = timerState.running
      ? 'Pause'
      : (getTimerRemainingMs() < timerState.durationMs ? 'Resume' : 'Start');
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && timerState.running) {
    updateTimerDOM();
  }
});

/* ==========================================================================
   HELPERS: ESCAPING, SUBJECT TAGS, WEIGHT BADGES
   ========================================================================== */
function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function subjectTagClass(subj) {
  if (subj === 'Biology') return 'tag-bio';
  if (subj === 'Chemistry') return 'tag-chem';
  return 'tag-phys';
}

function weightLabel(tier) {
  if (tier === 'Tier 1') return { text: 'High', cls: 'tag-bio' };
  if (tier === 'Tier 2') return { text: 'Med', cls: 'tag-neutral' };
  return { text: 'Skip', cls: 'tag-warn' };
}

function checkIconSvg() {
  return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
}

/* ==========================================================================
   TOAST WITH 4-SECOND UNDO
   ========================================================================== */
let toastTimeout = null;
function showToast(message, allowUndo = true) {
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toastMsg');
  const undoBtn = document.getElementById('toastUndoBtn');
  msgEl.textContent = message;
  undoBtn.classList.toggle('hidden', !allowUndo);
  toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

/* ==========================================================================
   THEME & TOP BAR SYNC
   ========================================================================== */
function syncChrome(state) {
  document.documentElement.setAttribute('data-theme', state.settings.theme === 'dark' ? 'dark' : 'light');

  const titles = {
    today: 'Today',
    plan: 'Plan',
    recall: 'Recall',
    progress: 'Progress'
  };
  document.getElementById('pageTitle').textContent = titles[ui.activeTab] || 'Today';

  const examPill = document.getElementById('examModePill');
  examPill.classList.toggle('hidden', !state.settings.examMode);

  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === ui.activeTab);
  });
}

/* ==========================================================================
   VIEW 1: TODAY (DAILY FOCUS)
   ========================================================================== */
function renderToday(state) {
  const todayKey = getLocalDateKey();
  const plan = getTodayPlan(state, todayKey);
  const progress = getOverallProgress(state);

  // Calculate today's completion count
  let totalItems = 0;
  let doneItems = 0;

  if (state.settings.examMode) {
    totalItems = 1 + plan.todayTasks.length;
    doneItems = (plan.dailyLog.isExamDay ? 1 : 0) + plan.todayTasks.filter(t => t.done).length;
  } else {
    const morningDueTotal = plan.dueCards.length + plan.dueChunkRecalls.length;
    const morningUnits = plan.hasEarnedMorning ? 1 : 0;
    const morningDone = plan.hasEarnedMorning && morningDueTotal === 0 ? 1 : 0;
    const studyChunks = [...plan.eveningChunks, ...plan.nightChunks];
    totalItems = morningUnits + studyChunks.length + plan.todayTasks.length;
    doneItems = morningDone
      + studyChunks.filter(c => state.completedChunks[c.chunkId]).length
      + plan.todayTasks.filter(t => t.done).length;
  }

  const pct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0;

  let cardsHtml = '';

  if (state.settings.examMode) {
    const isDone = Boolean(plan.dailyLog.isExamDay);
    cardsHtml = `
      <article class="card stack-md">
        <div class="row-between">
          <span class="eyebrow">Exam Week Mode</span>
          <span class="tag tag-warn">25 min</span>
        </div>
        <div class="check-item">
          <button class="check-btn ${isDone ? 'is-done' : ''}" type="button" data-action="toggle-exam-survival" aria-label="Mark 25-minute survival revision done">
            <span class="check-circle">${isDone ? checkIconSvg() : ''}</span>
          </button>
          <div class="check-body">
            <div class="card-title ${isDone ? 'is-done-text' : ''}">25-Min Exam Survival Revision</div>
            <div class="muted-text">${esc(plan.survivalSuggestion)}</div>
          </div>
        </div>
        <div class="row-between">
          <span class="muted-text">New chapters paused until Exam Week Mode is off</span>
          <button class="btn btn-secondary" type="button" data-action="start-timer" data-label="Exam Survival Revision" data-mins="25">Start Timer</button>
        </div>
      </article>
    `;
  } else {
    // Card 1: Morning Recall (ONLY if earned!)
    if (plan.hasEarnedMorning) {
      const chDue = plan.dueChunkRecalls.length;
      const cardDue = plan.dueCards.length;
      const dueCount = chDue + cardDue;
      const breakdownText = dueCount > 0
        ? `${chDue} chapter${chDue === 1 ? '' : 's'} · ${cardDue} card${cardDue === 1 ? '' : 's'} due`
        : 'All caught up · 0 due';
      cardsHtml += `
        <article class="card stack-sm">
          <div class="row-between">
            <span class="eyebrow">Morning Recall · 10 min</span>
            <span class="tag ${dueCount > 0 ? 'tag-warn' : 'tag-bio'}">${dueCount > 0 ? `${dueCount} due` : 'Caught up'}</span>
          </div>
          <div class="row-between">
            <div>
              <div class="card-title">${dueCount > 0 ? `Refresh ${dueCount} item${dueCount > 1 ? 's' : ''}` : 'All recall items reviewed'}</div>
              <div class="muted-text">${breakdownText}</div>
            </div>
            ${dueCount > 0 ? `<button class="btn btn-primary" type="button" data-action="go-recall-review">Review</button>` : ''}
          </div>
        </article>
      `;
    }

    // Card 2: Evening Study (7-8 PM)
    cardsHtml += renderStudySlotCard('Evening Study · 7–8 PM', 'evening', plan.eveningChunks, state, todayKey);

    // Card 3: Night Study (10-11 PM)
    cardsHtml += renderStudySlotCard('Night Study · 10–11 PM', 'night', plan.nightChunks, state, todayKey);
  }

  // Custom Quick Tasks
  const tasksHtml = plan.todayTasks.map(t => `
    <div class="check-item" style="padding: 6px 0;">
      <button class="check-btn ${t.done ? 'is-done' : ''}" type="button" data-action="toggle-task" data-id="${esc(t.id)}" aria-label="Toggle task ${esc(t.title)}">
        <span class="check-circle">${t.done ? checkIconSvg() : ''}</span>
      </button>
      <div class="check-body" style="padding-top:2px;">
        <span class="${t.done ? 'is-done-text' : ''}">${esc(t.title)}</span>
      </div>
      <button class="icon-btn" type="button" data-action="delete-task" data-id="${esc(t.id)}" aria-label="Delete task" style="width:44px;height:44px;margin:-10px -10px -10px 0;">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
  `).join('');

  const modeLabel = state.settings.scheduleView === 'suggested-dates'
    ? `${plan.paceCfg.label} · ${plan.roadmapWeekLabel ? `Roadmap ${plan.roadmapWeekLabel}` : 'Roadmap'}`
    : `${plan.paceCfg.label} · My Pace`;

  return `
    <!-- Top Strip -->
    <section class="card card-compact stack-sm">
      <div class="row-between">
        <div>
          <div class="card-title">${esc(formatPrettyDate(todayKey))}</div>
          <div class="muted-text">${doneItems} of ${totalItems} done today · ${progress.pct}% syllabus</div>
        </div>
        <button class="tag tag-neutral" type="button" data-action="open-settings" style="min-height:32px;">${esc(modeLabel)}</button>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width: ${pct}%"></div>
      </div>
      ${state.settings.scheduleView === 'suggested-dates' && plan.isBehindRoadmap ? `
        <div class="row-between" style="padding-top:2px;">
          <span class="muted-text" style="font-size:12.5px;">Roadmap active · earlier days open</span>
          <button class="inline-link" type="button" data-action="shift-roadmap">Shift from today</button>
        </div>
      ` : ''}
    </section>

    <!-- Actionable Task Cards -->
    ${cardsHtml}

    <!-- Quick Task Input -->
    <section class="card card-compact stack-sm">
      <form id="quickTaskForm" class="quick-add-form">
        <input id="quickTaskInput" class="input" type="text" placeholder="+ Quick task for today..." maxlength="120" aria-label="Quick task for today">
        <button class="btn btn-secondary" type="submit">Add</button>
      </form>
      ${tasksHtml ? `<div class="stack-sm" style="margin-top:4px;">${tasksHtml}</div>` : ''}
    </section>
  `;
}

function renderStudySlotCard(slotTitle, slotKey, chunks, state, todayKey) {
  if (!chunks.length) {
    return `
      <article class="card stack-sm">
        <div class="row-between">
          <span class="eyebrow">${esc(slotTitle)}</span>
        </div>
        <div class="card-title">All queued chunks completed</div>
        <div class="muted-text">Explore more chapters in Plan.</div>
      </article>
    `;
  }

  const primary = chunks[0];
  const rowsHtml = chunks.map(chunk => {
    const done = Boolean(state.completedChunks[chunk.chunkId]);
    return `
      <div class="check-item">
        <button class="check-btn ${done ? 'is-done' : ''}" type="button" data-action="toggle-chunk" data-chunk-id="${esc(chunk.chunkId)}" data-slot="${slotKey}" data-date="${todayKey}" aria-label="Toggle ${esc(chunk.title)}">
          <span class="check-circle">${done ? checkIconSvg() : ''}</span>
        </button>
        <div class="check-body">
          <div class="card-title ${done ? 'is-done-text' : ''}">${esc(chunk.chapName)}</div>
          <div class="${done ? 'is-done-text muted-text' : ''}" style="font-size:14px;">${esc(chunk.title)}</div>
          <div class="meta-row" style="margin-top:2px;">
            <span class="tag ${subjectTagClass(chunk.subj)}">${esc(chunk.subj)}</span>
            <span class="tag tag-neutral">${esc(chunk.pgs)}</span>
          </div>
          ${done ? `<button class="inline-link" type="button" data-action="quick-capture-fact" data-subj="${esc(chunk.subj)}" data-chap-id="${esc(chunk.chapId)}" data-title="${esc(chunk.title)}">+ Save tricky fact</button>` : ''}
        </div>
      </div>
    `;
  }).join('');

  const allDone = chunks.every(c => state.completedChunks[c.chunkId]);

  return `
    <article class="card stack-md">
      <div class="row-between">
        <span class="eyebrow">${esc(slotTitle)}</span>
        ${allDone
          ? `<span class="muted-text" style="font-size:13px;font-weight:600;">Completed</span>`
          : `<div class="meta-row" style="gap:4px;">
              <button class="btn btn-ghost" type="button" data-action="open-swap-chapter" data-subj="${esc(primary.subj)}" style="min-height:36px;color:var(--muted);">Swap</button>
              <button class="btn btn-ghost" type="button" data-action="start-timer" data-label="${esc(primary.chapName)}" data-mins="50" style="min-height:36px;">Start Timer</button>
            </div>`
        }
      </div>
      ${rowsHtml}
    </article>
  `;
}

/* ==========================================================================
   VIEW 2: PLAN (CHAPTERS + ROADMAP)
   ========================================================================== */
function renderPlan(state) {
  const seg = `
    <div class="segmented" role="tablist" aria-label="Plan View">
      <button class="seg-btn ${ui.planSubView === 'chapters' ? 'active' : ''}" type="button" data-action="plan-sub" data-sub="chapters">Chapters</button>
      <button class="seg-btn ${ui.planSubView === 'roadmap' ? 'active' : ''}" type="button" data-action="plan-sub" data-sub="roadmap">Roadmap</button>
    </div>
  `;

  return seg + (ui.planSubView === 'chapters' ? renderChaptersView(state) : renderRoadmapView(state));
}

function renderChaptersView(state) {
  const q = ui.chapterSearch.trim().toLowerCase();
  const filtered = CHAPTERS.filter(ch => {
    if (ui.chapterSubject !== 'All' && ch.subj !== ui.chapterSubject) return false;
    if (ui.chapterTier1Only && ch.tier !== 'Tier 1') return false;
    if (q) {
      const matchName = ch.name.toLowerCase().includes(q);
      const matchChunk = ch.chunks.some(k => k.title.toLowerCase().includes(q));
      if (!matchName && !matchChunk) return false;
    }
    return true;
  });

  const rowsHtml = filtered.map(ch => {
    const total = ch.chunks.length;
    const done = ch.chunks.filter(k => state.completedChunks[k.chunkId]).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const isExpanded = ui.expandedChapters.has(ch.id);
    const isActive = state.settings.activeChapterIds[ch.subj] === ch.id;
    const w = weightLabel(ch.tier);

    let detailsHtml = '';
    if (isExpanded) {
      const chunkRows = ch.chunks.map(k => {
        const isDone = Boolean(state.completedChunks[k.chunkId]);
        return `
          <div class="chunk-row check-item">
            <button class="check-btn ${isDone ? 'is-done' : ''}" type="button" data-action="toggle-chunk" data-chunk-id="${esc(k.chunkId)}" data-slot="syllabus" aria-label="Toggle ${esc(k.title)}">
              <span class="check-circle">${isDone ? checkIconSvg() : ''}</span>
            </button>
            <div class="check-body">
              <div class="${isDone ? 'is-done-text' : ''}" style="font-weight:500;">${esc(k.title)}</div>
              <div class="muted-text">${esc(k.pgs)} · ${esc(k.tip)}</div>
            </div>
          </div>
        `;
      }).join('');

      const coverageText = ch.coverageType === 'selective-350'
        ? 'Selective high-yield formulas only (heavy math skipped for 350+ target)'
        : `Covers all NMC syllabus topics in this chapter (~${total} hr${total === 1 ? '' : 's'} at Fresh Start pace)`;

      detailsHtml = `
        <div class="chapter-details">
          ${ch.alert ? `<div class="alert-banner">${esc(ch.alert)}</div>` : ''}
          <div class="muted-text" style="font-size:12.5px;${ch.alert ? '' : 'margin-top:12px;'}">${esc(coverageText)}</div>
          <div>${chunkRows}</div>
          <button class="btn ${isActive ? 'btn-secondary' : 'btn-primary'} btn-block" type="button" data-action="set-active-chapter" data-subj="${esc(ch.subj)}" data-id="${esc(ch.id)}">
            ${isActive ? `Active ${esc(ch.subj)} Chapter` : `Set as Active Chapter`}
          </button>
        </div>
      `;
    }

    return `
      <div class="chapter-card">
        <button class="chapter-summary" type="button" data-action="toggle-chapter" data-id="${esc(ch.id)}" aria-expanded="${isExpanded}">
          <div style="flex:1;min-width:0;">
            <div class="row-between" style="margin-bottom:6px;">
              <span style="font-weight:600;font-size:14.5px;">${esc(ch.name)}</span>
              <span class="tag ${w.cls}">${w.text}</span>
            </div>
            <div class="row-between" style="gap:10px;">
              <div class="progress-track thin" style="flex:1;">
                <div class="progress-fill" style="width:${pct}%"></div>
              </div>
              <span class="muted-text" style="font-size:12px;white-space:nowrap;">${done}/${total} chunks</span>
            </div>
          </div>
        </button>
        ${detailsHtml}
      </div>
    `;
  }).join('');

  const deletedHtml = DELETED_SYLLABUS.map(d => `
    <div style="padding:8px 0;border-bottom:1px solid var(--border);">
      <div style="font-weight:600;font-size:13.5px;">${esc(d.subject)} — ${esc(d.summary)}</div>
      <div class="muted-text" style="margin-top:2px;">${esc(d.chapters)}</div>
      <div class="muted-text" style="margin-top:2px;">${esc(d.topics)}</div>
    </div>
  `).join('');

  return `
    <input id="chapterSearchInput" class="input" type="search" value="${esc(ui.chapterSearch)}" placeholder="Search 72 NMC chapters or topics..." aria-label="Search chapters">

    <div class="pill-bar">
      <button class="filter-pill ${ui.chapterSubject === 'All' ? 'active' : ''}" type="button" data-action="filter-subj" data-subj="All">All · 72</button>
      <button class="filter-pill ${ui.chapterSubject === 'Biology' ? 'active' : ''}" type="button" data-action="filter-subj" data-subj="Biology">Bio · 32</button>
      <button class="filter-pill ${ui.chapterSubject === 'Chemistry' ? 'active' : ''}" type="button" data-action="filter-subj" data-subj="Chemistry">Chem · 20</button>
      <button class="filter-pill ${ui.chapterSubject === 'Physics' ? 'active' : ''}" type="button" data-action="filter-subj" data-subj="Physics">Phys · 20</button>
      <button class="filter-pill ${ui.chapterTier1Only ? 'active' : ''}" type="button" data-action="toggle-tier1">Tier 1 Only</button>
    </div>

    <div class="stack-sm">
      ${rowsHtml || `<div class="card muted-text">No chapters match your search.</div>`}
    </div>

    <!-- Collapsible Deleted Syllabus Drawer -->
    <details class="card card-compact">
      <summary style="font-weight:600;font-size:14px;cursor:pointer;min-height:28px;display:flex;align-items:center;">
        Deleted Syllabus (Do Not Study)
      </summary>
      <div style="margin-top:8px;">
        ${deletedHtml}
      </div>
    </details>
  `;
}

function renderRoadmapView(state) {
  const todayKey = getLocalDateKey();
  const weeks = getRoadmapWeeks(state, todayKey);

  // Auto-select current week on first visit
  if (ui.roadmapWeekIndex === null) {
    const found = weeks.findIndex(w => w.days.some(d => d.dateKey === todayKey));
    ui.roadmapWeekIndex = found >= 0 ? found : 0;
  }
  ui.roadmapWeekIndex = Math.max(0, Math.min(weeks.length - 1, ui.roadmapWeekIndex));
  const week = weeks[ui.roadmapWeekIndex];

  const daysHtml = week.days.map(day => {
    const isToday = day.dateKey === todayKey;

    if (day.isSunday) {
      const doneWeek = week.completedThisWeek;
      const sundayMsg = doneWeek.length > 0
        ? `Recap ${doneWeek.length} chunk${doneWeek.length > 1 ? 's' : ''} completed this week: ${doneWeek.slice(0, 3).map(c => c.chapName).join(', ')}${doneWeek.length > 3 ? '...' : ''}`
        : 'Rest or catch up on 1 light chunk';

      return `
        <article class="day-card ${isToday ? 'is-today' : ''}">
          <div class="row-between">
            <div>
              <div style="font-weight:600;">${esc(formatPrettyDate(day.dateKey))}</div>
              <div class="muted-text">Sunday Revision</div>
            </div>
            ${isToday ? `<span class="tag tag-bio">Today</span>` : ''}
          </div>
          <div class="muted-text">${esc(sundayMsg)}</div>
        </article>
      `;
    }

    const combinedChunks = [...day.completedOnDate, ...day.chunks];
    const chunksHtml = combinedChunks.map(c => {
      const done = Boolean(state.completedChunks[c.chunkId]);
      return `
        <div class="check-item" style="padding:2px 0;">
          <button class="check-btn ${done ? 'is-done' : ''}" type="button" data-action="toggle-chunk" data-chunk-id="${esc(c.chunkId)}" data-slot="syllabus" data-date="${day.dateKey}" aria-label="Toggle ${esc(c.title)}">
            <span class="check-circle">${done ? checkIconSvg() : ''}</span>
          </button>
          <div class="check-body">
            <div class="${done ? 'is-done-text' : ''}" style="font-size:14px;font-weight:500;">${esc(c.chapName)}: ${esc(c.title)}</div>
            <div class="meta-row">
              <span class="tag ${subjectTagClass(c.subj)}">${esc(c.subj)}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    return `
      <article class="day-card ${isToday ? 'is-today' : ''} ${day.isRestDay ? 'is-rest' : ''}">
        <div class="row-between">
          <div class="meta-row">
            <span style="font-weight:600;">${esc(formatPrettyDate(day.dateKey))}</span>
            ${isToday ? `<span class="tag tag-bio">Today</span>` : ''}
          </div>
          <button class="btn btn-ghost" type="button" data-action="toggle-rest-day" data-date="${day.dateKey}" style="min-height:36px;font-size:13px;">
            ${day.isRestDay ? 'Rest Day On' : 'Rest Day'}
          </button>
        </div>
        ${day.isRestDay
          ? `<div class="muted-text">Rest day — remaining chunks shifted ahead.</div>`
          : (chunksHtml || `<div class="muted-text">No chunks mapped for this day.</div>`)}
      </article>
    `;
  }).join('');

  return `
    <section class="card card-compact stack-sm">
      <div class="week-nav">
        <button class="btn btn-secondary" type="button" data-action="week-prev" ${ui.roadmapWeekIndex === 0 ? 'disabled' : ''}>Prev</button>
        <div class="week-label">
          <div style="font-weight:700;">${esc(week.label)}</div>
          <div class="muted-text">${esc(week.rangeLabel)}</div>
        </div>
        <button class="btn btn-secondary" type="button" data-action="week-next" ${ui.roadmapWeekIndex === weeks.length - 1 ? 'disabled' : ''}>Next</button>
      </div>
      <div class="row-between" style="gap:8px;">
        <button class="btn btn-secondary" type="button" data-action="week-today" style="flex:1;">Jump to Today</button>
        <button class="btn btn-secondary" type="button" data-action="shift-roadmap" style="flex:1;">Shift From Today</button>
      </div>
    </section>

    <div class="stack-sm">
      ${daysHtml}
    </div>
  `;
}

function stagePillLabel(stage) {
  if (stage >= 4) return 'Mastered';
  if (stage === 3) return 'Day 21';
  if (stage === 2) return 'Day 7';
  if (stage === 1) return 'Day 3';
  return 'Day 1';
}

/* ==========================================================================
   VIEW 3: RECALL (2-LAYER: CHAPTER REFRESH QUEUE + ACTIVE FLASHCARDS)
   ========================================================================== */
function renderRecall(state) {
  const todayKey = getLocalDateKey();
  const dueChunkRecalls = getDueChunkRecalls(state, todayKey);
  const allStudied = getAllStudiedChunks(state);

  const filteredCards = state.recallCards.filter(
    c => ui.recallSubjectFilter === 'All' || c.subject === ui.recallSubjectFilter
  );
  const dueCards = filteredCards.filter(c => c.nextDue <= todayKey);

  // Interactive Practice Session Mode
  if (ui.recallPracticeMode) {
    const deck = ui.recallPracticeMode === 'due' ? dueCards : filteredCards;
    if (deck.length === 0) {
      ui.recallPracticeMode = null;
    } else {
      const idx = Math.min(ui.recallPracticeIndex, deck.length - 1);
      const card = deck[idx];
      return `
        <article class="card flashcard">
          <div class="row-between">
            <div class="meta-row">
              <span class="tag ${subjectTagClass(card.subject)}">${esc(card.subject)}</span>
              <span class="tag tag-neutral">${stagePillLabel(card.stage)}</span>
            </div>
            <button class="btn btn-ghost" type="button" data-action="exit-practice" style="min-height:36px;">Exit (${idx + 1}/${deck.length})</button>
          </div>
          <div class="flashcard-body">${esc(ui.recallFlipped ? card.back : card.front)}</div>
          ${ui.recallFlipped ? `
            <div class="row-between" style="gap:10px;">
              <button class="btn btn-danger" type="button" data-action="review-card" data-id="${esc(card.id)}" data-ok="0" style="flex:1;">Forgot (Reset)</button>
              <button class="btn btn-primary" type="button" data-action="review-card" data-id="${esc(card.id)}" data-ok="1" style="flex:1;">Got It</button>
            </div>
          ` : `
            <button class="btn btn-primary btn-block" type="button" data-action="flip-card">Show Answer</button>
          `}
        </article>
      `;
    }
  }

  // Layer 1: Chapter Refresh Queue (1 -> 3 -> 7 -> 21d)
  const chunkRefreshItems = dueChunkRecalls.map(({ chunk, meta }) => `
    <div style="padding:10px 0;border-bottom:1px solid var(--border);" class="stack-sm">
      <div class="row-between">
        <span class="tag ${subjectTagClass(chunk.subj)}">${esc(chunk.subj)}</span>
        <span class="tag tag-neutral">${stagePillLabel(meta.recallStage)}</span>
      </div>
      <div style="font-weight:600;font-size:14.5px;">${esc(chunk.chapName)}: ${esc(chunk.title)}</div>
      <div class="row-between" style="gap:8px;margin-top:2px;">
        <button class="btn btn-secondary" type="button" data-action="chunk-recall-hazy" data-chunk-id="${esc(chunk.chunkId)}" style="flex:1;min-height:40px;font-size:13px;">Hazy / Forgot</button>
        <button class="btn btn-primary" type="button" data-action="chunk-recall-ok" data-chunk-id="${esc(chunk.chunkId)}" style="flex:1;min-height:40px;font-size:13px;">Remembered</button>
      </div>
      <button class="inline-link" type="button" data-action="quick-capture-fact" data-subj="${esc(chunk.subj)}" data-chap-id="${esc(chunk.chapId)}" data-title="${esc(chunk.title)}">+ Turn into Flashcard</button>
    </div>
  `).join('');

  const upcomingHtml = ui.recallShowUpcoming && allStudied.length > 0
    ? `<div class="stack-sm" style="margin-top:8px;">
        ${allStudied.map(({ chunk, meta }) => `
          <div class="row-between" style="padding:6px 0;border-bottom:1px solid var(--border);font-size:13px;">
            <span style="flex:1;min-width:0;padding-right:8px;">${esc(chunk.chapName)} · ${esc(chunk.title)}</span>
            <span class="tag tag-neutral">${stagePillLabel(meta.recallStage)} · ${meta.nextRecallDue <= todayKey ? 'Due' : esc(meta.nextRecallDue)}</span>
          </div>
        `).join('')}
      </div>`
    : '';

  const refreshQueueCard = `
    <section class="card stack-sm">
      <div class="row-between">
        <div>
          <span class="eyebrow">Layer 1 · Chapter Refresh Queue</span>
          <div class="card-title">${dueChunkRecalls.length} Chunk${dueChunkRecalls.length === 1 ? '' : 's'} Due Today</div>
        </div>
        <span class="muted-text">${allStudied.length} studied</span>
      </div>
      ${dueChunkRecalls.length > 0
        ? `<div>${chunkRefreshItems}</div>`
        : `<div class="muted-text">${allStudied.length > 0 ? 'All studied chunks are refreshed for today.' : 'Complete a study chunk in Today or Plan to auto-schedule Day +1 recall.'}</div>`
      }
      ${allStudied.length > 0 ? `
        <button class="btn btn-ghost" type="button" data-action="toggle-upcoming-chunks" style="align-self:flex-start;padding-left:0;">
          ${ui.recallShowUpcoming ? 'Hide Upcoming / All Studied' : `Upcoming / All Studied (${allStudied.length})`}
        </button>
        ${upcomingHtml}
      ` : ''}
    </section>
  `;

  // Layer 2: Active-Recall Flashcards
  const cardsListHtml = filteredCards.map(c => {
    const isRevealed = ui.revealedCardIds.has(c.id);
    return `
      <article class="card card-compact stack-sm">
        <div class="row-between">
          <div class="meta-row">
            <span class="tag ${subjectTagClass(c.subject)}">${esc(c.subject)}</span>
            <span class="tag tag-neutral">${stagePillLabel(c.stage)}</span>
          </div>
          <div class="meta-row">
            <span class="muted-text">${c.nextDue <= todayKey ? 'Due' : esc(c.nextDue)}</span>
            <button class="icon-btn" type="button" data-action="delete-card" data-id="${esc(c.id)}" aria-label="Delete card" style="width:44px;height:44px;margin:-10px -10px -10px 0;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
        </div>
        <div style="font-weight:600;font-size:14.5px;">${esc(c.front)}</div>
        ${isRevealed ? `<div class="reveal-box">${esc(c.back)}</div>` : ''}
        <button class="btn btn-secondary" type="button" data-action="toggle-reveal-card" data-id="${esc(c.id)}" style="min-height:40px;font-size:13px;">
          ${isRevealed ? 'Hide Answer' : 'Tap to Reveal Answer'}
        </button>
      </article>
    `;
  }).join('');

  return `
    ${refreshQueueCard}

    <section class="card stack-md">
      <div class="row-between">
        <div>
          <span class="eyebrow">Layer 2 · Flashcards</span>
          <div class="card-title">${dueCards.length} Due · ${filteredCards.length} Saved</div>
        </div>
      </div>

      <div class="pill-bar">
        ${['All', 'Biology', 'Chemistry', 'Physics'].map(s => `
          <button class="filter-pill ${ui.recallSubjectFilter === s ? 'active' : ''}" type="button" data-action="filter-recall-subj" data-subj="${s}">
            ${s === 'Biology' ? 'Bio' : s === 'Chemistry' ? 'Chem' : s === 'Physics' ? 'Phys' : 'All'}
          </button>
        `).join('')}
      </div>

      <div class="row-between" style="gap:8px;">
        <button class="btn btn-primary" type="button" data-action="start-practice" data-mode="due" style="flex:1;" ${dueCards.length === 0 ? 'disabled' : ''}>Study Due (${dueCards.length})</button>
        <button class="btn btn-secondary" type="button" data-action="start-practice" data-mode="all" style="flex:1;" ${filteredCards.length === 0 ? 'disabled' : ''}>Practice All (${filteredCards.length})</button>
      </div>

      <button class="btn btn-secondary btn-block" type="button" data-action="open-add-recall">+ Log Forgotten Fact</button>
      <button class="btn btn-ghost btn-block" type="button" data-action="load-starter-cards">Load Starter NMC Traps</button>
    </section>

    ${filteredCards.length > 0 ? `<div class="stack-sm">${cardsListHtml}</div>` : ''}
  `;
}

/* ==========================================================================
   VIEW 4: PROGRESS (OVERVIEW | MOCKS)
   ========================================================================== */
function renderProgress(state) {
  const seg = `
    <div class="segmented" role="tablist" aria-label="Progress View">
      <button class="seg-btn ${ui.progressSubView === 'overview' ? 'active' : ''}" type="button" data-action="progress-sub" data-sub="overview">Overview</button>
      <button class="seg-btn ${ui.progressSubView === 'mocks' ? 'active' : ''}" type="button" data-action="progress-sub" data-sub="mocks">Mocks</button>
    </div>
  `;

  return seg + (ui.progressSubView === 'overview' ? renderProgressOverview(state) : renderMocks(state));
}

function renderProgressOverview(state) {
  const todayKey = getLocalDateKey();
  const ov = getProgressOverview(state, todayKey);
  const mh = ov.memoryHealth;
  const mhTotal = Math.max(1, mh.totalStudied);

  const pct = (n) => ((n / mhTotal) * 100).toFixed(1);

  return `
    <!-- 1. 350+ Readiness Card -->
    <section class="card stack-sm">
      <span class="eyebrow">350+ Readiness</span>
      <div class="row-between">
        <div>
          <div style="font-size:28px;font-weight:700;letter-spacing:-0.02em;">${ov.marksUnlocked} <span class="muted-text" style="font-size:14px;">marks unlocked</span></div>
          <div class="muted-text">Target: 350 · Safe Buffer: 400 (out of 720)</div>
        </div>
      </div>
      <div class="readiness-bar-wrap">
        <div class="progress-track">
          <div class="progress-fill" style="width:${Math.min(100, Math.round((ov.marksUnlocked / 720) * 100))}%"></div>
        </div>
        <div class="readiness-tick" style="left:48.6%;"></div>
        <div class="readiness-tick-label" style="left:48.6%;">350</div>
        <div class="readiness-tick" style="left:55.6%;"></div>
        <div class="readiness-tick-label" style="left:55.6%;">400</div>
      </div>
      <div class="muted-text" style="margin-top:2px;">
        ${ov.latestMock !== null ? `Latest Mock: ${ov.latestMock}/720 · Best Mock: ${ov.bestMock}/720` : 'No mock scores logged yet — switch to Mocks to add one.'}
      </div>
    </section>

    <!-- 2. Subject Mastery Bars (Tier-1 First) -->
    <section class="card stack-md">
      <span class="eyebrow">Subject Mastery (Tier-1 First)</span>
      ${ov.subjectMastery.map(s => `
        <div class="stack-sm">
          <div class="row-between">
            <span style="font-weight:600;font-size:14px;">${esc(s.subj)} · Tier 1 (${s.tier1Pct}%)</span>
            <span class="muted-text">${s.totalDone}/${s.totalChunks} chunks</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${s.tier1Pct}%"></div>
          </div>
        </div>
      `).join('')}
    </section>

    <!-- 3. Memory Health Card -->
    <section class="card stack-md">
      <div class="row-between">
        <span class="eyebrow">Memory Health</span>
        <span class="muted-text">${mh.totalStudied} studied</span>
      </div>
      <div class="segmented-bar" aria-label="Memory health distribution">
        ${mh.fresh ? `<div class="seg-fresh" style="width:${pct(mh.fresh)}%"></div>` : ''}
        ${mh.strengthening ? `<div class="seg-strength" style="width:${pct(mh.strengthening)}%"></div>` : ''}
        ${mh.lockedIn ? `<div class="seg-locked" style="width:${pct(mh.lockedIn)}%"></div>` : ''}
        ${mh.dueForRefresh ? `<div class="seg-due" style="width:${pct(mh.dueForRefresh)}%"></div>` : ''}
      </div>
      <div class="memory-legend">
        <div class="legend-item"><span class="legend-dot seg-fresh"></span>Fresh (1–3d): ${mh.fresh}</div>
        <div class="legend-item"><span class="legend-dot seg-strength"></span>Strengthening (7d): ${mh.strengthening}</div>
        <div class="legend-item"><span class="legend-dot seg-locked"></span>Locked In (21d+): ${mh.lockedIn}</div>
        <div class="legend-item"><span class="legend-dot seg-due"></span>Due for Refresh: ${mh.dueForRefresh}</div>
      </div>
    </section>

    <!-- 4. 14-Day Consistency Strip -->
    <section class="card stack-sm">
      <div class="row-between">
        <span class="eyebrow">14-Day Consistency</span>
        <span class="muted-text">${ov.currentStreak}d streak · ${ov.totalStudyMinutes} min</span>
      </div>
      <div class="dots-strip" aria-label="14-day study consistency">
        ${ov.consistency14.map(d => `
          <div class="day-dot ${d.status === 'studied' ? 'studied' : d.status === 'exam' ? 'exam' : ''} ${d.isToday ? 'today-ring' : ''}" title="${esc(d.dateKey)}"></div>
        `).join('')}
      </div>
      <div class="muted-text" style="font-size:12px;">Teal = Studied · Blue = Exam Survival · Gray = Rest/Idle</div>
    </section>

    <!-- 5. Pace Projection -->
    <section class="card card-compact stack-sm">
      <span class="eyebrow">Pace Projection</span>
      <div style="font-size:14px;">${esc(ov.paceProjection || 'Complete your first 2 chunks to see your pace projection.')}</div>
    </section>
  `;
}

function renderMocks(state) {
  const sorted = [...state.mockTests].sort((a, b) => a.date.localeCompare(b.date));
  const statsList = sorted.map(m => ({ mock: m, stats: calcMockStats(m) }));

  const latest = statsList.length ? statsList[statsList.length - 1].stats.total : null;
  const best = statsList.length ? Math.max(...statsList.map(x => x.stats.total)) : null;
  const avgNeg = statsList.length
    ? Math.round(statsList.reduce((acc, x) => acc + x.stats.negativeLost, 0) / statsList.length)
    : 0;

  const chartSvg = renderMockChart(statsList);

  const listHtml = [...statsList].reverse().map(({ mock, stats }) => `
    <article class="card card-compact stack-sm">
      <div class="row-between">
        <div>
          <div class="card-title">${esc(mock.title)}</div>
          <div class="muted-text">${esc(mock.date)} · ${stats.accuracy}% accuracy</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:18px;font-weight:700;">${stats.total}<span class="muted-text" style="font-size:12px;">/720</span></div>
          <div class="muted-text">-${stats.negativeLost} neg</div>
        </div>
      </div>
      <div class="row-between">
        <div class="muted-text">Bio ${stats.bioScore} · Chem ${stats.chemScore} · Phys ${stats.physScore}</div>
        <div class="meta-row">
          <button class="btn btn-ghost" type="button" data-action="edit-mock" data-id="${esc(mock.id)}" style="min-height:36px;">Edit</button>
          <button class="btn btn-ghost" type="button" data-action="delete-mock" data-id="${esc(mock.id)}" style="min-height:36px;color:var(--danger);">Delete</button>
        </div>
      </div>
    </article>
  `).join('');

  return `
    <section class="card stack-md">
      <div class="row-between">
        <div>
          <span class="eyebrow">Target 350 · Safe 400</span>
          <div style="font-size:28px;font-weight:700;letter-spacing:-0.02em;margin-top:2px;">
            ${latest !== null ? `${latest} / 720` : 'No mocks yet'}
          </div>
          <div class="muted-text">
            ${best !== null ? `Best: ${best} · Avg negative lost: -${avgNeg}` : 'Log your first mock to track progress'}
          </div>
        </div>
      </div>
      <button class="btn btn-primary btn-block" type="button" data-action="open-mock-form">+ Log Mock Score</button>
    </section>

    ${chartSvg ? `<section class="card card-compact">${chartSvg}</section>` : ''}

    <div class="stack-sm">
      ${listHtml}
    </div>
  `;
}

function renderMockChart(statsList) {
  if (statsList.length === 0) return '';
  const w = 320;
  const h = 130;
  const pad = 16;
  const maxVal = 720;

  const yFor = (val) => h - pad - ((Math.max(0, Math.min(maxVal, val)) / maxVal) * (h - pad * 2));
  const y350 = yFor(350);
  const y400 = yFor(400);

  const points = statsList.map((item, idx) => {
    const x = statsList.length === 1
      ? w / 2
      : pad + (idx / (statsList.length - 1)) * (w - pad * 2);
    const y = yFor(item.stats.total);
    return { x, y, total: item.stats.total };
  });

  const poly = points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const dots = points.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="var(--accent)"></circle>`).join('');

  return `
    <div class="eyebrow" style="margin-bottom:6px;">Score Trend</div>
    <svg viewBox="0 0 ${w} ${h}" width="100%" height="130" aria-label="Mock score trend chart">
      <line x1="${pad}" y1="${y400}" x2="${w - pad}" y2="${y400}" stroke="var(--border-strong)" stroke-dasharray="4 4" stroke-width="1"></line>
      <line x1="${pad}" y1="${y350}" x2="${w - pad}" y2="${y350}" stroke="var(--accent)" stroke-dasharray="4 4" stroke-width="1"></line>
      <text x="${pad}" y="${y350 - 4}" fill="var(--muted)" font-size="10">350 Target</text>
      ${points.length > 1 ? `<polyline fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" points="${poly}"></polyline>` : ''}
      ${dots}
    </svg>
  `;
}

/* ==========================================================================
   BOTTOM SHEETS (SETTINGS, TIMER, RECALL FORM, MOCK FORM)
   ========================================================================== */
function openSheet(name, payload = null) {
  ui.activeSheet = name;
  const backdrop = document.getElementById('sheetBackdrop');
  const content = document.getElementById('sheetContent');
  const state = store.getState();

  if (name === 'settings') {
    content.innerHTML = renderSettingsSheet(state);
  } else if (name === 'timer') {
    content.innerHTML = renderTimerSheet();
    updateTimerDOM();
  } else if (name === 'add-recall') {
    content.innerHTML = renderAddRecallSheet();
  } else if (name === 'mock-form') {
    content.innerHTML = renderMockFormSheet(payload);
  } else if (name === 'swap-chapter') {
    content.innerHTML = renderSwapChapterSheet(state, payload);
  }

  backdrop.classList.add('open');
  backdrop.setAttribute('aria-hidden', 'false');
}

function closeSheet() {
  ui.activeSheet = null;
  const backdrop = document.getElementById('sheetBackdrop');
  backdrop.classList.remove('open');
  backdrop.setAttribute('aria-hidden', 'true');
}

function renderSettingsSheet(state) {
  const s = state.settings;
  return `
    <div class="row-between" style="margin-bottom:4px;">
      <h2 style="margin:0;font-size:18px;">Settings &amp; Modes</h2>
      <button class="btn btn-ghost" type="button" data-action="close-sheet">Done</button>
    </div>

    <div class="sheet-section">
      <div class="eyebrow">Study Pace</div>
      <div class="pill-bar">
        ${Object.values(PACE_CONFIG).map(p => `
          <button class="filter-pill ${s.pace === p.id ? 'active' : ''}" type="button" data-action="set-pace" data-val="${p.id}">${esc(p.label)}</button>
        `).join('')}
      </div>
      <div class="muted-text">${esc(PACE_CONFIG[s.pace].shortDesc)}</div>
    </div>

    <div class="sheet-section">
      <div class="eyebrow">Today Focus Style</div>
      <div class="segmented">
        <button class="seg-btn ${s.focusStyle === 'single-chapter' ? 'active' : ''}" type="button" data-action="set-focus" data-val="single-chapter">One Chapter</button>
        <button class="seg-btn ${s.focusStyle === 'mix-subjects' ? 'active' : ''}" type="button" data-action="set-focus" data-val="mix-subjects">Mix Subjects</button>
      </div>
    </div>

    <div class="sheet-section">
      <div class="eyebrow">Roadmap Schedule</div>
      <div class="segmented">
        <button class="seg-btn ${s.scheduleView === 'my-pace' ? 'active' : ''}" type="button" data-action="set-sched" data-val="my-pace">My Pace</button>
        <button class="seg-btn ${s.scheduleView === 'suggested-dates' ? 'active' : ''}" type="button" data-action="set-sched" data-val="suggested-dates">Suggested Dates</button>
      </div>
      <div class="muted-text">My Pace queues your next uncompleted chunks anytime. Suggested Dates maps specific dates on your roadmap.</div>
    </div>

    <div class="sheet-section">
      <div class="row-between">
        <div>
          <div style="font-weight:600;">Exam Week Mode</div>
          <div class="muted-text">Pause new chapters and switch to a 25-min survival revision during college internals or semester exams</div>
        </div>
        <button class="btn ${s.examMode ? 'btn-primary' : 'btn-secondary'}" type="button" data-action="toggle-exam-mode">
          ${s.examMode ? 'ON' : 'OFF'}
        </button>
      </div>
    </div>

    <div class="sheet-section">
      <div class="row-between">
        <div>
          <div style="font-weight:600;">Appearance</div>
          <div class="muted-text">Light or Dark theme</div>
        </div>
        <button class="btn btn-secondary" type="button" data-action="toggle-theme">
          ${s.theme === 'dark' ? 'Dark' : 'Light'}
        </button>
      </div>
    </div>

    <div class="sheet-section">
      <label class="field-label" for="startDateInput">Roadmap Start Date</label>
      <input id="startDateInput" class="input" type="date" value="${esc(s.startDate)}">
    </div>

    <div class="sheet-section">
      <div class="eyebrow">Calendar Export (.ics)</div>
      <div class="row-between" style="gap:8px;">
        <button class="btn btn-secondary" type="button" data-action="export-ics" data-days="30" style="flex:1;">Next 30 Days</button>
        <button class="btn btn-secondary" type="button" data-action="export-ics" data-days="all" style="flex:1;">Full Roadmap</button>
      </div>
    </div>

    <div class="sheet-section">
      <div class="eyebrow">Backup &amp; Restore</div>
      <div class="row-between" style="gap:8px;">
        <button class="btn btn-secondary" type="button" data-action="export-json" style="flex:1;">Export JSON</button>
        <label class="btn btn-secondary" style="flex:1;cursor:pointer;">
          Import JSON
          <input id="importJsonInput" type="file" accept="application/json,.json" class="hidden">
        </label>
      </div>
      <button class="btn btn-danger btn-block" type="button" data-action="reset-all">Reset All Progress</button>
    </div>
  `;
}

function renderSwapChapterSheet(state, subject) {
  const subj = subject || 'Biology';
  const activeId = state.settings.activeChapterIds[subj];
  const chapters = CHAPTERS.filter(c =>
    c.subj === subj && c.chunks.some(k => !state.completedChunks[k.chunkId])
  );
  return `
    <div class="row-between" style="margin-bottom:10px;">
      <h2 style="margin:0;font-size:18px;">Swap ${esc(subj)} Chapter</h2>
      <button class="btn btn-ghost" type="button" data-action="close-sheet">Cancel</button>
    </div>
    <div class="stack-sm">
      ${chapters.map(ch => {
        const done = ch.chunks.filter(k => state.completedChunks[k.chunkId]).length;
        const isAct = ch.id === activeId;
        return `
          <button class="card card-compact row-between" type="button" data-action="pick-swap-chapter" data-subj="${esc(ch.subj)}" data-id="${esc(ch.id)}" style="text-align:left;width:100%;${isAct ? 'border-color:var(--accent);' : ''}">
            <div style="flex:1;min-width:0;">
              <div style="font-weight:600;font-size:14.5px;">${esc(ch.name)}</div>
              <div class="muted-text">${esc(ch.tier)} · ${done}/${ch.chunks.length} chunks</div>
            </div>
            ${isAct ? `<span class="tag tag-bio">Active</span>` : ''}
          </button>
        `;
      }).join('')}
    </div>
  `;
}

function renderTimerSheet() {
  return `
    <div class="row-between">
      <div>
        <span class="eyebrow">Focus Timer</span>
        <div class="card-title">${esc(timerState.label)}</div>
      </div>
      <button class="btn btn-ghost" type="button" data-action="close-sheet">Hide</button>
    </div>
    <div id="timerDigits" class="timer-digits">${formatTimer(getTimerRemainingMs())}</div>
    <div class="row-between" style="gap:8px;">
      <button id="timerToggleBtn" class="btn btn-primary" type="button" data-action="timer-toggle" style="flex:1;">Pause</button>
      <button class="btn btn-secondary" type="button" data-action="timer-reset" style="flex:1;">Reset</button>
    </div>
    <button class="btn btn-secondary btn-block" type="button" data-action="timer-finish" style="margin-top:10px;">Complete &amp; Log Minutes</button>
  `;
}

function renderAddRecallSheet() {
  const pre = ui.prefillRecall || {};
  const subj = pre.subject || 'Biology';
  const chapId = pre.chapterId || '';
  const front = pre.front || '';
  return `
    <div class="row-between" style="margin-bottom:10px;">
      <h2 style="margin:0;font-size:18px;">Log Forgotten Fact</h2>
      <button class="btn btn-ghost" type="button" data-action="close-sheet">Cancel</button>
    </div>
    <form id="addRecallForm" class="stack-md">
      <input type="hidden" id="rcChapterId" value="${esc(chapId)}">
      <div>
        <label class="field-label" for="rcSubject">Subject</label>
        <select id="rcSubject" class="input">
          <option value="Biology" ${subj === 'Biology' ? 'selected' : ''}>Biology</option>
          <option value="Chemistry" ${subj === 'Chemistry' ? 'selected' : ''}>Chemistry</option>
          <option value="Physics" ${subj === 'Physics' ? 'selected' : ''}>Physics</option>
        </select>
      </div>
      <div>
        <label class="field-label" for="rcFront">Question / Prompt</label>
        <input id="rcFront" class="input" type="text" required value="${esc(front)}" placeholder="e.g. Which enzyme class is #4 in EC order?">
      </div>
      <div>
        <label class="field-label" for="rcBack">Answer / Fact</label>
        <textarea id="rcBack" class="input textarea" required placeholder="e.g. Lyases (OTHLIL)"></textarea>
      </div>
      <button class="btn btn-primary btn-block" type="submit">Save Card</button>
    </form>
  `;
}

function renderMockFormSheet(existing = null) {
  const m = existing || {
    id: '',
    date: getLocalDateKey(),
    title: '',
    bioC: 0, bioW: 0,
    chemC: 0, chemW: 0,
    physC: 0, physW: 0
  };
  return `
    <div class="row-between" style="margin-bottom:10px;">
      <h2 style="margin:0;font-size:18px;">${existing ? 'Edit Mock Score' : 'Log Mock Score'}</h2>
      <button class="btn btn-ghost" type="button" data-action="close-sheet">Cancel</button>
    </div>
    <form id="mockForm" class="stack-md">
      <input type="hidden" id="mockId" value="${esc(m.id)}">
      <div class="mock-grid">
        <div>
          <label class="field-label" for="mockTitle">Test Name</label>
          <input id="mockTitle" class="input" type="text" value="${esc(m.title)}" placeholder="Full Mock #1" required>
        </div>
        <div>
          <label class="field-label" for="mockDate">Date</label>
          <input id="mockDate" class="input" type="date" value="${esc(m.date)}" required>
        </div>
      </div>

      <div class="mock-grid">
        <div>
          <label class="field-label" for="bioC">Bio Correct (0–90)</label>
          <input id="bioC" class="input" type="number" inputmode="numeric" min="0" max="90" value="${m.bioC}">
        </div>
        <div>
          <label class="field-label" for="bioW">Bio Wrong</label>
          <input id="bioW" class="input" type="number" inputmode="numeric" min="0" max="90" value="${m.bioW}">
        </div>
      </div>

      <div class="mock-grid">
        <div>
          <label class="field-label" for="chemC">Chem Correct (0–45)</label>
          <input id="chemC" class="input" type="number" inputmode="numeric" min="0" max="45" value="${m.chemC}">
        </div>
        <div>
          <label class="field-label" for="chemW">Chem Wrong</label>
          <input id="chemW" class="input" type="number" inputmode="numeric" min="0" max="45" value="${m.chemW}">
        </div>
      </div>

      <div class="mock-grid">
        <div>
          <label class="field-label" for="physC">Phys Correct (0–45)</label>
          <input id="physC" class="input" type="number" inputmode="numeric" min="0" max="45" value="${m.physC}">
        </div>
        <div>
          <label class="field-label" for="physW">Phys Wrong</label>
          <input id="physW" class="input" type="number" inputmode="numeric" min="0" max="45" value="${m.physW}">
        </div>
      </div>

      <button class="btn btn-primary btn-block" type="submit">Save Mock Score</button>
    </form>
  `;
}

/* ==========================================================================
   RFC 5545 .ICS CALENDAR EXPORT (CRLF \r\n line endings)
   ========================================================================== */
function exportICS(limitDays) {
  const state = store.getState();
  const todayKey = getLocalDateKey();
  const weeks = getRoadmapWeeks(state, todayKey);
  const allDays = weeks.flatMap(w => w.days).filter(d => d.dateKey >= todayKey);
  const targetDays = limitDays === '30' ? allDays.slice(0, 30) : allDays;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NEET2027//StudyPlanner//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH'
  ];

  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  for (const day of targetDays) {
    if (day.isRestDay) continue;
    const chunks = day.chunks;
    if (!day.isSunday && chunks.length === 0) continue;

    const ymd = day.dateKey.replace(/-/g, '');
    const summary = day.isSunday
      ? 'NEET 2027: Weekly Recall & Catch-up'
      : `NEET 2027: ${chunks.map(c => c.chapName).slice(0, 2).join(' + ')}`;
    const desc = day.isSunday
      ? 'Review chunks completed this week.'
      : chunks.map(c => `${c.chapName} - ${c.title} (${c.pgs})`).join('\\n');

    lines.push(
      'BEGIN:VEVENT',
      `UID:neet27-${ymd}@neetprep.local`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${ymd}T190000`,
      `DTEND:${ymd}T200000`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${desc}`,
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR', '');
  const icsContent = lines.join('\r\n');
  downloadFile(icsContent, `neet-2027-${limitDays === '30' ? '30d' : 'full'}.ics`, 'text/calendar;charset=utf-8');
  showToast('Calendar (.ics) downloaded', false);
}

function downloadFile(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* ==========================================================================
   MASTER RENDER & EVENT DELEGATION
   ========================================================================== */
function render() {
  const state = store.getState();
  syncChrome(state);

  const main = document.getElementById('mainContent');
  if (ui.activeTab === 'today') main.innerHTML = renderToday(state);
  else if (ui.activeTab === 'plan') main.innerHTML = renderPlan(state);
  else if (ui.activeTab === 'recall') main.innerHTML = renderRecall(state);
  else if (ui.activeTab === 'progress') main.innerHTML = renderProgress(state);
}

store.subscribe((_state, undoPayload) => {
  render();
  if (ui.activeSheet === 'settings') {
    document.getElementById('sheetContent').innerHTML = renderSettingsSheet(store.getState());
  }
  if (undoPayload && undoPayload.message) {
    showToast(undoPayload.message, Boolean(store._undoAction));
  }
});

// Bottom Navigation
document.querySelector('.bottom-nav').addEventListener('click', (e) => {
  const btn = e.target.closest('.nav-tab');
  if (!btn) return;
  ui.activeTab = btn.dataset.tab;
  ui.recallPracticeMode = null;
  render();
});

// Top Bar Settings Button
document.getElementById('openSettingsBtn').addEventListener('click', () => openSheet('settings'));

// Toast Undo
document.getElementById('toastUndoBtn').addEventListener('click', () => {
  if (store.undoLast()) {
    document.getElementById('toast').classList.remove('show');
  }
});

// Backdrop click closes sheet
document.getElementById('sheetBackdrop').addEventListener('click', (e) => {
  if (e.target.id === 'sheetBackdrop') closeSheet();
});

// Delegated clicks for Main & Sheet
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;

  switch (action) {
    case 'toggle-chunk':
      store.toggleChunk(target.dataset.chunkId, target.dataset.slot || 'syllabus', target.dataset.date || getLocalDateKey());
      break;
    case 'toggle-task':
      store.toggleCustomTask(target.dataset.id);
      break;
    case 'delete-task':
      store.deleteCustomTask(target.dataset.id);
      break;
    case 'toggle-exam-survival':
      store.toggleExamSurvivalDone(getLocalDateKey());
      break;
    case 'start-timer':
      startTimer(target.dataset.label || 'Study Session', Number(target.dataset.mins) || 50);
      break;
    case 'timer-toggle':
      toggleTimerPause();
      break;
    case 'timer-reset':
      resetTimer();
      break;
    case 'timer-finish':
      finishTimerAndLog();
      break;
    case 'go-recall-review':
      ui.activeTab = 'recall';
      ui.recallPracticeMode = null;
      ui.recallFlipped = false;
      render();
      break;
    case 'quick-capture-fact':
      ui.prefillRecall = {
        subject: target.dataset.subj || 'Biology',
        chapterId: target.dataset.chapId || '',
        front: target.dataset.title ? `${target.dataset.title}: ` : ''
      };
      openSheet('add-recall');
      break;
    case 'chunk-recall-ok':
      store.reviewChunkRecall(target.dataset.chunkId, true, getLocalDateKey());
      break;
    case 'chunk-recall-hazy':
      store.reviewChunkRecall(target.dataset.chunkId, false, getLocalDateKey());
      break;
    case 'toggle-upcoming-chunks':
      ui.recallShowUpcoming = !ui.recallShowUpcoming;
      render();
      break;
    case 'filter-recall-subj':
      ui.recallSubjectFilter = target.dataset.subj;
      render();
      break;
    case 'toggle-reveal-card': {
      const id = target.dataset.id;
      if (ui.revealedCardIds.has(id)) ui.revealedCardIds.delete(id);
      else ui.revealedCardIds.add(id);
      render();
      break;
    }
    case 'start-practice':
      ui.recallPracticeMode = target.dataset.mode || 'due';
      ui.recallPracticeIndex = 0;
      ui.recallFlipped = false;
      render();
      break;
    case 'exit-practice':
      ui.recallPracticeMode = null;
      ui.recallFlipped = false;
      render();
      break;
    case 'progress-sub':
      ui.progressSubView = target.dataset.sub;
      render();
      break;
    case 'plan-sub':
      ui.planSubView = target.dataset.sub;
      render();
      break;
    case 'filter-subj':
      ui.chapterSubject = target.dataset.subj;
      render();
      break;
    case 'toggle-tier1':
      ui.chapterTier1Only = !ui.chapterTier1Only;
      render();
      break;
    case 'toggle-chapter': {
      const id = target.dataset.id;
      if (ui.expandedChapters.has(id)) ui.expandedChapters.delete(id);
      else ui.expandedChapters.add(id);
      render();
      break;
    }
    case 'set-active-chapter':
      store.setActiveChapter(target.dataset.subj, target.dataset.id);
      break;
    case 'week-prev':
      ui.roadmapWeekIndex = Math.max(0, (ui.roadmapWeekIndex || 0) - 1);
      render();
      break;
    case 'week-next':
      ui.roadmapWeekIndex = (ui.roadmapWeekIndex || 0) + 1;
      render();
      break;
    case 'week-today': {
      const todayKey = getLocalDateKey();
      const weeks = getRoadmapWeeks(store.getState(), todayKey);
      const idx = weeks.findIndex(w => w.days.some(d => d.dateKey === todayKey));
      ui.roadmapWeekIndex = idx >= 0 ? idx : 0;
      render();
      break;
    }
    case 'shift-roadmap':
      store.shiftRoadmapFromToday(getLocalDateKey());
      break;
    case 'toggle-rest-day':
      store.toggleRestDay(target.dataset.date);
      break;
    case 'open-add-recall':
      ui.prefillRecall = null;
      openSheet('add-recall');
      break;
    case 'load-starter-cards':
      store.loadStarterRecallCards(getLocalDateKey());
      break;
    case 'flip-card':
      ui.recallFlipped = true;
      render();
      break;
    case 'review-card':
      ui.recallFlipped = false;
      store.reviewRecallCard(target.dataset.id, target.dataset.ok === '1', getLocalDateKey());
      if (ui.recallPracticeMode === 'all') {
        ui.recallPracticeIndex++;
      }
      break;
    case 'delete-card':
      store.deleteRecallCard(target.dataset.id);
      break;
    case 'open-mock-form':
      openSheet('mock-form');
      break;
    case 'edit-mock': {
      const found = store.getState().mockTests.find(m => m.id === target.dataset.id);
      if (found) openSheet('mock-form', found);
      break;
    }
    case 'delete-mock':
      store.deleteMockTest(target.dataset.id);
      break;
    case 'open-settings':
      openSheet('settings');
      break;
    case 'open-swap-chapter':
      openSheet('swap-chapter', target.dataset.subj || 'Biology');
      break;
    case 'pick-swap-chapter':
      store.setActiveChapter(target.dataset.subj, target.dataset.id);
      closeSheet();
      break;
    case 'close-sheet':
      closeSheet();
      break;
    case 'set-pace':
      store.updateSettings({ pace: target.dataset.val });
      break;
    case 'set-focus':
      store.updateSettings({ focusStyle: target.dataset.val });
      break;
    case 'set-sched':
      store.updateSettings({ scheduleView: target.dataset.val });
      break;
    case 'toggle-exam-mode':
      store.updateSettings({ examMode: !store.getState().settings.examMode });
      break;
    case 'toggle-theme':
      store.updateSettings({ theme: store.getState().settings.theme === 'dark' ? 'light' : 'dark' });
      break;
    case 'export-ics':
      exportICS(target.dataset.days);
      break;
    case 'export-json':
      downloadFile(store.exportJSON(), `neet-2027-backup-${getLocalDateKey()}.json`, 'application/json');
      showToast('JSON backup exported', false);
      break;
    case 'reset-all':
      if (confirm('Reset all NEET 2027 progress, recall cards, and mock scores?')) {
        store.resetAll();
        closeSheet();
      }
      break;
  }
});

// Form submissions & Inputs
document.addEventListener('submit', (e) => {
  if (e.target.id === 'quickTaskForm') {
    e.preventDefault();
    const input = document.getElementById('quickTaskInput');
    if (input.value.trim()) {
      store.addCustomTask(input.value, getLocalDateKey());
      input.value = '';
    }
  } else if (e.target.id === 'addRecallForm') {
    e.preventDefault();
    store.addRecallCard({
      subject: document.getElementById('rcSubject').value,
      chapterId: document.getElementById('rcChapterId')?.value || null,
      front: document.getElementById('rcFront').value,
      back: document.getElementById('rcBack').value
    }, getLocalDateKey());
    ui.prefillRecall = null;
    closeSheet();
  } else if (e.target.id === 'mockForm') {
    e.preventDefault();
    store.saveMockTest({
      id: document.getElementById('mockId').value || null,
      title: document.getElementById('mockTitle').value,
      date: document.getElementById('mockDate').value,
      bioC: document.getElementById('bioC').value,
      bioW: document.getElementById('bioW').value,
      chemC: document.getElementById('chemC').value,
      chemW: document.getElementById('chemW').value,
      physC: document.getElementById('physC').value,
      physW: document.getElementById('physW').value
    });
    closeSheet();
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'chapterSearchInput') {
    const pos = e.target.selectionStart;
    ui.chapterSearch = e.target.value;
    render();
    const nextInput = document.getElementById('chapterSearchInput');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(pos, pos);
    }
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'startDateInput' && e.target.value) {
    store.updateSettings({ startDate: e.target.value });
  } else if (e.target.id === 'importJsonInput' && e.target.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        store.importJSON(String(reader.result));
        closeSheet();
      } catch {
        showToast('Invalid JSON backup file', false);
      }
    };
    reader.readAsText(e.target.files[0]);
  }
});

// Register Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Initial render
render();
