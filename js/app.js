// Engineering Lab v2.0 — Core SPA, SRS Spaced Repetition, Flashcards, Focus Timer, Radar & Calculators

(() => {
  const STORAGE_KEY = 'felix-engineering-lab-v2';
  const LEGACY_KEY = 'felix-engineering-lab-v1';

  const lessons = window.EL_LESSONS || [];
  const groups = window.EL_GROUPS || [];
  const priority = window.EL_PRIORITY || [];
  const weeks = window.EL_WEEKS || [];
  const english = window.EL_ENGLISH || [];
  const extra = window.EL_EXTRA || {};
  const checklistItems = window.EL_CHECKLIST_ITEMS || [];
  const noteTemplates = window.EL_NOTE_TEMPLATES || {};
  const projects = window.EL_PROJECTS || [];
  const resourcesList = window.EL_RESOURCES || [];
  const calcs = window.EL_CALCS || [];

  const BASELINE_SKILLS = {
    '電路/電子': 7, '類比/數位': 5, 'Power': 5, 'SI/PI': 5, 'PCB': 5,
    '量測': 8, 'Debug': 6, 'EMI/EMC': 6, '介面': 6, 'Datasheet': 6
  };

  const MASTERY_LABELS = ['未開始', '學習中', '已理解', '已精熟'];

  function defaults() {
    return {
      version: 2,
      updatedAt: new Date().toISOString(),
      done: {},
      mastery: {},
      checklist: {},
      srs: {},
      notes: {},
      videos: {},
      bookmarks: {},
      quiz: {},
      meta: {},
      sessions: [],
      skills: {
        baselineDate: '2026-11-24',
        baseline: { ...BASELINE_SKILLS },
        current: { ...BASELINE_SKILLS },
        updatedAt: '2026-11-24'
      },
      weeklyGoalHours: 10,
      last: 'L16',
      theme: 'light',
      custom: [],
      interviewPlans: [],
      interviewLogs: [],
      weaknessDb: {},
      devices: {}
    };
  }

  let storageOK = true;
  let state = defaults();

  function loadInitialState() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        // Auto-migrate from ChatGPT v1 if present on same origin
        const legacy = localStorage.getItem(LEGACY_KEY);
        if (legacy) {
          const old = JSON.parse(legacy);
          state = { ...defaults(), ...old, version: 2 };
          for (const [id, ok] of Object.entries(state.done || {})) {
            if (ok && !state.mastery[id]) state.mastery[id] = 2;
          }
        }
      } else {
        const parsed = JSON.parse(raw);
        state = {
          ...defaults(),
          ...parsed,
          skills: { ...defaults().skills, ...(parsed.skills || {}) }
        };
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      storageOK = false;
    }
  }

  loadInitialState();

  // Navigation & UI transient state
  let page = 'home';
  let current = state.last || 'L16';
  let search = '';
  let filter = 'all';
  let statusFilter = 'all';
  let quizSession = null;
  let flashSession = null;

  // Focus Timer state
  const TIMER_PRESETS = {
    pomo25: { label: '番茄 25 分', seconds: 25 * 60 },
    deep50: { label: '深度 50 分', seconds: 50 * 60 },
    full120: { label: '2h 完整訓練', seconds: 120 * 60 }
  };
  let timer = {
    preset: 'pomo25',
    remaining: 25 * 60,
    elapsed: 0,
    running: false,
    intervalId: null,
    lessonId: current
  };

  // Helpers
  const all = () => [...lessons, ...(state.custom || [])];
  const get = id => all().find(x => x.id === id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const todayStr = (offsetDays = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  let toastTimer;
  function notify(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.style.display = 'none'; }, 3000);
  }

  function touchItem(id) {
    if (!state.meta) state.meta = {};
    state.meta[id] = new Date().toISOString();
  }

  function save({ skipSync = false } = {}) {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      storageOK = false;
      notify('此瀏覽器無法寫入本機儲存，請使用雲端同步或備份 JSON。');
    }
    updateChrome();
    if (!skipSync && window.ELSync) {
      window.ELSync.schedulePush(() => state, applyMergedState);
    }
  }
  window._getAppState = () => state;
  window._commitAppState = () => save();
  window._notify = notify;

  function applyMergedState(merged) {
    state = { ...defaults(), ...merged, skills: { ...defaults().skills, ...(merged.skills || {}) } };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
    render();
  }

  // Metrics & SRS
  function masteryOf(id) {
    if (typeof state.mastery?.[id] === 'number') return state.mastery[id];
    return state.done?.[id] ? 2 : 0;
  }

  function doneCount() {
    return all().filter(x => masteryOf(x.id) >= 2).length;
  }

  function masteredCount() {
    return all().filter(x => masteryOf(x.id) === 3).length;
  }

  function mistakes() {
    return all().filter(x => state.quiz?.[x.id]?.wrong);
  }

  function dueReviews() {
    const today = todayStr();
    return all().filter(x => {
      const s = state.srs?.[x.id];
      return s && s.due && s.due <= today;
    }).sort((a, b) => (state.srs[a.id].due || '').localeCompare(state.srs[b.id].due || ''));
  }

  function ensureSRS(id) {
    if (!state.srs) state.srs = {};
    if (!state.srs[id]) {
      state.srs[id] = { interval: 1, ease: 2.5, reps: 0, due: todayStr(1), lastReview: new Date().toISOString() };
    }
  }

  function rateSRS(id, quality) {
    // quality: 1=重來, 2=困難, 3=熟悉, 4=秒答
    if (!state.srs) state.srs = {};
    const cur = state.srs[id] || { interval: 0, ease: 2.5, reps: 0 };
    let { interval, ease, reps } = cur;

    if (quality === 1) {
      reps = 0;
      interval = 1;
      ease = Math.max(1.3, ease - 0.2);
    } else {
      reps += 1;
      if (reps === 1) interval = quality === 2 ? 1 : quality === 3 ? 2 : 4;
      else if (reps === 2) interval = quality === 2 ? 3 : quality === 3 ? 6 : 9;
      else {
        const mult = quality === 2 ? 1.2 : quality === 3 ? ease : ease * 1.3;
        interval = Math.max(interval + 1, Math.round(interval * mult));
      }
      if (quality === 2) ease = Math.max(1.3, ease - 0.12);
      if (quality === 4) ease = Math.min(3.0, ease + 0.12);
    }

    interval = Math.min(90, interval);
    state.srs[id] = {
      interval,
      ease: Number(ease.toFixed(2)),
      reps,
      due: todayStr(interval),
      lastReview: new Date().toISOString()
    };

    if (quality >= 3 && masteryOf(id) < 2) {
      state.mastery[id] = 2;
      state.done[id] = true;
      touchItem(id);
    } else if (quality === 4 && reps >= 3) {
      state.mastery[id] = 3;
      state.done[id] = true;
      touchItem(id);
    }
    save();
    return interval;
  }

  function weeklyStudyMinutes() {
    const now = new Date();
    const day = now.getDay(); // 0=Sun..6=Sat
    const diffToMon = (day === 0 ? 6 : day - 1);
    const mon = new Date(now);
    mon.setDate(now.getDate() - diffToMon);
    const monStr = `${mon.getFullYear()}-${String(mon.getMonth() + 1).padStart(2, '0')}-${String(mon.getDate()).padStart(2, '0')}`;
    return (state.sessions || [])
      .filter(s => (s.date || '') >= monStr)
      .reduce((sum, s) => sum + (Number(s.min) || 0), 0);
  }

  function studyStreakDays() {
    const dates = new Set((state.sessions || []).map(s => s.date).filter(Boolean));
    for (const q of Object.values(state.quiz || {})) {
      if (q.date) dates.add(q.date.slice(0, 10));
    }
    for (const s of Object.values(state.srs || {})) {
      if (s.lastReview) dates.add(s.lastReview.slice(0, 10));
    }
    let streak = 0;
    let offset = dates.has(todayStr(0)) ? 0 : -1;
    while (dates.has(todayStr(offset))) {
      streak++;
      offset--;
    }
    return streak;
  }

  function logStudyMinutes(minutes, lessonId) {
    const min = Math.max(1, Math.round(minutes));
    if (!Array.isArray(state.sessions)) state.sessions = [];
    state.sessions.push({
      id: 'S' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      date: todayStr(),
      min,
      lesson: lessonId || current
    });
    save();
    notify(`已記錄 ${min} 分鐘學習時數（${lessonId || current}）`);
  }

  // Focus Timer Controls
  function formatClock(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateTimerUI() {
    const pill = document.getElementById('top-timer-pill');
    if (pill) {
      if (timer.running || timer.elapsed > 0) {
        pill.classList.remove('hidden');
        pill.textContent = `⏱ ${formatClock(timer.remaining)} · ${timer.lessonId}`;
      } else {
        pill.classList.add('hidden');
      }
    }
    const digits = document.getElementById('lesson-timer-digits');
    if (digits) digits.textContent = formatClock(timer.remaining);
    const btn = document.getElementById('lesson-timer-toggle');
    if (btn) btn.textContent = timer.running ? '暫停' : '開始計時';
    const phase = document.getElementById('lesson-timer-phase');
    if (phase && timer.preset === 'full120') {
      const m = Math.floor(timer.elapsed / 60);
      const stage = m < 25 ? '階段 1/5：核心理論 (0–25m)'
        : m < 50 ? '階段 2/5：公式推導 (25–50m)'
        : m < 85 ? '階段 3/5：案例與仿真 (50–85m)'
        : m < 105 ? '階段 4/5：測驗與面試口說 (85–105m)'
        : '階段 5/5：整理筆記與驗收 (105–120m)';
      phase.textContent = stage;
    }
  }

  window.setTimerPreset = function (presetKey) {
    if (!TIMER_PRESETS[presetKey]) return;
    stopTimerInterval();
    timer.preset = presetKey;
    timer.remaining = TIMER_PRESETS[presetKey].seconds;
    timer.elapsed = 0;
    timer.lessonId = current;
    render();
  };

  function stopTimerInterval() {
    if (timer.intervalId) {
      clearInterval(timer.intervalId);
      timer.intervalId = null;
    }
    timer.running = false;
  }

  window.toggleTimer = function () {
    if (timer.running) {
      stopTimerInterval();
      updateTimerUI();
      return;
    }
    timer.lessonId = current;
    timer.running = true;
    timer.intervalId = setInterval(() => {
      if (timer.remaining > 0) {
        timer.remaining--;
        timer.elapsed++;
        updateTimerUI();
      } else {
        stopTimerInterval();
        const mins = Math.max(1, Math.round(timer.elapsed / 60));
        timer.elapsed = 0;
        timer.remaining = TIMER_PRESETS[timer.preset].seconds;
        logStudyMinutes(mins, timer.lessonId);
        updateTimerUI();
        render();
      }
    }, 1000);
    updateTimerUI();
  };

  window.finishAndLogTimer = function () {
    const mins = Math.round(timer.elapsed / 60);
    stopTimerInterval();
    timer.elapsed = 0;
    timer.remaining = TIMER_PRESETS[timer.preset].seconds;
    if (mins >= 1) {
      logStudyMinutes(mins, timer.lessonId);
    } else {
      notify('計時已重設（未滿 1 分鐘不記錄）');
    }
    updateTimerUI();
    render();
  };

  window.openTimerBar = function () {
    if (timer.lessonId) openLesson(timer.lessonId);
  };

  // Sync Status UI
  window.onSyncStatusChange = function (st, msg) {
    const dot = document.getElementById('sync-dot');
    const lbl = document.getElementById('sync-label');
    const sub = document.getElementById('sync-sub');
    const mBtn = document.getElementById('m-sync-btn');
    const tBtn = document.getElementById('top-sync-btn');
    const cfg = window.ELSync?.loadCfg() || {};

    if (dot) dot.className = 'sync-dot ' + (st === 'ok' ? 'ok' : st === 'syncing' ? 'syncing' : st === 'error' ? 'err' : '');
    if (lbl) {
      lbl.textContent = !cfg.token ? '僅本機儲存'
        : st === 'syncing' ? '同步中…'
        : st === 'error' ? '同步異常'
        : st === 'offline' ? '離線待同步'
        : 'GitHub 雲端同步';
    }
    if (sub) {
      if (!cfg.token) sub.textContent = '點擊設定跨裝置同步';
      else if (st === 'error') sub.textContent = msg || '請檢查 Token';
      else if (cfg.lastSync) {
        const d = new Date(cfg.lastSync);
        sub.textContent = `上次同步 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      } else sub.textContent = '已連結，等待首次同步';
    }
    if (mBtn) mBtn.textContent = st === 'syncing' ? '↻' : st === 'ok' ? '☁✓' : st === 'error' ? '☁!' : '☁';
    if (tBtn) tBtn.textContent = st === 'syncing' ? '↻ 同步中…' : st === 'ok' ? '☁ 已同步' : '☁ 同步';
  };

  window.handleQuickSync = async function () {
    if (!window.ELSync?.isConfigured()) {
      go('settings');
      notify('請先在下方貼上 GitHub Gist Token 以啟用跨裝置同步');
      return;
    }
    try {
      const r = await window.ELSync.syncNow(() => state, applyMergedState);
      if (r.ok) notify(r.created ? '已建立私有雲端 Gist 並完成首次同步！' : '雲端資料同步完成！');
    } catch (e) {
      notify('同步失敗：' + (e.message || '請檢查網路與 Token'));
    }
  };

  // Sidebar & Mobile Nav Chrome
  const navs = [
    ['home', '學習總覽'],
    ['library', '全部教材'],
    ['plan', '12 週計畫'],
    ['quiz', '複習與測驗'],
    ['interview', '企業面試與弱點'],
    ['tools', '工程計算器'],
    ['resources', '實作與資源'],
    ['settings', '同步與筆記']
  ];

  const mobileTabs = [
    ['home', '總覽', '⌂'],
    ['library', '教材', '▤'],
    ['interview', '面試', '🎯'],
    ['quiz', '複習', '↻'],
    ['settings', '同步', '☁']
  ];

  function updateChrome() {
    const total = all().length;
    const done = doneCount();
    const pct = Math.round((done / total) * 100);
    const weekHrs = Number((weeklyStudyMinutes() / 60).toFixed(1));
    const goal = Number(state.weeklyGoalHours || 10);
    const weekPct = Math.min(100, Math.round((weekHrs / goal) * 100));
    const due = dueReviews().length;

    const elPct = document.getElementById('sidepct');
    if (elPct) elPct.textContent = pct + '%';
    const elBar = document.getElementById('sidebarbar');
    if (elBar) elBar.style.width = pct + '%';
    const elCnt = document.getElementById('sidecount');
    if (elCnt) elCnt.textContent = `${done} / ${total}（精熟 ${masteredCount()}）`;
    const elStreak = document.getElementById('side-streak');
    if (elStreak) elStreak.textContent = `${studyStreakDays()} 天連續`;
    const elWh = document.getElementById('side-week-hrs');
    if (elWh) elWh.textContent = `${weekHrs} / ${goal}h`;
    const elWb = document.getElementById('side-week-bar');
    if (elWb) elWb.style.width = weekPct + '%';

    const themeBtn = document.getElementById('theme');
    if (themeBtn) themeBtn.textContent = state.theme === 'dark' ? '☀ 淺色模式' : '☾ 深色模式';
    const mTheme = document.getElementById('m-theme-btn');
    if (mTheme) mTheme.textContent = state.theme === 'dark' ? '☀' : '☾';
    document.documentElement.classList.toggle('dark', state.theme === 'dark');

    const navEl = document.getElementById('nav');
    const weakCnt = window.ELInterview ? window.ELInterview.getWeaknessSummary(state).totalWeakItems : 0;
    if (navEl) {
      navEl.innerHTML = navs.map(([id, label]) => {
        const isActive = page === id || (page === 'lesson' && id === 'library');
        let badge = '';
        if (id === 'library') badge = `<span class="badge">${total}</span>`;
        else if (id === 'quiz' && (due > 0 || mistakes().length > 0)) {
          badge = `<span class="badge alert">${due + mistakes().length}</span>`;
        } else if (id === 'interview' && weakCnt > 0) {
          badge = `<span class="badge alert">弱點 ${weakCnt}</span>`;
        }
        return `<button class="${isActive ? 'active' : ''}" onclick="go('${id}')"><span>${label}</span>${badge}</button>`;
      }).join('');
    }

    const bnEl = document.getElementById('bottom-nav');
    if (bnEl) {
      bnEl.innerHTML = mobileTabs.map(([id, label, ic]) => {
        const isActive = page === id || (page === 'lesson' && id === 'library') ||
          (['plan', 'tools', 'resources'].includes(page) && id === 'home');
        const dot = id === 'quiz' && due > 0 ? `<span class="bn-dot">${due}</span>`
          : id === 'interview' && weakCnt > 0 ? `<span class="bn-dot">${weakCnt}</span>` : '';
        return `<button class="${isActive ? 'active' : ''}" onclick="go('${id}')"><span class="bn-ic">${ic}</span><span>${label}</span>${dot}</button>`;
      }).join('');
    }

    const st = window.ELSync?.getStatus() || { status: 'idle', statusMsg: '' };
    window.onSyncStatusChange(st.status, st.statusMsg);
    updateTimerUI();
  }

  // Routing
  window.go = function (p, pushHash = true) {
    if (page === 'quiz' && p !== 'quiz') { quizSession = null; flashSession = null; }
    page = p;
    if (pushHash) {
      const targetHash = p === 'lesson' ? `#lesson/${current}` : `#${p}`;
      if (window.location.hash !== targetHash) history.pushState(null, '', targetHash);
    }
    render();
    window.scrollTo(0, 0);
  };

  window.openLesson = function (id) {
    if (!get(id)) return;
    current = id;
    state.last = id;
    if (masteryOf(id) === 0) {
      state.mastery[id] = 1;
      touchItem(id);
    }
    save();
    go('lesson');
  };

  window.toggleTheme = function () {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    save();
  };

  window.bookmark = function (id) {
    state.bookmarks[id] = !state.bookmarks[id];
    touchItem(id);
    save();
    render();
    notify(state.bookmarks[id] ? '已加入收藏 ★' : '已移除收藏');
  };

  window.setMastery = function (id, level) {
    state.mastery[id] = level;
    if (level >= 2) {
      state.done[id] = true;
      ensureSRS(id);
    } else {
      delete state.done[id];
    }
    touchItem(id);
    save();
    render();
    notify(`${id} 狀態已設為「${MASTERY_LABELS[level]}」`);
  };

  window.toggleChecklist = function (id, idx) {
    if (!state.checklist) state.checklist = {};
    const arr = Array.isArray(state.checklist[id]) ? [...state.checklist[id]] : [false, false, false, false, false];
    arr[idx] = !arr[idx];
    state.checklist[id] = arr;
    const checkedCnt = arr.filter(Boolean).length;
    if (checkedCnt === 5 && masteryOf(id) < 3) {
      state.mastery[id] = 3;
      state.done[id] = true;
      ensureSRS(id);
      notify(`${id} 通過全部 5 項驗收！已自動晉升「已精熟」`);
    }
    touchItem(id);
    save();
    render();
  };

  window.insertTemplate = function (id, key) {
    const tpl = noteTemplates[key];
    if (!tpl) return;
    const cur = state.notes[id] || '';
    state.notes[id] = cur ? cur + '\n\n' + tpl : tpl;
    touchItem(id);
    save();
    render();
  };

  // UI Building Blocks
  function masteryTag(id) {
    const m = masteryOf(id);
    if (m === 3) return '<span class="tag ok">✓ 精熟</span>';
    if (m === 2) return '<span class="tag">已理解</span>';
    if (m === 1) return '<span class="tag warn">學習中</span>';
    return priority.includes(id) ? '<span class="pill">面試優先</span>' : '<span class="muted" style="font-size:12px">未開始</span>';
  }

  function row(x) {
    if (!x) return '';
    const due = state.srs?.[x.id]?.due && state.srs[x.id].due <= todayStr();
    return `<button class="lessonrow" onclick="openLesson('${x.id}')">
      <span class="id">${esc(x.id)}</span>
      <span class="lt">${esc(x.title)}${state.bookmarks[x.id] ? ' ★' : ''}<small>${esc(x.en)}</small></span>
      <span class="badges">${due ? '<span class="tag warn">待複習</span>' : ''}${masteryTag(x.id)}</span>
    </button>`;
  }

  function refs(ids) {
    return ids.split(' ').map(id => {
      const item = get(id);
      if (!item) return '';
      const cls = masteryOf(id) >= 2 ? 'active' : '';
      return `<button class="sm ${cls}" onclick="openLesson('${id}')">${id}</button>`;
    }).join(' ');
  }

  function section(title, body) {
    return `<section class="card"><h3>${title}</h3>${body}</section>`;
  }

  function stat(n, label, sub) {
    return `<div class="card stat"><div class="muted">${label}</div><strong>${n}</strong><div class="muted">${sub}</div></div>`;
  }

  // Interactive SVG Radar Chart
  function renderRadarSVG() {
    const keys = Object.keys(BASELINE_SKILLS);
    const base = state.skills?.baseline || BASELINE_SKILLS;
    const cur = state.skills?.current || BASELINE_SKILLS;
    const N = keys.length;
    const cx = 175, cy = 165, R = 112;

    const pt = (i, val) => {
      const ang = -Math.PI / 2 + (2 * Math.PI * i) / N;
      const r = (Math.max(0, Math.min(10, val)) / 10) * R;
      return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
    };

    const rings = [2, 4, 6, 8, 10].map(v => {
      const pts = keys.map((_, i) => pt(i, v).map(n => n.toFixed(1)).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="currentColor" opacity="0.14" stroke-width="1"/>`;
    }).join('');

    const axes = keys.map((k, i) => {
      const [x2, y2] = pt(i, 10);
      const [lx, ly] = pt(i, 12.1);
      return `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="currentColor" opacity="0.14"/>
              <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" fill="currentColor" font-size="10.5" text-anchor="middle">${esc(k)}</text>`;
    }).join('');

    const basePts = keys.map((k, i) => pt(i, base[k] ?? 5).map(n => n.toFixed(1)).join(',')).join(' ');
    const curPts = keys.map((k, i) => pt(i, cur[k] ?? 5).map(n => n.toFixed(1)).join(',')).join(' ');

    return `<div class="radar-wrap">
      <svg class="radar-svg" viewBox="0 0 350 330" role="img" aria-label="10 大工程領域能力雷達圖">
        ${rings}${axes}
        <polygon points="${basePts}" fill="#94a3b8" fill-opacity="0.15" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="4 3"/>
        <polygon points="${curPts}" fill="#0b727a" fill-opacity="0.24" stroke="#2dd4bf" stroke-width="2.5"/>
      </svg>
      <div class="radar-legend">
        <span><i style="background:#94a3b8"></i>基準 (${esc(state.skills?.baselineDate || '2026-11-24')})</span>
        <span><i style="background:#2dd4bf"></i>目前 (${esc(state.skills?.updatedAt || '2026-11-24')})</span>
      </div>
    </div>`;
  }

  window.openSkillModal = function () {
    const cur = state.skills?.current || BASELINE_SKILLS;
    document.getElementById('skill-form').innerHTML = Object.keys(BASELINE_SKILLS).map(k => `
      <div class="barline" style="grid-template-columns:105px 1fr 42px">
        <span>${esc(k)}</span>
        <input type="range" min="1" max="10" step="1" value="${cur[k] ?? 5}" data-skill="${esc(k)}" oninput="this.nextElementSibling.textContent=this.value+'/10'">
        <b>${cur[k] ?? 5}/10</b>
      </div>`).join('');
    document.getElementById('skill-modal').classList.remove('hidden');
  };

  window.closeSkillModal = function () {
    document.getElementById('skill-modal').classList.add('hidden');
  };

  window.saveSkillModal = function () {
    const inputs = document.querySelectorAll('#skill-form input[data-skill]');
    const next = { ...(state.skills?.current || BASELINE_SKILLS) };
    inputs.forEach(el => { next[el.dataset.skill] = Number(el.value); });
    state.skills = {
      baselineDate: state.skills?.baselineDate || '2026-11-24',
      baseline: state.skills?.baseline || { ...BASELINE_SKILLS },
      current: next,
      updatedAt: todayStr()
    };
    save();
    closeSkillModal();
    render();
    notify('已更新能力雷達自評');
  };

  // Views
  function home() {
    const next = get(state.last) || get('L16');
    const due = dueReviews();
    const answered = Object.values(state.quiz || {}).filter(x => x.answered).length;
    const correct = Object.values(state.quiz || {}).filter(x => x.answered && x.lastCorrect).length;
    const weekHrs = Number((weeklyStudyMinutes() / 60).toFixed(1));
    const goal = Number(state.weeklyGoalHours || 10);
    const syncOn = window.ELSync?.isConfigured();
    const weak = window.ELInterview ? window.ELInterview.getWeaknessSummary(state) : { totalWeakItems: 0, topDomains: [], upcoming: null, daysLeft: null };
    const topWeakLesson = weak.topDomains?.[0]?.lessons?.[0] || '';

    const weakReminderHtml = (weak.totalWeakItems > 0 || weak.upcoming) ? `
      <div class="weak-alert-banner">
        <div class="split" style="flex-wrap:wrap">
          <div>
            <h3>🔔 智慧弱點與面試補強提醒</h3>
            <p style="margin:2px 0 0;font-size:13.5px">
              ${weak.upcoming ? `距離 <b>${esc(weak.upcoming.company)}（${esc(weak.upcoming.role)}）</b>面試還剩 <b>${weak.daysLeft} 天</b>！ ` : ''}
              ${weak.totalWeakItems ? `目前弱點資料庫有 <b>${weak.totalWeakItems} 題</b>待補強，最弱領域：<b>${weak.topDomains.slice(0, 2).map(d => esc(d.domain)).join('、')}</b>。` : '目前尚無未克服弱點，建議進行一次目標公司實戰模擬測驗！'}
            </p>
          </div>
          <div class="toolbar" style="margin:6px 0 0">
            ${weak.totalWeakItems ? `<button class="sm primary" onclick="ELInterview.startWeaknessExam();go('interview')">🎯 立即弱點特訓 (${weak.totalWeakItems})</button>` : ''}
            ${topWeakLesson ? `<button class="sm" onclick="openLesson('${topWeakLesson}')">▶ 先補最弱單元 ${esc(topWeakLesson)}</button>` : ''}
            <button class="sm" onclick="ELInterview.setSubTab('weakness');go('interview')">查看弱點資料庫</button>
          </div>
        </div>
      </div>` : '';

    const domainBars = groups.map((g, idx) => {
      const items = all().filter(x => x.group === idx);
      const done = items.filter(x => masteryOf(x.id) >= 2).length;
      const pct = items.length ? Math.round((done / items.length) * 100) : 0;
      return `<div class="barline" style="cursor:pointer" onclick="filter='${idx}';go('library')">
        <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(g)}</span>
        <div class="track"><i style="width:${pct}%"></i></div>
        <span>${done}/${items.length}</span>
      </div>`;
    }).join('');

    return `
      <div class="card hero">
        <div class="eyebrow">Senior Hardware R&amp;D · IC Design House</div>
        <h1>從工程理論到<br>可驗證的硬體實戰力</h1>
        <p>每週 ${goal} 小時系統進修 · 70 單元 AI 動態白板影片家教、間隔重複翻卡與跨裝置雲端同步</p>
        <div class="toolbar">
          <button class="hero-cta" onclick="openLesson('${next.id}')">▶ AI 白板影片開課 ${next.id} →</button>
          ${due.length ? `<button onclick="startFlashcards('due')">今日間隔複習 (${due.length})</button>` : `<button onclick="startFlashcards('priority')">通勤翻卡記憶</button>`}
          <button onclick="go('plan')">12 週計畫</button>
          <button onclick="go('interview')">面試口說</button>
        </div>
        <div class="muted">目前聚焦：${esc(next.id)} ${esc(next.title)} ${syncOn ? '· ☁ 雲端同步已啟用' : '· 尚未啟用雲端同步（點左下角或同步分頁設定）'}</div>
      </div>

      ${weakReminderHtml}

      <div class="grid mobile-two">
        ${stat(`${doneCount()}/${all().length}`, '已理解 / 精熟', `已精熟 ${masteredCount()} 課`)}
        ${stat(`${due.length}`, '今日待複習 (SRS)', `錯題待清 ${mistakes().length} 題`)}
        ${stat(`${weekHrs}h`, `本週學習 (目標 ${goal}h)`, `連續學習 ${studyStreakDays()} 天`)}
        ${stat(answered ? Math.round((correct / answered) * 100) + '%' : '—', '測驗正確率', `已作答 ${answered} / ${all().length} 題`)}
      </div>

      ${due.length ? `
        <h2 class="section"><span>今日到期複習（間隔重複隊列）</span><button class="sm primary" onclick="startFlashcards('due')">開始翻卡複習 →</button></h2>
        <div class="card flush">${due.slice(0, 5).map(row).join('')}</div>
      ` : ''}

      <h2 class="section"><span>面試高優先路徑（SI / PI / Power / Debug）</span><button class="sm" onclick="statusFilter='priority';go('library')">查看全部 22 課</button></h2>
      <div class="card flush">${priority.filter(id => masteryOf(id) < 3).slice(0, 5).map(id => row(get(id))).join('') || '<div class="empty">全部面試優先單元皆已精熟！</div>'}</div>

      <div class="grid two">
        <div class="card">
          <div class="split"><h3>10 大工程能力雷達</h3><button class="sm" onclick="openSkillModal()">更新自評</button></div>
          ${renderRadarSVG()}
        </div>
        <div class="card">
          <h3>各領域教材掌握度（點擊篩選）</h3>
          ${domainBars}
          <div class="toolbar" style="margin-top:14px">
            <button class="sm" onclick="go('resources')">實作專案 P01–P06</button>
            <button class="sm" onclick="go('tools')">12 個工程計算器</button>
          </div>
        </div>
      </div>
      ${!storageOK ? '<div class="callout pitfall"><strong>本機儲存受限：</strong>此瀏覽器可能處於無痕模式，請啟用 GitHub 雲端同步或定期匯出 JSON。</div>' : ''}
    `;
  }

  function library() {
    return `
      <h2>教材資料庫</h2>
      <p class="muted">50 堂硬體研發主線 + 20 堂 FPGA／工程程式。支援中英文、公式、踩坑與關鍵字即時搜尋。</p>
      <div class="toolbar">
        <input id="search" type="search" placeholder="搜尋：Buck、回流、DDR、LTSSM、Setup、W1C…" value="${esc(search)}" oninput="window._setSearch(this.value)">
        <select onchange="window._setFilter(this.value)">
          <option value="all">全部領域</option>
          ${groups.map((g, i) => `<option value="${i}" ${String(filter) === String(i) ? 'selected' : ''}>${esc(g)}</option>`).join('')}
          <option value="custom" ${filter === 'custom' ? 'selected' : ''}>自訂教材</option>
        </select>
        <select onchange="window._setStatus(this.value)">
          ${[['all', '全部狀態'], ['priority', '面試優先'], ['undone', '未完成/學習中'], ['done', '已理解/精熟'], ['mastered', '已精熟'], ['due', 'SRS 到期'], ['saved', '已收藏']].map(([v, n]) =>
            `<option value="${v}" ${statusFilter === v ? 'selected' : ''}>${n}</option>`).join('')}
        </select>
      </div>
      <div id="list"></div>`;
  }

  window._setSearch = v => { search = v; listUpdate(); };
  window._setFilter = v => { filter = v; listUpdate(); };
  window._setStatus = v => { statusFilter = v; listUpdate(); };

  function listUpdate() {
    const q = search.toLowerCase().trim();
    const today = todayStr();
    const filtered = all().filter(x => {
      if (filter !== 'all' && String(x.group) !== String(filter)) return false;
      if (q) {
        const hay = [x.id, x.title, x.en, x.keywords, x.formula, x.theory, x.case, x.pitfall, state.notes[x.id] || ''].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      const m = masteryOf(x.id);
      if (statusFilter === 'priority' && !priority.includes(x.id)) return false;
      if (statusFilter === 'undone' && m >= 2) return false;
      if (statusFilter === 'done' && m < 2) return false;
      if (statusFilter === 'mastered' && m !== 3) return false;
      if (statusFilter === 'saved' && !state.bookmarks[x.id]) return false;
      if (statusFilter === 'due' && !(state.srs?.[x.id]?.due && state.srs[x.id].due <= today)) return false;
      return true;
    });

    let html = `<p class="muted">符合條件：${filtered.length} 個單元</p>`;
    for (const gIdx of [...groups.keys(), 'custom']) {
      const items = filtered.filter(x => x.group === gIdx);
      if (!items.length) continue;
      const done = items.filter(x => masteryOf(x.id) >= 2).length;
      html += `<div class="card flush">
        <div class="groupheading"><span>${esc(groups[gIdx] || '自訂教材')}</span><span>${done}/${items.length} 完成</span></div>
        ${items.map(row).join('')}
      </div>`;
    }
    const el = document.getElementById('list');
    if (el) el.innerHTML = html + (filtered.length ? '' : '<div class="card empty">沒有符合條件的教材，請調整篩選條件。</div>');
  }

  function lesson() {
    const x = get(current);
    if (!x) return home();
    const list = all();
    const idx = list.indexOf(x);
    const m = masteryOf(x.id);
    const q = state.quiz?.[x.id];
    const srs = state.srs?.[x.id];
    const checks = Array.isArray(state.checklist?.[x.id]) ? state.checklist[x.id] : [false, false, false, false, false];
    const checkedCnt = checks.filter(Boolean).length;

    return `
      <div class="toolbar">
        <button class="sm" onclick="go('library')">← 教材目錄</button>
        <span class="pill">${esc(groups[x.group] || '自訂教材')}</span>
        ${priority.includes(x.id) ? '<span class="tag warn">面試優先</span>' : ''}
        ${srs ? `<span class="pill">下次複習：${esc(srs.due)}（間隔 ${srs.interval} 天）</span>` : ''}
      </div>

      <div class="card">
        <div class="split">
          <div class="eyebrow">${esc(x.id)} / Engineering Module</div>
          <button class="sm ${state.bookmarks[x.id] ? 'active' : ''}" onclick="bookmark('${x.id}')">${state.bookmarks[x.id] ? '★ 已收藏' : '☆ 收藏'}</button>
        </div>
        <h1 class="lesson-title">${esc(x.title)}<small>${esc(x.en)}</small></h1>
        ${x.keywords ? `<p class="muted" style="margin-bottom:8px">關鍵術語：<code>${esc(x.keywords)}</code></p>` : ''}
        <div class="mastery-bar">
          ${MASTERY_LABELS.map((lbl, lv) => `<button class="mastery-btn m${lv} ${m === lv ? 'active' : ''}" onclick="setMastery('${x.id}',${lv})">${lv === 3 ? '✓ ' : ''}${lbl}</button>`).join('')}
        </div>
      </div>

      <!-- AhaBoard-Style Interactive AI Whiteboard Video Tutor -->
      <div id="tutor-theater-root"></div>

      <!-- Focus Timer Bar -->
      <div class="focus-bar">
        <div>
          <span class="timer-digits" id="lesson-timer-digits">${formatClock(timer.remaining)}</span>
          <div class="muted" id="lesson-timer-phase">${TIMER_PRESETS[timer.preset].label} · 自動計入本週學習時數</div>
        </div>
        <div class="toolbar" style="margin:0">
          <select class="sm" onchange="setTimerPreset(this.value)" aria-label="專注模式">
            ${Object.entries(TIMER_PRESETS).map(([k, v]) => `<option value="${k}" ${timer.preset === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
          <button class="sm primary" id="lesson-timer-toggle" onclick="toggleTimer()">${timer.running ? '暫停' : '開始計時'}</button>
          <button class="sm" onclick="finishAndLogTimer()">結束並紀錄</button>
        </div>
      </div>

      ${section('01 / 核心理論與關鍵公式', `
        <p style="white-space:pre-wrap">${esc(x.theory)}</p>
        <div class="formula">${esc(x.formula)}</div>
        ${x.pitfall ? `<div class="callout pitfall"><strong>⚡ 實務常見踩坑：</strong>${esc(x.pitfall)}</div>` : ''}
        ${extra[x.id] || ''}
      `)}

      ${section('02 / 設計與實務案例', `<p>${esc(x.case)}</p>`)}

      ${section('03 / 量測、驗證與實作', `
        <p>${esc(x.lab)}</p>
        <p class="muted">實板操作前務必核對 Datasheet、儀器額定耐壓、安全接地與測試條件。</p>
      `)}

      ${section('04 / 面試口說與英文表達', `
        <p><b>${esc(x.interview)}</b></p>
        <details>
          <summary>展開參考回答與評分重點</summary>
          <p>${esc(x.answer)}</p>
          <p class="muted">90 秒口說結構：Concept（機制）→ Design Trade-off（限制與取捨）→ Measurement Evidence（量測證據）→ Result（改善與回歸）。</p>
        </details>
      `)}

      ${section('05 / 單元檢核測驗', `
        <p><b>${esc(x.question)}</b></p>
        <div id="lessonquiz"></div>
        ${q?.answered ? `<p class="muted">歷史作答：上次${q.lastCorrect ? '正確 ✓' : '錯誤 ✗'} · 累計答錯 ${q.wrongCount || 0} 次</p>` : ''}
      `)}

      ${section(`06 / 5 項驗收清單 (${checkedCnt}/5) 與工程筆記`, `
        <div class="chk-list">
          ${checklistItems.map((item, i) => `
            <label class="chk-item ${checks[i] ? 'checked' : ''}">
              <input type="checkbox" ${checks[i] ? 'checked' : ''} onchange="toggleChecklist('${x.id}',${i})">
              <span>${esc(item)}</span>
            </label>`).join('')}
        </div>
        <div class="toolbar">
          <span class="muted">快速插入模板：</span>
          <button class="sm" onclick="insertTemplate('${x.id}','derivation')">+ 公式推導</button>
          <button class="sm" onclick="insertTemplate('${x.id}','measurement')">+ 實測波形</button>
          <button class="sm" onclick="insertTemplate('${x.id}','rca')">+ RCA 紀錄</button>
          <button class="sm" onclick="insertTemplate('${x.id}','english')">+ 英文 90s</button>
        </div>
        <textarea id="note" placeholder="寫下公式推導、LTspice 結果、示波器波形觀察、面試口述草稿或待驗證疑問…" oninput="window._onNoteInput('${x.id}',this.value)">${esc(state.notes[x.id] || '')}</textarea>
        <p class="muted">自動儲存於本機，若已啟用 GitHub 同步則於停筆 2.6 秒後自動上傳。</p>
      `)}

      <div class="lesson-nav">
        ${idx > 0 ? `<button onclick="openLesson('${list[idx - 1].id}')">← ${list[idx - 1].id} ${esc(list[idx - 1].title.slice(0, 12))}</button>` : '<span></span>'}
        ${idx < list.length - 1 ? `<button class="primary" onclick="openLesson('${list[idx + 1].id}')">下一課 ${list[idx + 1].id} →</button>` : ''}
      </div>
    `;
  }

  window._onNoteInput = function (id, val) {
    state.notes[id] = val;
    touchItem(id);
    save();
  };

  function shuffle(arr) {
    return arr.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  }

  function renderOptions(x, targetId, callback) {
    const el = document.getElementById(targetId);
    if (!el) return;
    const opts = shuffle(x.options.map((v, i) => ({ v, i })));
    el.innerHTML = opts.map((o, j) =>
      `<button class="quizopt" data-i="${o.i}">${String.fromCharCode(65 + j)}. ${esc(o.v)}</button>`
    ).join('') + '<div class="feedback hidden" aria-live="polite"></div>';

    el.querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
      const ok = Number(btn.dataset.i) === 0;
      const old = state.quiz[x.id] || {};
      state.quiz[x.id] = {
        answered: true,
        lastCorrect: ok,
        wrong: !ok,
        wrongCount: (old.wrongCount || 0) + (ok ? 0 : 1),
        date: new Date().toISOString()
      };
      if (!ok) {
        // Put missed lesson into SRS tomorrow automatically!
        if (!state.srs) state.srs = {};
        state.srs[x.id] = { interval: 1, ease: 2.3, reps: 0, due: todayStr(1), lastReview: new Date().toISOString() };
      } else {
        ensureSRS(x.id);
      }
      save();

      el.querySelectorAll('button').forEach(z => {
        z.disabled = true;
        if (Number(z.dataset.i) === 0) z.classList.add('correct');
        else if (z === btn) z.classList.add('wrong');
      });

      const fb = el.querySelector('.feedback');
      fb.classList.remove('hidden');
      fb.innerHTML = `<b>${ok ? '✓ 答對了！' : '✗ 答錯，已排入明日間隔複習。'}</b><br>
        <b>正解：</b>${esc(x.options[0])}<br>
        <span class="muted"><b>原理：</b>${esc(x.theory)}<br><b>公式：</b>${esc(x.formula)}</span>`;
      if (callback) callback(ok);
    }));
  }

  // Quiz & Flashcard SRS Hub
  function quiz() {
    if (flashSession) return renderFlashcardView();
    if (quizSession) {
      const s = quizSession;
      const x = get(s.ids[s.index]);
      if (!x) return quizResult();
      return `
        <div class="toolbar">
          <button class="sm" onclick="window._exitQuiz()">← 離開測驗</button>
          <span class="pill">${s.index + 1} / ${s.ids.length}</span>
        </div>
        <div class="card">
          <div class="track" style="margin-bottom:14px"><i style="width:${(s.index / s.ids.length) * 100}%"></i></div>
          <div class="eyebrow">${esc(x.id)} · ${esc(x.title)}</div>
          <h2 style="margin-top:6px">${esc(x.question)}</h2>
          <div id="sessionquiz"></div>
          <div style="margin-top:14px">
            <button id="qnext" class="primary" disabled onclick="window._nextQuiz()">${s.index === s.ids.length - 1 ? '查看結果' : '下一題 →'}</button>
          </div>
        </div>`;
    }

    const due = dueReviews();
    const miss = mistakes();
    return `
      <h2>間隔複習（SRS）、翻卡與測驗</h2>
      <p class="muted">手機通勤用「翻卡記憶」做主動回想（Active Recall）；桌機/平板用「重點測驗」檢驗盲區。答錯會自動排入明日複習。</p>
      <div class="grid two">
        <div class="card">
          <div class="eyebrow">Spaced Repetition · 通勤首選</div>
          <h3 style="margin-top:4px">翻卡主動回想（今日到期 ${due.length} 張）</h3>
          <p class="muted">先看面試題與主題自己口述公式與機制，點擊翻牌核對後評分（重來/困難/熟悉/秒答），自動推算下次複習日。</p>
          <div class="toolbar">
            <button class="primary" ${due.length ? '' : 'disabled'} onclick="startFlashcards('due')">複習今日到期 (${due.length})</button>
            <button onclick="startFlashcards('priority')">面試優先翻卡 (10 張)</button>
            <button onclick="startFlashcards('all')">全課隨機翻卡</button>
          </div>
        </div>
        <div class="card">
          <div class="eyebrow">Engineering Multiple Choice</div>
          <h3 style="margin-top:4px">4 選 1 實戰選擇題測驗</h3>
          <p class="muted">全面升級為工程級逼真干擾選項，考驗觀念精準度與數字敏感度。</p>
          <div class="toolbar">
            <button class="primary" onclick="startQuiz('priority')">SI/PI/Power 重點 10 題</button>
            <button onclick="startQuiz('all')">全課隨機 10 題</button>
            <button ${miss.length ? '' : 'disabled'} onclick="startQuiz('wrong')">錯題重練 (${miss.length})</button>
          </div>
        </div>
      </div>

      <h3 class="section"><span>今日待複習清單 (SRS · ${due.length})</span></h3>
      <div class="card flush">${due.map(row).join('') || '<div class="empty">目前沒有到期複習項目！將課程標記「已理解」或開始翻卡即可啟動排程。</div>'}</div>

      <h3 class="section"><span>待清除錯題 (${miss.length})</span></h3>
      <div class="card flush">${miss.map(row).join('') || '<div class="empty">目前沒有未清除的錯題。</div>'}</div>
    `;
  }

  window._exitQuiz = () => { quizSession = null; flashSession = null; render(); };
  window._nextQuiz = () => { quizSession.index++; render(); };

  window.startQuiz = function (type) {
    const pool = type === 'wrong' ? mistakes()
      : type === 'priority' ? all().filter(x => priority.includes(x.id))
      : all();
    if (!pool.length) return;
    quizSession = { ids: shuffle(pool.map(x => x.id)).slice(0, 10), index: 0, correct: 0, missed: [] };
    flashSession = null;
    if (page !== 'quiz') go('quiz');
    else render();
  };

  function quizResult() {
    const s = quizSession;
    return `
      <div class="card">
        <div class="eyebrow">Quiz Complete</div>
        <h2 style="margin-top:4px">測驗結果</h2>
        <strong style="font-size:38px;color:var(--accent)">${s.correct} / ${s.ids.length}</strong>
        <p>正確率 ${Math.round((s.correct / s.ids.length) * 100)}%</p>
        <p>${s.missed.length ? '本次錯題已自動排入明日複習：' + s.missed.join('、') : '全數答對！表現優秀。'}</p>
        <div class="toolbar">
          <button class="primary" onclick="window._exitQuiz()">回到複習中心</button>
          ${s.missed.length ? `<button onclick="startQuiz('wrong')">立刻重練錯題</button>` : ''}
        </div>
      </div>
      ${s.missed.length ? `<div class="card flush">${s.missed.map(id => row(get(id))).join('')}</div>` : ''}`;
  }

  window.startFlashcards = function (mode) {
    let pool = mode === 'due' ? dueReviews()
      : mode === 'priority' ? all().filter(x => priority.includes(x.id))
      : all();
    if (!pool.length) {
      notify('目前沒有對應卡片');
      return;
    }
    const ids = mode === 'due' ? pool.map(x => x.id) : shuffle(pool.map(x => x.id)).slice(0, 10);
    flashSession = { ids, index: 0, flipped: false, reviewed: 0 };
    quizSession = null;
    if (page !== 'quiz') go('quiz');
    else render();
  };

  function renderFlashcardView() {
    const f = flashSession;
    if (f.index >= f.ids.length) {
      return `<div class="card" style="text-align:center;padding:34px 20px">
        <div class="eyebrow">Active Recall Complete</div>
        <h2>本次完成 ${f.reviewed} 張翻卡複習！</h2>
        <p class="muted">間隔重複排程已更新，並將自動同步到你的其他裝置。</p>
        <button class="primary" onclick="window._exitQuiz()">回到複習中心</button>
      </div>`;
    }
    const x = get(f.ids[f.index]);
    return `
      <div class="toolbar">
        <button class="sm" onclick="window._exitQuiz()">← 結束翻卡</button>
        <span class="pill">第 ${f.index + 1} / ${f.ids.length} 張</span>
        <button class="sm" onclick="openLesson('${x.id}')">開啟完整課文</button>
      </div>
      <div class="card flashcard" onclick="if(!window._flashFlipped())window._flipCard()">
        <div class="fc-front">
          <span class="tag">${esc(x.id)} · ${esc(groups[x.group] || '自訂')}</span>
          <h2>${esc(x.title)}</h2>
          <p class="muted">${esc(x.en)}</p>
          <div class="callout" style="text-align:left;margin-top:16px">
            <b>面試追問：</b>${esc(x.interview)}
          </div>
          ${!f.flipped ? '<p class="muted" style="margin-top:18px">先在腦中口述核心公式、物理機制與踩坑，再點擊卡片（或按空白鍵）翻開答案</p>' : ''}
        </div>
        ${f.flipped ? `
          <div class="fc-back" onclick="event.stopPropagation()">
            <div class="formula">${esc(x.formula)}</div>
            <p><b>核心機制：</b>${esc(x.theory)}</p>
            <p><b>面試參考回答：</b>${esc(x.answer)}</p>
            ${x.pitfall ? `<div class="callout pitfall"><strong>踩坑提醒：</strong>${esc(x.pitfall)}</div>` : ''}
            <div class="srs-actions">
              <button class="srs-btn danger" onclick="window._rateFlash(1)">1. 重來<small>明天再複習</small></button>
              <button class="srs-btn" onclick="window._rateFlash(2)">2. 困難<small>縮短間隔</small></button>
              <button class="srs-btn active" onclick="window._rateFlash(3)">3. 熟悉<small>依排程遞增</small></button>
              <button class="srs-btn primary" onclick="window._rateFlash(4)">4. 秒答<small>加速拉長間隔</small></button>
            </div>
          </div>` : ''}
      </div>`;
  }

  window._flashFlipped = () => Boolean(flashSession && flashSession.flipped);
  window._flipCard = () => { if (flashSession) { flashSession.flipped = true; render(); } };
  window._rateFlash = q => {
    if (!flashSession) return;
    const id = flashSession.ids[flashSession.index];
    const days = rateSRS(id, q);
    flashSession.reviewed++;
    flashSession.index++;
    flashSession.flipped = false;
    notify(`${id} 下次複習：${days} 天後`);
    render();
  };

  function plan() {
    return `
      <h2>12 週工程進修計畫</h2>
      <p>每週目標 <b>${state.weeklyGoalHours || 10} 小時</b>：主線硬體 6 小時（含公式/量測/Debug/技術英文）、FPGA／Verilog 3 小時、Python 自動化或作品集 1 小時。</p>
      <div class="card">
        <h3>單次 2 小時黃金結構（教材頁內建對應計時器）</h3>
        <p><b>25 分理論 → 25 分推導 → 35 分案例/LTspice 仿真 → 20 分測驗與英文口說 → 15 分筆記驗收。</b><br>平日疲勞時可切為「番茄 25 分」或通勤時用 iPhone 跑 10 分鐘翻卡，保持連續天數不中斷。</p>
      </div>
      <div class="card">
        ${weeks.map(([title, mainIds, fpgaIds], i) => `
          <div class="week">
            <b>W${i + 1}</b>
            <div>
              <strong>${esc(title)}</strong> ${i < 7 ? '<span class="tag warn">面試優先</span>' : ''}
              <div class="toolbar" style="margin:8px 0">${refs(mainIds)} <span class="muted">|</span> ${refs(fpgaIds)}</div>
              <div class="muted">技術英文：<b>${esc(english[i][0])}</b> · ${esc(english[i][1])}</div>
            </div>
          </div>`).join('')}
      </div>`;
  }

  function interview() {
    const core = window.ELInterview ? window.ELInterview.renderView() : '';
    return `
      ${core}
      <details class="card" style="margin-top:18px">
        <summary>📚 展開全 70 堂課通用面試題庫搜尋 &amp; 90 秒英文口說萬用句型</summary>
        <div style="margin-top:12px">
          <p><b>Concept</b>（物理機制）→ <b>Design Trade-off</b>（取捨）→ <b>Evidence</b>（波形/數據）→ <b>Result</b>（修正與回歸裕度）</p>
          <div class="callout">英文句型：<i>"The issue was reproducible under [conditions]. We isolated potential causes by [single-variable experiment]. The measurement showed [waveform/data]. Based on the evidence, we implemented [fix] and verified [margin] across corners."</i></div>
          <div class="toolbar">
            <input id="iq" type="search" placeholder="搜尋 70 課面試題或關鍵字（如：hold、buck、eye、ESD…）" oninput="window._interviewList(this.value)">
            <button class="sm primary" onclick="window._interviewList('', true)">隨機抽 5 題</button>
          </div>
          <div id="interviewlist"></div>
        </div>
      </details>`;
  }

  window._interviewList = function (q = '', random = false) {
    let items = all().filter(x => (x.id + x.title + x.en + x.keywords + x.interview + x.answer).toLowerCase().includes(q.toLowerCase()));
    if (random) items = shuffle(items).slice(0, 5);
    const el = document.getElementById('interviewlist');
    if (!el) return;
    el.innerHTML = items.map(x => `
      <div class="card">
        <div class="split">
          <span><span class="tag">${esc(x.id)}</span> <span class="muted">${esc(x.title)}</span></span>
          <button class="sm" onclick="openLesson('${x.id}')">看教材</button>
        </div>
        <h3 style="margin-top:10px">${esc(x.interview)}</h3>
        <details><summary>展開參考回答</summary><p>${esc(x.answer)}</p></details>
      </div>`).join('') || '<div class="card empty">沒有符合的面試題目。</div>';
  };

  function tools() {
    return `
      <h2>工程計算器（12 合 1）</h2>
      <p class="muted">常用硬體研發快速初估工具，離線同樣可用；量產設計仍須以原廠 Datasheet、場解算與實板量測校核。</p>
      <div class="grid two">
        ${calcs.map((c, i) => `
          <div class="card calc">
            <div class="split"><h3>${esc(c.name)}</h3><span class="tag">${esc(c.tag)}</span></div>
            ${c.inputs.map(([lbl, def], j) => `
              <label for="c${i}_${j}">${esc(lbl)}</label>
              <input type="number" id="c${i}_${j}" value="${def}" step="any" oninput="window._calc(${i})">`).join('')}
            <output id="out${i}"></output>
            ${c.hasPlot ? `<div id="plot${i}" style="margin-top:10px"></div>` : ''}
          </div>`).join('')}
      </div>`;
  }

  function renderSrfPlot(cUf, eslNh, esrMohm) {
    const C = cUf * 1e-6;
    const L = eslNh * 1e-9;
    const R = esrMohm * 1e-3;
    const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
    const logMin = Math.log10(f0) - 2;
    const logMax = Math.log10(f0) + 2;
    const pts = [];
    for (let k = 0; k <= 60; k++) {
      const f = Math.pow(10, logMin + ((logMax - logMin) * k) / 60);
      const w = 2 * Math.PI * f;
      const X = w * L - 1 / (w * C);
      const Z = Math.sqrt(R * R + X * X);
      pts.push({ k, logZ: Math.log10(Math.max(1e-4, Z)) });
    }
    const zMin = Math.min(...pts.map(p => p.logZ)) - 0.2;
    const zMax = Math.max(...pts.map(p => p.logZ)) + 0.2;
    const poly = pts.map(p => {
      const x = 32 + (p.k / 60) * 280;
      const y = 104 - ((p.logZ - zMin) / (zMax - zMin)) * 84;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    return `<svg viewBox="0 0 330 124" style="width:100%;height:auto;display:block" aria-label="MLCC 阻抗頻率響應曲線">
      <path d="M32 104H315M32 104V14" stroke="currentColor" opacity="0.35"/>
      <line x1="172" y1="16" x2="172" y2="104" stroke="#e07a5f" stroke-dasharray="3 3"/>
      <polyline points="${poly}" fill="none" stroke="#2c9ba3" stroke-width="2.5"/>
      <text x="172" y="119" fill="#e07a5f" font-size="10.5" text-anchor="middle" font-weight="700">fSRF = ${window.EL_FMT(f0 / 1e6)} MHz</text>
      <text x="36" y="22" fill="currentColor" font-size="10" opacity="0.7">log|Z| (Ω)</text>
    </svg>`;
  }

  window._calc = function (i) {
    const c = calcs[i];
    const vals = c.inputs.map((_, j) => {
      const el = document.getElementById(`c${i}_${j}`);
      return el && el.value !== '' ? Number(el.value) : NaN;
    });
    const out = document.getElementById(`out${i}`);
    if (!out) return;
    if (vals.some(v => !Number.isFinite(v) || (!c.allowNonPositive && v <= 0))) {
      out.textContent = c.allowNonPositive ? '請輸入有效數值' : '請輸入大於 0 的數值';
      return;
    }
    out.textContent = c.fn(vals);
    if (c.hasPlot) {
      const p = document.getElementById(`plot${i}`);
      if (p) p.innerHTML = renderSrfPlot(vals[0], vals[1], vals[2]);
    }
  };

  function resources() {
    return `
      <h2>實作專案與官方技術入口</h2>
      <div class="grid two">
        ${projects.map(([t, d]) => section(t, `<p>${esc(d)}</p>`)).join('')}
      </div>
      <div class="card">
        <h3>官方規格書與延伸閱讀入口</h3>
        <div class="scroll">
          <table>
            <thead><tr><th>領域</th><th>官方機構 / 廠商</th><th>用途</th></tr></thead>
            <tbody>
              ${resourcesList.map(([a, b, u, d]) => `<tr><td>${esc(a)}</td><td><a href="${u}" target="_blank" rel="noopener">${esc(b)} ↗</a></td><td>${esc(d)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
      <div class="card">
        <h3>12 週技術英文主題</h3>
        ${english.map(([t, kw], i) => `<div class="week"><b>W${i + 1}</b><div><strong>${esc(t)}</strong><div class="muted">${esc(kw)}</div></div></div>`).join('')}
      </div>`;
  }

  function settings() {
    const cfg = window.ELSync?.loadCfg() || {};
    const noted = all().filter(x => state.notes[x.id]?.trim());
    const pairUrl = cfg.token ? window.ELSync.buildPairingUrl() : '';
    const devNow = window.ELSync?.getDeviceInfo?.() || { id: '', name: '目前裝置' };
    const devicesList = Object.entries(state.devices || {})
      .sort((a, b) => (b[1]?.lastSeen || '').localeCompare(a[1]?.lastSeen || ''));
    let qrSvg = '';
    if (pairUrl && window.ELQRCode) {
      try { qrSvg = window.ELQRCode.toSVG(pairUrl, 224); } catch {}
    }

    return `
      <h2>跨裝置雲端同步、筆記與資料管理</h2>

      <!-- GitHub Private Gist Sync Card -->
      <div class="card">
        <div class="split" style="flex-wrap:wrap">
          <h3>☁ 跨平台同步中心（MacBook ↔ iPhone ↔ Android 平板）</h3>
          <span class="tag ${cfg.token ? 'ok' : 'warn'}">${cfg.token ? '✓ 雲端同步已啟用' : '待貼入一次性金鑰'}</span>
        </div>
        <p class="muted">
          你的專屬私有雲端資料庫（GitHub Private Gist：<code>${esc(cfg.gistId || window.ELSync?.DEFAULT_GIST_ID || '')}</code>）<b>已預先建置完成</b>！
          所有課程進度、AI 白板釘選影片、企業面試考古題、弱點資料庫與工程筆記皆會自動雙向合併，支援三台裝置離線學習與背景自動上傳。
        </p>

        ${devicesList.length ? `
          <div class="callout" style="margin:10px 0">
            <b>📱 已連線同步的裝置（目前使用：${esc(devNow.name)}）：</b>
            <div class="toolbar" style="margin:6px 0 0">
              ${devicesList.map(([id, d]) => `
                <span class="pill" style="background:var(--surface);color:var(--text)">
                  ${id === devNow.id ? '● ' : '○ '}<b>${esc(d.name)}</b> · ${d.lastSeen ? new Date(d.lastSeen).toLocaleString([], { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '已連結'}
                </span>`).join('')}
            </div>
          </div>` : ''}

        ${!cfg.token ? `
          <div class="callout" style="margin:10px 0">
            <b>⚡ 20 秒啟用三端同步（只需在 MacBook 做一次）：</b>
            <ol style="font-size:13.5px;margin:6px 0 0">
              <li>點擊 <a href="https://github.com/settings/tokens/new?description=EngineeringLabSync&scopes=gist" target="_blank" rel="noopener"><b>前往 GitHub 產生 gist 專用金鑰 ↗</b></a>（已自動勾選最小權限 <code>gist</code>，Expiration 選 <b>No expiration</b> → 按 Generate token 複製 <code>ghp_...</code>）。</li>
              <li>貼入下方欄位按 <b>「儲存並立即同步」</b>（Gist ID 已自動帶入你的私有資料庫）。</li>
              <li>畫面立刻出現<b>專屬配對 QR Code</b> → 用 <b>iPhone 相機</b> 與 <b>Android 平板相機</b>直接掃描打開，三端立刻完成同步！</li>
            </ol>
          </div>` : ''}

        <div class="toolbar">
          <input id="sync-token" type="password" autocomplete="new-password" spellcheck="false" data-1p-ignore data-lpignore="true" placeholder="貼上 GitHub gist 專用 Token (ghp_...)" value="${esc(cfg.token || '')}">
          <button class="sm" type="button" onclick="window._toggleTokenVis()" title="顯示/隱藏 Token">👁</button>
          <input id="sync-gist" type="text" autocomplete="off" spellcheck="false" placeholder="私有 Gist ID（已自動預填）" value="${esc(cfg.gistId || '')}" style="max-width:270px">
        </div>
        <div class="toolbar">
          <button class="primary" onclick="window._saveAndSync()">☁ 儲存並立即同步</button>
          ${cfg.token ? `<button onclick="window._copyPairLink()">📋 複製跨裝置配對連結</button>` : ''}
          ${cfg.token ? `<button class="danger sm" onclick="window._disconnectSync()">解除此裝置</button>` : ''}
        </div>
        ${cfg.lastSync ? `<p class="muted">目前裝置：${esc(devNow.name)} · 上次成功同步：${new Date(cfg.lastSync).toLocaleString()}</p>` : ''}

        ${qrSvg ? `
          <div style="margin-top:14px;padding-top:14px;border-top:1px dashed var(--line)">
            <div class="split" style="flex-wrap:wrap;align-items:flex-start;gap:16px">
              <div class="qr-box">${qrSvg}</div>
              <div style="flex:1;min-width:220px">
                <h3 style="margin-top:4px">📱 手機 / Android 平板掃碼 1 秒配對</h3>
                <ol style="font-size:13.5px">
                  <li>拿起 <b>iPhone</b> 或 <b>Android 平板</b> 直接開啟相機對準左側 QR Code。</li>
                  <li>點擊彈出網址開啟 Engineering Lab，系統會<b>自動寫入同步設定、清空網址列參數並拉取最新進度</b>。</li>
                  <li>再點「加入主畫面 / 安裝應用程式」，之後三台裝置就會全自動雙向同步！</li>
                </ol>
                <p class="muted">🔒 此 QR Code 完全由瀏覽器本機運算生成，金鑰絕不經過任何第三方伺服器；僅供本人裝置掃描，請勿截圖外流。</p>
              </div>
            </div>
          </div>` : ''}
      </div>

      <!-- Optional Live Gemini AI Tutor Key -->
      <div class="card">
        <div class="split">
          <h3>🤖 AI 白板家教進階設定（選填 Gemini API Key）</h3>
          <span class="tag ${window.ELTutor?.getGeminiKey() ? 'ok' : ''}">${window.ELTutor?.getGeminiKey() ? '已啟用自由追問' : '離線家教模式'}</span>
        </div>
        <p class="muted">每課內建的「5 幕動態白板影片＋語音講解＋快速提問」<b>免金鑰即可離線使用</b>。若想在觀看影片時輸入<b>任意自訂硬體問題</b>讓 AI 即時寫上白板回答，可至 <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">Google AI Studio ↗</a> 取得免費 Gemini API Key（僅存本機，不上傳至公開程式庫）。</p>
        <div class="toolbar">
          <input id="gemini-key-inp" type="password" placeholder="貼上 Gemini API Key (AIza...)，留空則維持離線家教" value="${esc(window.ELTutor?.getGeminiKey() || '')}">
          <button class="primary" onclick="window._saveGeminiKey()">儲存金鑰</button>
          ${window.ELTutor?.getGeminiKey() ? `<button class="danger" onclick="window._clearGeminiKey()">清除</button>` : ''}
        </div>
      </div>

      <!-- PWA Install & Weekly Goal -->
      <div class="grid two">
        <div class="card">
          <h3>📱 安裝到手機 / 平板主畫面 (PWA)</h3>
          <ul style="font-size:13.5px">
            <li><b>iPhone (Safari)</b>：點底部分享鈕 <code>↑</code> → 選「<b>加入主畫面</b>」即可全螢幕離線使用。</li>
            <li><b>安卓平板 (Chrome)</b>：點右上角選單 <code>⋮</code> → 選「<b>安裝應用程式</b>」或「新增至主畫面」。</li>
            <li><b>iMac (Chrome / Edge / Safari)</b>：可安裝為獨立桌面 App 或加入 Dock。</li>
          </ul>
        </div>
        <div class="card">
          <h3>⚙ 學習目標與本機備份</h3>
          <label class="muted" for="goal-hrs">每週目標學習時數（小時）</label>
          <div class="toolbar">
            <input id="goal-hrs" type="number" min="1" max="60" value="${state.weeklyGoalHours || 10}" style="max-width:110px">
            <button onclick="window._saveGoal()">更新目標</button>
          </div>
          <div class="toolbar">
            <button onclick="window._exportData()">匯出 JSON 備份</button>
            <button onclick="document.getElementById('import-file').click()">匯入 JSON（相容 v1/v2）</button>
            <input id="import-file" type="file" accept=".json,application/json" hidden onchange="window._importData(this.files[0])">
            <button onclick="window._exportNotes()">匯出筆記 MD</button>
          </div>
        </div>
      </div>

      <!-- Add Custom Lesson -->
      <div class="card">
        <h3>➕ 新增自訂教材單元</h3>
        <p class="muted">將工作上遇到的實戰案例、IC App Note 或後續補充教學加入教材庫，支援搜尋、SRS 複習與雲端同步。</p>
        <input id="ctitle" placeholder="教材標題（必填）" style="width:100%;margin-bottom:8px">
        <input id="cen" placeholder="英文主題 / 關鍵字（選填）" style="width:100%;margin-bottom:8px">
        <input id="cformula" placeholder="關鍵公式或規則（選填）" style="width:100%;margin-bottom:8px">
        <textarea id="cbody" placeholder="貼入核心原理、案例分析、量測結果與踩坑筆記（必填）"></textarea>
        <div class="toolbar"><button class="primary" onclick="window._addCustom()">新增至教材庫</button></div>
      </div>

      <h3 class="section"><span>已撰寫的工程筆記 (${noted.length})</span></h3>
      ${noted.map(x => `
        <div class="card">
          <div class="split">
            <h3>${esc(x.id)} ${esc(x.title)}</h3>
            <button class="sm" onclick="openLesson('${x.id}')">開啟編輯</button>
          </div>
          <p style="white-space:pre-wrap;font-size:13.5px">${esc(state.notes[x.id])}</p>
        </div>`).join('') || '<div class="card empty">尚無課程筆記，進入任意單元即可開始記錄。</div>'}

      <div class="card">
        <h3>資料重置</h3>
        <p class="muted">Engineering Lab v2.0 · 70 堂硬體研發/IC/FPGA 教材 · 本機儲存：${storageOK ? '正常' : '受限'}</p>
        <button class="danger sm" onclick="window._resetData()">清除本機所有資料</button>
      </div>
    `;
  }

  window._saveGeminiKey = function () {
    const k = (document.getElementById('gemini-key-inp')?.value || '').trim();
    window.ELTutor?.setGeminiKey(k);
    render();
    notify(k ? '已啟用 Gemini 即時白板追問家教！' : '已切換為離線白板家教模式');
  };

  window._clearGeminiKey = function () {
    window.ELTutor?.setGeminiKey('');
    render();
    notify('已清除本機 Gemini API Key');
  };

  window.getPinnedVideo = function (id) {
    return (state.videos && state.videos[id]) || '';
  };

  window._promptPinVideo = function (id) {
    const cur = window.getPinnedVideo(id);
    const input = prompt('請貼上這堂課想搭配觀看的 YouTube 影片網址（支援 youtube.com / youtu.be，會自動同步到 iPhone 與平板）：', cur ? `https://youtu.be/${cur}` : '');
    if (input === null) return;
    const ytId = window.ELTutor?.parseYouTubeId(input);
    if (!ytId) {
      notify('無法辨識 YouTube 影片連結，請貼上完整網址或 11 碼影片 ID');
      return;
    }
    if (!state.videos) state.videos = {};
    state.videos[id] = ytId;
    touchItem(id);
    save();
    if (window.ELTutor && get(id)) window.ELTutor.mount(get(id));
    notify('已釘選 YouTube 影片並排程同步至其他裝置！');
  };

  window._clearPinVideo = function (id) {
    if (state.videos) delete state.videos[id];
    touchItem(id);
    save();
    if (window.ELTutor && get(id)) window.ELTutor.mount(get(id));
    notify('已移除此課釘選影片');
  };

  window._toggleTokenVis = function () {
    const el = document.getElementById('sync-token');
    if (el) el.type = el.type === 'password' ? 'text' : 'password';
  };

  window._saveAndSync = async function () {
    const rawToken = document.getElementById('sync-token')?.value || '';
    const gistId = (document.getElementById('sync-gist')?.value || '').trim();
    const chk = window.ELSync.validateTokenFormat(rawToken);
    if (!chk.ok) {
      notify(chk.msg);
      return;
    }
    const cfg = window.ELSync.loadCfg();
    cfg.token = chk.token;
    cfg.gistId = gistId || window.ELSync.DEFAULT_GIST_ID;
    cfg.autoSync = true;
    window.ELSync.saveCfg(cfg);
    await handleQuickSync();
    render();
  };

  window._copyPairLink = async function () {
    const url = window.ELSync.buildPairingUrl();
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      notify('已複製配對連結！傳送到 iPhone / 平板用瀏覽器打開即可自動同步。');
    } catch {
      prompt('請手動複製此配對連結至你的其他裝置：', url);
    }
  };

  window._disconnectSync = function () {
    if (!confirm('確定解除此裝置的雲端同步設定？（不會刪除本機資料與 GitHub Gist）')) return;
    window.ELSync.saveCfg({ token: '', gistId: '', lastSync: '', autoSync: false, pendingPush: false });
    window.onSyncStatusChange('idle', '');
    render();
    notify('已解除此裝置雲端連結');
  };

  window._saveGoal = function () {
    const v = Number(document.getElementById('goal-hrs')?.value);
    if (!Number.isFinite(v) || v < 1 || v > 60) return;
    state.weeklyGoalHours = v;
    save();
    render();
    notify(`每週目標已更新為 ${v} 小時`);
  };

  function downloadFile(name, data, mime) {
    const a = document.createElement('a');
    const u = URL.createObjectURL(new Blob([data], { type: mime }));
    a.href = u;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  }

  window._exportData = function () {
    downloadFile(`EngineeringLab_backup_${todayStr()}.json`, JSON.stringify(state, null, 2), 'application/json');
  };

  window._exportNotes = function () {
    const md = all()
      .filter(x => state.notes[x.id]?.trim())
      .map(x => `## ${x.id} ${x.title}\n\n${state.notes[x.id].trim()}`)
      .join('\n\n---\n\n');
    downloadFile(`EngineeringLab_notes_${todayStr()}.md`, md || '# 尚無筆記', 'text/markdown;charset=utf-8');
  };

  window._importData = async function (file) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || typeof parsed !== 'object') throw new Error();
      // Compatible with both v1 (ChatGPT) and v2 backups via smart merge or replace
      if (!confirm('要將此備份與現有進度「智慧合併」嗎？（按確定進行合併，取消則放棄匯入）')) return;
      const normalized = { ...defaults(), ...parsed };
      if (!parsed.mastery && parsed.done) {
        normalized.mastery = {};
        for (const [k, v] of Object.entries(parsed.done)) if (v) normalized.mastery[k] = 2;
      }
      state = window.ELSync.mergeState(state, normalized);
      save();
      render();
      notify('備份匯入並合併完成！');
    } catch {
      notify('備份檔格式無效，未變更資料。');
    }
  };

  window._addCustom = function () {
    const title = (document.getElementById('ctitle')?.value || '').trim();
    const en = (document.getElementById('cen')?.value || '').trim();
    const formula = (document.getElementById('cformula')?.value || '').trim();
    const body = (document.getElementById('cbody')?.value || '').trim();
    if (!title || !body) {
      notify('請填入教材標題與核心內容');
      return;
    }
    const id = 'C' + String(Date.now()).slice(-6);
    state.custom.push({
      id,
      group: 'custom',
      title,
      en: en || 'Custom Engineering Note',
      keywords: en,
      theory: body,
      formula: formula || '請依原文整理核心公式與適用假設',
      case: '可於筆記區補充實際電路或實測案例。',
      lab: '記錄驗證步驟、量測設備與規格限值。',
      pitfall: '記錄此主題最常見的設計或除錯陷阱。',
      interview: `請用 90 秒說明「${title}」的核心機制與實務考量。`,
      answer: '依核心原理、設計取捨、量測證據與結果結構化說明。',
      question: `關於「${title}」，下列哪項驗證方式最可靠？`,
      options: ['結合公式估算、單變因受控實測與原始數據紀錄', '僅憑直覺跳過量測直接量產', '只看單一室溫空載數據', '忽略元件容差與寄生參數'],
      updatedAt: new Date().toISOString()
    });
    save();
    openLesson(id);
    notify(`已新增自訂教材 ${id}`);
  };

  window._resetData = function () {
    if (!confirm('確定清除本機所有學習進度、筆記與自訂教材？建議先匯出 JSON 備份。')) return;
    state = defaults();
    quizSession = null;
    flashSession = null;
    save({ skipSync: true });
    go('home');
    notify('本機資料已重置');
  };

  // Global Command Palette (⌘K)
  window.openCmdPalette = function () {
    const modal = document.getElementById('cmd-modal');
    const inp = document.getElementById('cmd-input');
    modal.classList.remove('hidden');
    inp.value = '';
    renderCmdResults('');
    setTimeout(() => inp.focus(), 20);
  };

  window.closeCmdPalette = function () {
    document.getElementById('cmd-modal').classList.add('hidden');
  };

  window.renderCmdResults = function (q) {
    const query = (q || '').toLowerCase().trim();
    const hits = all().filter(x => {
      if (!query) return priority.includes(x.id);
      return [x.id, x.title, x.en, x.keywords, x.formula, x.interview, state.notes[x.id] || ''].join(' ').toLowerCase().includes(query);
    }).slice(0, 14);

    document.getElementById('cmd-results').innerHTML = hits.map(x => `
      <button class="cmd-item" onclick="closeCmdPalette();openLesson('${x.id}')">
        <span class="tag">${esc(x.id)}</span>
        <span style="flex:1"><b>${esc(x.title)}</b><br><small class="muted">${esc(x.en)}</small></span>
        ${masteryTag(x.id)}
      </button>`).join('') || '<div class="empty">找不到相關教材或筆記</div>';
  };

  // Main Render
  function render() {
    if (page !== 'lesson' && window.ELTutor) window.ELTutor.destroy();
    updateChrome();
    const views = { home, library, lesson, plan, quiz, interview, tools, resources, settings };
    const viewEl = document.getElementById('view');
    if (viewEl) viewEl.innerHTML = (views[page] || home)();

    if (page === 'library') listUpdate();
    if (page === 'lesson') {
      const x = get(current);
      if (x) {
        if (window.ELTutor) window.ELTutor.mount(x);
        renderOptions(x, 'lessonquiz');
      }
      updateTimerUI();
    }
    if (page === 'interview') window._interviewList();
    if (page === 'tools') calcs.forEach((_, i) => window._calc(i));
    if (page === 'quiz' && quizSession && get(quizSession.ids[quizSession.index])) {
      renderOptions(get(quizSession.ids[quizSession.index]), 'sessionquiz', ok => {
        if (ok) quizSession.correct++;
        else quizSession.missed.push(quizSession.ids[quizSession.index]);
        const nextBtn = document.getElementById('qnext');
        if (nextBtn) nextBtn.disabled = false;
      });
    }
  }
  window.render = render;

  // Keyboard shortcuts (⌘K search, Space/1-4 in Flashcard mode, ESC close modal)
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmdPalette();
      return;
    }
    if (e.key === 'Escape') {
      closeCmdPalette();
      closeSkillModal();
      return;
    }
    if (page === 'quiz' && flashSession && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
      if (e.code === 'Space' && !flashSession.flipped) {
        e.preventDefault();
        window._flipCard();
      } else if (flashSession.flipped && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        window._rateFlash(Number(e.key));
      }
    }
  });

  // Hash navigation support
  function applyHashRoute() {
    const h = window.location.hash || '';
    if (h.startsWith('#lesson/')) {
      const id = h.slice(8);
      if (get(id)) { current = id; page = 'lesson'; render(); return; }
    }
    const clean = h.replace(/^#/, '');
    if (['home', 'library', 'plan', 'quiz', 'interview', 'tools', 'resources', 'settings'].includes(clean)) {
      page = clean;
      render();
    }
  }
  window.addEventListener('hashchange', applyHashRoute);

  // Sync lifecycle hooks
  window.addEventListener('online', () => {
    if (window.ELSync?.isConfigured()) {
      notify('網路已恢復，正在自動同步雲端資料…');
      window.ELSync.syncNow(() => state, applyMergedState, { silent: true });
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (!window.ELSync) return;
    if (document.visibilityState === 'visible') {
      window.ELSync.maybePullOnFocus(() => state, applyMergedState);
    } else if (document.visibilityState === 'hidden') {
      window.ELSync.flushOnHide(() => state);
    }
  });

  window.addEventListener('pagehide', () => {
    if (window.ELSync) window.ELSync.flushOnHide(() => state);
  });

  window.addEventListener('pageshow', () => {
    if (window.ELSync) window.ELSync.maybePullOnFocus(() => state, applyMergedState);
  });

  window.addEventListener('focus', () => {
    if (window.ELSync) window.ELSync.maybePullOnFocus(() => state, applyMergedState);
  });

  // Register Service Worker for offline PWA
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Boot: Check pairing link first, then route, then initial sync pull
  const paired = window.ELSync?.tryConsumePairingHash();
  applyHashRoute();
  render();

  if (paired) {
    notify('跨裝置配對成功！正在從 GitHub 載入你的學習紀錄…');
    window.ELSync.syncNow(() => state, applyMergedState, { silent: true }).then(r => {
      if (r.ok) notify('跨裝置同步完成！你可以立即繼續學習。');
    });
  } else if (window.ELSync?.isConfigured()) {
    window.ELSync.syncNow(() => state, applyMergedState, { silent: true });
  }
})();
