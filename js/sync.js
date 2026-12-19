// Engineering Lab v2.0 — Private GitHub Gist Cross-Device Sync & Smart Merge Engine
// Token stays strictly in local browser storage (never committed, never sent to third parties).

window.ELSync = (() => {
  const CFG_KEY = 'felix-engineering-lab-sync-cfg';
  const DEVICE_ID_KEY = 'felix-engineering-lab-device-id';
  const DEFAULT_GIST_ID = 'f14aa4bd13cec9d6907a11d3187a426b';
  const GIST_FILENAME = 'engineering-lab-felix-sync.json';
  const GIST_DESC = 'Engineering Lab (Felix) — Cross-Device Learning Sync Data';
  const API = 'https://api.github.com';

  let status = 'idle'; // idle | syncing | ok | offline | error
  let statusMsg = '';
  let pushTimer = null;
  let lastPullAt = 0;

  function detectDeviceName() {
    const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
    if (/iPhone/i.test(ua)) return 'iPhone (iOS)';
    if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1)) return 'iPad (iPadOS)';
    if (/Android/i.test(ua)) {
      const isTablet = !/Mobile/i.test(ua) || (typeof window !== 'undefined' && Math.min(window.screen?.width || 0, window.screen?.height || 0) >= 600);
      return isTablet ? 'Android 平板' : 'Android 手機';
    }
    if (/Macintosh|Mac OS X/i.test(ua)) return 'MacBook / macOS';
    if (/Windows/i.test(ua)) return 'Windows PC';
    return '網頁裝置';
  }

  function getDeviceInfo() {
    let id = '';
    try {
      id = localStorage.getItem(DEVICE_ID_KEY) || '';
      if (!id) {
        id = 'D_' + Math.random().toString(36).slice(2, 10);
        localStorage.setItem(DEVICE_ID_KEY, id);
      }
    } catch {
      id = 'D_TEMP';
    }
    return { id, name: detectDeviceName() };
  }

  function loadCfg() {
    try {
      const raw = localStorage.getItem(CFG_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        token: parsed.token || '',
        gistId: parsed.gistId || DEFAULT_GIST_ID,
        lastSync: parsed.lastSync || '',
        autoSync: parsed.autoSync !== false,
        pendingPush: Boolean(parsed.pendingPush)
      };
    } catch {
      return { token: '', gistId: DEFAULT_GIST_ID, lastSync: '', autoSync: true, pendingPush: false };
    }
  }

  function saveCfg(cfg) {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch {}
  }

  function isConfigured() {
    const c = loadCfg();
    return Boolean(c.token && c.token.trim().length > 10);
  }

  function normalizeToken(raw) {
    let t = String(raw || '').replace(/[\u200B-\u200D\uFEFF\r\n]/g, '').trim();
    t = t.replace(/^["'`]+|["'`]+$/g, '').trim();
    t = t.replace(/^(?:Bearer|token)\s+/i, '').trim();
    return t;
  }

  function validateTokenFormat(raw) {
    const t = normalizeToken(raw);
    if (!t) return { ok: false, msg: '請先貼上 GitHub Token（以 ghp_ 開頭）' };
    if (/^AIza/i.test(t)) return { ok: false, msg: '你貼到的是 Gemini API Key，請改貼到下方的「Gemini 金鑰」欄位；此處需貼 GitHub ghp_ 開頭的 Token！' };
    if (/^[0-9a-f]{32}$/i.test(t)) return { ok: false, msg: '你貼到的是 Gist ID，不是 GitHub Token！Token 應以 ghp_ 開頭（約 40 碼）。' };
    if (/^https?:\/\//i.test(t)) return { ok: false, msg: '你貼到的是網址，請貼上 GitHub 產生的 ghp_ 開頭 Token 字串。' };
    if (!/^(ghp_|gho_|ghu_|github_pat_)/.test(t)) {
      return { ok: false, msg: `格式不符（開頭為「${t.slice(0, 4)}…」，長度 ${t.length}，可能是瀏覽器自動填入了密碼！正確的 GitHub Token 應以 ghp_ 開頭，請點 👁 檢查內容）` };
    }
    return { ok: true, token: t };
  }

  function headers(token, isWrite = false) {
    const h = {
      'Accept': 'application/vnd.github+json',
      'Authorization': `Bearer ${normalizeToken(token)}`,
      'X-GitHub-Api-Version': '2022-11-28'
    };
    if (isWrite) h['Content-Type'] = 'application/json';
    return h;
  }

  // Smart lesson-granular merge between local and remote states
  function mergeState(local, remote) {
    if (!remote || typeof remote !== 'object') return local;
    const out = JSON.parse(JSON.stringify(local));
    const lMeta = local.meta || {};
    const rMeta = remote.meta || {};
    out.meta = { ...lMeta };

    const allIds = new Set([
      ...Object.keys(local.mastery || {}), ...Object.keys(remote.mastery || {}),
      ...Object.keys(local.done || {}), ...Object.keys(remote.done || {}),
      ...Object.keys(local.bookmarks || {}), ...Object.keys(remote.bookmarks || {}),
      ...Object.keys(local.notes || {}), ...Object.keys(remote.notes || {}),
      ...Object.keys(local.checklist || {}), ...Object.keys(remote.checklist || {}),
      ...Object.keys(lMeta), ...Object.keys(rMeta)
    ]);

    for (const id of allIds) {
      const lt = lMeta[id] || '';
      const rt = rMeta[id] || '';
      const remoteNewer = rt && (!lt || rt > lt);

      // Mastery & Done
      const lm = Number(local.mastery?.[id] ?? (local.done?.[id] ? 2 : 0));
      const rm = Number(remote.mastery?.[id] ?? (remote.done?.[id] ? 2 : 0));
      const chosenM = remoteNewer ? rm : (lt ? lm : Math.max(lm, rm));
      if (chosenM > 0) out.mastery[id] = chosenM;
      else delete out.mastery[id];
      if (chosenM >= 2) out.done[id] = true;
      else delete out.done[id];

      // Bookmarks
      if (remoteNewer) {
        if (remote.bookmarks?.[id]) out.bookmarks[id] = true;
        else delete out.bookmarks[id];
      } else if (!lt && remote.bookmarks?.[id]) {
        out.bookmarks[id] = true;
      }

      // Checklist (union if no timestamp, else newer wins)
      const lc = Array.isArray(local.checklist?.[id]) ? local.checklist[id] : null;
      const rc = Array.isArray(remote.checklist?.[id]) ? remote.checklist[id] : null;
      if (remoteNewer && rc) out.checklist[id] = rc;
      else if (!lc && rc) out.checklist[id] = rc;
      else if (lc && rc && !lt && !rt) out.checklist[id] = lc.map((v, i) => Boolean(v || rc[i]));

      // Notes (keep newer non-empty, or if remote is newer keep remote)
      const ln = local.notes?.[id] || '';
      const rn = remote.notes?.[id] || '';
      if (remoteNewer) {
        if (rn) out.notes[id] = rn;
        else delete out.notes[id];
      } else if (!ln && rn) {
        out.notes[id] = rn;
      }

      // Pinned YouTube videos
      out.videos = out.videos || {};
      const lv = local.videos?.[id] || '';
      const rv = remote.videos?.[id] || '';
      if (remoteNewer) {
        if (rv) out.videos[id] = rv;
        else delete out.videos[id];
      } else if (!lv && rv) {
        out.videos[id] = rv;
      }

      if (rt > lt) out.meta[id] = rt;
    }

    // Quiz history: newer date wins, keep max wrongCount
    const qIds = new Set([...Object.keys(local.quiz || {}), ...Object.keys(remote.quiz || {})]);
    for (const id of qIds) {
      const lq = local.quiz?.[id];
      const rq = remote.quiz?.[id];
      if (!lq && rq) out.quiz[id] = rq;
      else if (lq && rq) {
        const pick = (rq.date || '') > (lq.date || '') ? { ...rq } : { ...lq };
        pick.wrongCount = Math.max(Number(lq.wrongCount) || 0, Number(rq.wrongCount) || 0);
        out.quiz[id] = pick;
      }
    }

    // SRS schedule: newer lastReview wins
    const sIds = new Set([...Object.keys(local.srs || {}), ...Object.keys(remote.srs || {})]);
    for (const id of sIds) {
      const ls = local.srs?.[id];
      const rs = remote.srs?.[id];
      if (!ls && rs) out.srs[id] = rs;
      else if (ls && rs && (rs.lastReview || '') > (ls.lastReview || '')) out.srs[id] = rs;
    }

    // Study sessions: deduplicate by unique session id (exact additive merge across devices!)
    const sessMap = new Map();
    for (const s of [...(local.sessions || []), ...(remote.sessions || [])]) {
      if (s && s.id) sessMap.set(s.id, s);
    }
    out.sessions = Array.from(sessMap.values()).sort((a, b) => (a.date || '').localeCompare(b.date || ''));

    // Custom lessons: union by id, newer updatedAt wins
    const cMap = new Map();
    for (const c of (local.custom || [])) if (c && c.id) cMap.set(c.id, c);
    for (const c of (remote.custom || [])) {
      if (!c || !c.id) continue;
      const ex = cMap.get(c.id);
      if (!ex || (c.updatedAt || '') > (ex.updatedAt || '')) cMap.set(c.id, c);
    }
    out.custom = Array.from(cMap.values());

    // Interview plans: union by id, newer updatedAt wins + merge studyDone
    const pMap = new Map();
    for (const p of (local.interviewPlans || [])) if (p && p.id) pMap.set(p.id, JSON.parse(JSON.stringify(p)));
    for (const p of (remote.interviewPlans || [])) {
      if (!p || !p.id) continue;
      const ex = pMap.get(p.id);
      if (!ex) pMap.set(p.id, JSON.parse(JSON.stringify(p)));
      else {
        const chosen = (p.updatedAt || '') > (ex.updatedAt || '') ? JSON.parse(JSON.stringify(p)) : ex;
        chosen.studyDone = { ...(ex.studyDone || {}), ...(p.studyDone || {}) };
        pMap.set(p.id, chosen);
      }
    }
    out.interviewPlans = Array.from(pMap.values()).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

    // Interview exam logs: deduplicate by id, newest first
    const ilMap = new Map();
    for (const l of [...(local.interviewLogs || []), ...(remote.interviewLogs || [])]) {
      if (l && l.id) ilMap.set(l.id, l);
    }
    out.interviewLogs = Array.from(ilMap.values()).sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 60);

    // Weakness DB: per-key timestamped merge
    out.weaknessDb = { ...(local.weaknessDb || {}) };
    for (const [k, rv] of Object.entries(remote.weaknessDb || {})) {
      const lv = out.weaknessDb[k];
      if (!lv) out.weaknessDb[k] = rv;
      else {
        const lTime = lv.resolvedAt || lv.lastWrong || '';
        const rTime = rv.resolvedAt || rv.lastWrong || '';
        const pick = rTime > lTime ? { ...rv } : { ...lv };
        pick.wrongCount = Math.max(Number(lv.wrongCount) || 0, Number(rv.wrongCount) || 0);
        out.weaknessDb[k] = pick;
      }
    }

    // Connected devices roster: keep latest lastSeen per device
    out.devices = { ...(local.devices || {}) };
    for (const [did, rv] of Object.entries(remote.devices || {})) {
      const lv = out.devices[did];
      if (!lv || (rv?.lastSeen || '') > (lv?.lastSeen || '')) out.devices[did] = rv;
    }

    // Skills radar: newer updatedAt wins
    if (remote.skills && (!local.skills?.updatedAt || (remote.skills.updatedAt || '') > (local.skills.updatedAt || ''))) {
      out.skills = remote.skills;
    }

    // Weekly goal & last lesson
    if ((remote.updatedAt || '') > (local.updatedAt || '')) {
      if (remote.last) out.last = remote.last;
      if (remote.weeklyGoalHours) out.weeklyGoalHours = remote.weeklyGoalHours;
    }

    out.updatedAt = new Date().toISOString();
    return out;
  }

  async function verifyToken(token) {
    const chk = validateTokenFormat(token);
    if (!chk.ok) throw new Error(chk.msg);
    const res = await fetch(`${API}/user`, { headers: headers(chk.token, false), cache: 'no-store' });
    if (res.status === 401) {
      throw new Error(`GitHub 拒絕此 Token（401 Bad credentials，開頭 ${chk.token.slice(0, 6)}… 長度 ${chk.token.length}）。請確認是否已過期、被撤銷或複製不完整，建議重新產生一支勾選 gist 的 Classic Token。`);
    }
    if (!res.ok) throw new Error(`驗證 Token 失敗 (HTTP ${res.status})`);
    const scopes = res.headers.get('x-oauth-scopes') || '';
    const user = await res.json();
    if (scopes && !/\bgist\b/.test(scopes) && !chk.token.startsWith('github_pat_')) {
      throw new Error(`Token 有效（帳號 ${user.login}），但缺少 gist 權限（目前權限：${scopes || '無'}）！請重新勾選 gist 產生新 Token。`);
    }
    return { login: user.login, scopes, token: chk.token };
  }

  async function findExistingGist(token) {
    const res = await fetch(`${API}/gists?per_page=50`, { headers: headers(token, false), cache: 'no-store' });
    if (!res.ok) throw new Error(`GitHub API ${res.status}（請確認 Token 是否具備 gist 權限）`);
    const list = await res.json();
    const match = list.find(g => g.files && g.files[GIST_FILENAME]);
    return match ? match.id : '';
  }

  async function createGist(token, stateObj) {
    const res = await fetch(`${API}/gists`, {
      method: 'POST',
      headers: headers(token, true),
      body: JSON.stringify({
        description: GIST_DESC,
        public: false,
        files: { [GIST_FILENAME]: { content: JSON.stringify(stateObj, null, 2) } }
      })
    });
    if (!res.ok) throw new Error(`建立私有 Gist 失敗 (${res.status})`);
    const data = await res.json();
    return data.id;
  }

  async function fetchGistState(token, gistId) {
    const res = await fetch(`${API}/gists/${encodeURIComponent(gistId)}`, {
      headers: headers(token, false),
      cache: 'no-store'
    });
    if (res.status === 401) throw new Error('AUTH_401');
    if (!res.ok) throw new Error(`讀取 Gist 失敗 (${res.status})`);
    const data = await res.json();
    const file = data.files?.[GIST_FILENAME] || Object.values(data.files || {})[0];
    if (!file) return null;
    let raw = file.content;
    if (file.truncated && file.raw_url) {
      const r2 = await fetch(file.raw_url, { cache: 'no-store' });
      raw = await r2.text();
    }
    return JSON.parse(raw);
  }

  async function updateGistState(token, gistId, stateObj, { keepalive = false } = {}) {
    const res = await fetch(`${API}/gists/${encodeURIComponent(gistId)}`, {
      method: 'PATCH',
      headers: headers(token, true),
      keepalive,
      body: JSON.stringify({
        description: GIST_DESC,
        files: { [GIST_FILENAME]: { content: JSON.stringify(stateObj, null, 2) } }
      })
    });
    if (!res.ok) throw new Error(`更新雲端 Gist 失敗 (${res.status})`);
  }

  function stampCurrentDevice(stateObj) {
    const dev = getDeviceInfo();
    stateObj.devices = stateObj.devices || {};
    stateObj.devices[dev.id] = { name: dev.name, lastSeen: new Date().toISOString() };
    return stateObj;
  }

  function setStatus(s, msg = '') {
    status = s;
    statusMsg = msg;
    if (typeof window.onSyncStatusChange === 'function') window.onSyncStatusChange(status, statusMsg);
  }

  // Full bidirectional sync: Pull -> Smart Merge -> Push
  async function syncNow(getState, applyMergedState, { silent = false } = {}) {
    const cfg = loadCfg();
    if (!cfg.token) {
      setStatus('idle', '未設定雲端同步');
      return { ok: false, reason: 'not_configured' };
    }
    if (!navigator.onLine) {
      cfg.pendingPush = true;
      saveCfg(cfg);
      setStatus('offline', '目前離線，恢復連線將自動同步');
      return { ok: false, reason: 'offline' };
    }

    setStatus('syncing', '正在同步至 GitHub Private Gist…');
    try {
      const cleanToken = normalizeToken(cfg.token);
      if (!silent) {
        await verifyToken(cleanToken);
      }
      cfg.token = cleanToken;
      let gistId = (cfg.gistId || '').trim();
      const localState = stampCurrentDevice(getState());

      if (!gistId) {
        gistId = await findExistingGist(cfg.token);
      }

      if (!gistId) {
        gistId = await createGist(cfg.token, localState);
        cfg.gistId = gistId;
        cfg.lastSync = new Date().toISOString();
        cfg.pendingPush = false;
        saveCfg(cfg);
        lastPullAt = Date.now();
        setStatus('ok', '已建立私有雲端備份並同步');
        return { ok: true, created: true, gistId };
      }

      let remoteState = null;
      try {
        remoteState = await fetchGistState(cfg.token, gistId);
      } catch {
        // Fallback: auto-discover existing gist by filename if preset ID not found
        const found = await findExistingGist(cfg.token);
        if (found) {
          gistId = found;
          remoteState = await fetchGistState(cfg.token, gistId);
        } else {
          gistId = await createGist(cfg.token, localState);
          cfg.gistId = gistId;
          cfg.lastSync = new Date().toISOString();
          cfg.pendingPush = false;
          saveCfg(cfg);
          lastPullAt = Date.now();
          setStatus('ok', '已建立私有雲端備份並同步');
          return { ok: true, created: true, gistId };
        }
      }

      const merged = stampCurrentDevice(remoteState ? mergeState(localState, remoteState) : localState);
      applyMergedState(merged);
      await updateGistState(cfg.token, gistId, merged);

      cfg.gistId = gistId;
      cfg.lastSync = new Date().toISOString();
      cfg.pendingPush = false;
      saveCfg(cfg);
      lastPullAt = Date.now();
      setStatus('ok', '雲端已同步');
      return { ok: true, gistId };
    } catch (err) {
      setStatus('error', err.message || '同步失敗');
      if (!silent) throw err;
      return { ok: false, error: err.message };
    }
  }

  function flushOnHide(getState) {
    const cfg = loadCfg();
    if (!cfg.token || !cfg.gistId || !cfg.autoSync || !navigator.onLine) return;
    if (!pushTimer && !cfg.pendingPush) return;
    clearTimeout(pushTimer);
    pushTimer = null;
    try {
      const payload = stampCurrentDevice(getState());
      updateGistState(cfg.token, cfg.gistId, payload, { keepalive: true }).catch(() => {});
    } catch {}
  }

  function schedulePush(getState, applyMergedState) {
    const cfg = loadCfg();
    if (!cfg.token || !cfg.autoSync) return;
    if (!navigator.onLine) {
      cfg.pendingPush = true;
      saveCfg(cfg);
      setStatus('offline', '離線暫存中');
      return;
    }
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      pushTimer = null;
      syncNow(getState, applyMergedState, { silent: true });
    }, 2200);
  }

  function maybePullOnFocus(getState, applyMergedState) {
    const cfg = loadCfg();
    if (!cfg.token || !cfg.autoSync || !navigator.onLine) return;
    if (Date.now() - lastPullAt < 20000 && !cfg.pendingPush) return;
    syncNow(getState, applyMergedState, { silent: true });
  }

  // Pairing URL helper (keeps token in URL hash only, strips immediately on arrival)
  function buildPairingUrl() {
    const cfg = loadCfg();
    if (!cfg.token) return '';
    const payload = JSON.stringify({ t: cfg.token.trim(), g: (cfg.gistId || '').trim() });
    const b64 = btoa(unescape(encodeURIComponent(payload))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const base = window.location.origin + window.location.pathname;
    return `${base}#pair=${b64}`;
  }

  function tryConsumePairingHash() {
    const h = window.location.hash || '';
    if (!h.startsWith('#pair=')) return false;
    try {
      let b64 = h.slice(6).replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const json = decodeURIComponent(escape(atob(b64)));
      const data = JSON.parse(json);
      if (data && typeof data.t === 'string' && data.t.length > 10) {
        const cfg = loadCfg();
        cfg.token = data.t.trim();
        if (typeof data.g === 'string') cfg.gistId = data.g.trim();
        cfg.autoSync = true;
        saveCfg(cfg);
        history.replaceState(null, '', window.location.pathname + window.location.search);
        return true;
      }
    } catch {}
    return false;
  }

  return {
    DEFAULT_GIST_ID,
    normalizeToken,
    validateTokenFormat,
    verifyToken,
    loadCfg,
    saveCfg,
    isConfigured,
    getDeviceInfo,
    mergeState,
    syncNow,
    flushOnHide,
    schedulePush,
    maybePullOnFocus,
    buildPairingUrl,
    tryConsumePairingHash,
    getStatus: () => ({ status, statusMsg })
  };
})();
