// Engineering Lab v2.2 — Company Interview Prep Command Center & Real-Time Weakness Database
// 4-Stage Pipeline:
// 1. Target Company & Role Input -> Live Web Search (Gemini Google Grounding) / Smart IC Archetype Engine
// 2. Custom Study Curriculum Pack (with progress & links to AI Whiteboard Videos)
// 3. Next Page: Mock Exam & Step-by-Step Solution Analysis -> Auto-logs History & Weakness DB
// 4. Unified Weakness Database & Proactive Study Reminders (synced via GitHub Private Gist)

window.ELInterview = (() => {
  let subTab = 'setup'; // 'setup' | 'study' | 'exam' | 'weakness'
  let activePlanId = null;
  let searching = false;
  let searchStatus = '';
  let examSession = null; // { mode: 'plan'|'weakness', planId, company, role, items:[], index:0, answers:[], finished:false }

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = arr => arr.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);

  function getState() { return window._getAppState(); }
  function commitState() { window._commitAppState(); }
  function notify(m) { if (typeof window._notify === 'function') window._notify(m); }
  function allLessons() { return [...(window.EL_LESSONS || []), ...(getState().custom || [])]; }
  function getLesson(id) { return allLessons().find(x => x.id === id); }

  function ensureInterviewState() {
    const st = getState();
    if (!Array.isArray(st.interviewPlans)) st.interviewPlans = [];
    if (!Array.isArray(st.interviewLogs)) st.interviewLogs = [];
    if (!st.weaknessDb || typeof st.weaknessDb !== 'object') st.weaknessDb = {};
    if (!activePlanId && st.interviewPlans.length) activePlanId = st.interviewPlans[0].id;
    return st;
  }

  function getActivePlan() {
    const st = ensureInterviewState();
    return st.interviewPlans.find(p => p.id === activePlanId) || st.interviewPlans[0] || null;
  }

  // Match role keywords to relevant engineering groups & lessons
  function inferRoleFocus(roleText) {
    const r = (roleText || '').toLowerCase();
    const groups = [];
    const extraLessons = [];
    if (/si|pi|signal|integrity|高速|pcb|layout/.test(r)) {
      groups.push(3, 4, 5, 6);
      extraLessons.push('L16', 'L17', 'L18', 'L19', 'L20', 'L21', 'L22', 'L26', 'L27', 'L28');
    }
    if (/power|電源|pmic|analog|類比|buck|ldo/.test(r)) {
      groups.push(0, 2, 4);
      extraLessons.push('L01', 'L04', 'L05', 'L11', 'L12', 'L13', 'L14', 'L15', 'L21', 'L24');
    }
    if (/valid|矽後|驗證|bring|ae|fae|系統|system|hw|硬體|rd/.test(r)) {
      groups.push(2, 3, 4, 6, 8);
      extraLessons.push('L12', 'L16', 'L21', 'L23', 'L25', 'L31', 'L32', 'L41', 'L43', 'L44', 'L45');
    }
    if (/rtl|digital|ic|asic|數位|fpga|verilog|verification/.test(r)) {
      groups.push(1, 9, 10);
      extraLessons.push('L06', 'L07', 'L08', 'L46', 'L47', 'L48', 'L49', 'L50', 'F03', 'F06', 'F12', 'F15');
    }
    if (/emc|emi|esd|安規|射頻|rf/.test(r)) {
      groups.push(3, 5, 7, 8);
      extraLessons.push('L16', 'L19', 'L27', 'L36', 'L37', 'L38', 'L39', 'L40', 'L41');
    }
    if (/nand|flash|ssd|storage|ddr|儲存/.test(r)) {
      groups.push(3, 4, 6, 8);
      extraLessons.push('L20', 'L24', 'L32', 'L33', 'L35', 'L42', 'L44');
    }
    if (!groups.length) {
      groups.push(2, 3, 4, 5, 8);
      extraLessons.push('L12', 'L16', 'L18', 'L21', 'L26', 'L27', 'L41', 'L43', 'L44', 'L45');
    }
    return { groups: [...new Set(groups)], lessons: [...new Set(extraLessons)] };
  }

  // Offline smart plan generator (zero API key required)
  function buildOfflinePlan(company, role, interviewDate) {
    const profiles = window.EL_COMPANY_PROFILES || [];
    const matched = profiles.find(p => p.match.test(company));
    const roleFocus = inferRoleFocus(role);

    const targetLessons = [...new Set([
      ...(matched ? matched.priorityLessons : []),
      ...roleFocus.lessons
    ])].slice(0, 10);

    const focusGroups = [...new Set([
      ...(matched ? matched.focusGroups : []),
      ...roleFocus.groups
    ])];

    // Past questions: combine company profile + role-matched lessons
    const pastQuestions = [];
    if (matched) {
      matched.pastQuestions.forEach(item => pastQuestions.push({ ...item }));
    }
    for (const lid of targetLessons) {
      if (pastQuestions.length >= 8) break;
      if (pastQuestions.some(p => p.lessonId === lid)) continue;
      const l = getLesson(lid);
      if (!l) continue;
      pastQuestions.push({
        q: l.interview,
        domain: (window.EL_GROUPS || [])[l.group] || '硬體核心',
        lessonId: l.id,
        diff: (window.EL_PRIORITY || []).includes(l.id) ? '高頻必考' : '核心考點',
        keyPoints: l.answer
      });
    }

    // Build structured study modules from targetLessons
    const studyModules = targetLessons.slice(0, 7).map((lid, idx) => {
      const l = getLesson(lid);
      const tMeta = window.EL_TUTOR_DATA?.[lid] || {};
      return {
        id: `SM_${lid}`,
        order: idx + 1,
        lessonId: lid,
        domain: (window.EL_GROUPS || [])[l?.group] || '硬體核心',
        title: l ? `${l.id}｜${l.title}` : lid,
        whyAsked: `針對「${company} · ${role}」高頻考點，面試官常從此單元的物理機制與實板除錯切入追問。`,
        coreConcept: tMeta.analogy || l?.theory || '',
        formula: l?.formula || '',
        trap: l?.pitfall || '務必確認元件寄生參數、最差溫度角落與量測探棒設定。',
        interviewTip: tMeta.keyTakeaway || l?.answer || ''
      };
    });

    // Build mock exam quiz bank (8 realistic 4-option scenario questions with deep analysis)
    const bank = window.EL_INTERVIEW_QUIZ_BANK || [];
    const prioritizedBank = [
      ...bank.filter(q => focusGroups.includes(q.group) || targetLessons.includes(q.lessonId)),
      ...bank.filter(q => !focusGroups.includes(q.group) && !targetLessons.includes(q.lessonId))
    ];
    const quizQuestions = prioritizedBank.slice(0, 6).map(q => ({
      id: q.id,
      domain: q.domain,
      lessonId: q.lessonId,
      q: q.q,
      options: [...q.options],
      analysis: q.analysis
    }));

    // Add 2 tailored lesson-level questions for extra role precision
    for (const lid of targetLessons) {
      if (quizQuestions.length >= 8) break;
      if (quizQuestions.some(x => x.lessonId === lid)) continue;
      const l = getLesson(lid);
      if (!l) continue;
      quizQuestions.push({
        id: `LQ_${l.id}`,
        domain: (window.EL_GROUPS || [])[l.group] || '硬體核心',
        lessonId: l.id,
        q: `【${role} 基礎檢核】${l.question}`,
        options: [...l.options],
        analysis: `核心機制：${l.theory}｜公式：${l.formula}｜實務案例：${l.case}`
      });
    }

    const qEnc = encodeURIComponent(`${company} ${role} 面試 考古題 心得`);
    const pttEnc = encodeURIComponent(`site:ptt.cc/bbs/Tech_Job ${company} ${role.split(' ')[0]} 面試`);
    const dcardEnc = encodeURIComponent(`site:dcard.tw ${company} ${role.split(' ')[0]} 面試`);
    const gdEnc = encodeURIComponent(`site:glassdoor.com ${company} ${role} interview questions`);

    return {
      id: 'IP_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      company: company.trim(),
      role: role.trim(),
      interviewDate: interviewDate || '',
      mode: 'offline',
      experienceSummary: matched
        ? matched.style
        : `針對「${company}」的「${role}」職務，系統已依職缺核心關鍵字整理出對應的面試考向：著重基礎物理推導、實板量測證據（示波器/TDR/VNA）、單變因 Root Cause Analysis（RCA）與實戰設計取捨。建議同步點選下方 PTT / Dcard / Glassdoor 直搜連結補充該部門近期面經，或於設定頁填入免費 Gemini API Key 開啟「即時聯網搜尋考古題」。`,
      rounds: matched
        ? matched.rounds
        : ['專業基礎筆試或白板推導（45–60 分鐘）', '部門技術面談：深挖履歷專案與 Debug 波形證據', '主管面談：設計取捨、跨團隊協作與技術英文口述'],
      sources: [
        { title: `Google 搜尋「${company} ${role} 面試考古題」`, url: `https://www.google.com/search?q=${qEnc}` },
        { title: `PTT Tech_Job 版搜尋「${company}」面試心得`, url: `https://www.google.com/search?q=${pttEnc}` },
        { title: `Dcard 科技業版搜尋「${company}」面經`, url: `https://www.google.com/search?q=${dcardEnc}` },
        { title: `Glassdoor 搜尋「${company}」英文面試題`, url: `https://www.google.com/search?q=${gdEnc}` }
      ],
      pastQuestions,
      studyModules,
      quizQuestions,
      studyDone: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  // Live Web-Grounded Research via Gemini 2.5 Flash + Google Search tool
  async function buildLiveWebPlan(company, role, interviewDate, apiKey) {
    const validIds = allLessons().map(l => `${l.id}:${l.title}`).slice(0, 70).join(', ');
    const prompt = `你是一位頂尖硬體研發 / IC Design House 面試教練。
請務必使用 Google 搜尋查詢網路上（包含 PTT Tech_Job、Dcard 科技業版、Glassdoor、Blind、部落格面經等公開資訊）關於「${company}」的「${role}」職缺真實面試經驗、面試流程與常見考古題。

請整合真實網路資訊並搭配站內教材編號（可用編號清單：${validIds}），以繁體中文輸出一個「純 JSON 物件」（不要任何 markdown 標記或額外文字），格式嚴格如下：
{
  "experienceSummary": "150字內摘要該公司此職缺在網路上的面試風格、技術側重與錄取關鍵",
  "rounds": ["第一關流程說明", "第二關流程說明", "第三關流程說明"],
  "pastQuestions": [
    {
      "q": "真實高頻面試考古題（6至8題，含技術深挖或白板題）",
      "domain": "對應領域（從：電子學與類比、數位電路、Power 電源設計、SI 訊號完整性、PI 電源完整性、PCB Layout / DFM、高速介面與儲存、EMI / EMC、量測、驗證與 Debug、IC Design / ASIC、FPGA 與工程程式 中選一）",
      "lessonId": "最接近的站內課號如 L16 或 F03",
      "diff": "高頻必考 或 進階追問",
      "keyPoints": "簡潔高分答題關鍵點與物理依據"
    }
  ],
  "studyModules": [
    {
      "id": "SM_1",
      "order": 1,
      "lessonId": "L16",
      "domain": "對應領域",
      "title": "學習單元標題（共 5 至 6 個精選衝刺教材）",
      "whyAsked": "為什麼這家公司面試常考這個單元",
      "coreConcept": "淺顯易懂的核心原理重點（80字內）",
      "formula": "必背核心公式或設計準則",
      "trap": "面試官最愛追問的踩坑盲點",
      "interviewTip": "90秒面試高分切入一句話"
    }
  ],
  "quizQuestions": [
    {
      "id": "GQ_1",
      "domain": "對應領域",
      "lessonId": "L16",
      "q": "情境式實戰單選題（共 6 至 8 題，緊扣上述考古題與教材）",
      "options": ["唯一正確的專業答案（務必放第1項）", "逼真工程干擾選項2", "逼真工程干擾選項3", "逼真工程干擾選項4"],
      "analysis": "詳細解題分析：解釋為何正解正確、公式依據，以及其餘選項錯在哪裡"
    }
  ]
}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
        generationConfig: { temperature: 0.35 }
      })
    });
    if (!res.ok) throw new Error(`Gemini 聯網搜尋回傳 HTTP ${res.status}`);
    const data = await res.json();
    const rawText = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('\n').trim();
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('無法解析 AI 回傳的 JSON 格式');
    const parsed = JSON.parse(jsonMatch[0]);

    // Extract real web citations from Google Search grounding metadata
    const chunks = data.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const webSources = chunks
      .filter(c => c.web && c.web.uri)
      .map(c => ({ title: c.web.title || c.web.uri, url: c.web.uri }))
      .slice(0, 8);

    const fallback = buildOfflinePlan(company, role, interviewDate);
    const validQuiz = (Array.isArray(parsed.quizQuestions) ? parsed.quizQuestions : [])
      .filter(q => q && q.q && Array.isArray(q.options) && q.options.length >= 3)
      .map((q, i) => ({
        id: q.id || `GQ_${Date.now()}_${i}`,
        domain: q.domain || '硬體核心',
        lessonId: getLesson(q.lessonId) ? q.lessonId : fallback.studyModules[0]?.lessonId || 'L16',
        q: String(q.q),
        options: q.options.slice(0, 4).map(String),
        analysis: String(q.analysis || '請核對本單元核心公式與實驗驗證條件。')
      }));

    return {
      ...fallback,
      mode: 'live_web',
      experienceSummary: parsed.experienceSummary || fallback.experienceSummary,
      rounds: Array.isArray(parsed.rounds) && parsed.rounds.length ? parsed.rounds : fallback.rounds,
      sources: [...webSources, ...fallback.sources],
      pastQuestions: Array.isArray(parsed.pastQuestions) && parsed.pastQuestions.length ? parsed.pastQuestions : fallback.pastQuestions,
      studyModules: Array.isArray(parsed.studyModules) && parsed.studyModules.length ? parsed.studyModules : fallback.studyModules,
      quizQuestions: validQuiz.length >= 4 ? validQuiz : fallback.quizQuestions,
      updatedAt: new Date().toISOString()
    };
  }

  // ===== Unified Weakness Database & Proactive Reminder Engine =====
  function getWeaknessSummary(stateObj) {
    const st = stateObj || getState();
    const wDb = st.weaknessDb || {};
    const domainStats = {};
    const items = [];

    const addDomainWeight = (domain, pts, isWrong) => {
      if (!domainStats[domain]) domainStats[domain] = { domain, score: 0, wrongItems: 0, lessons: new Set() };
      domainStats[domain].score += pts;
      if (isWrong) domainStats[domain].wrongItems++;
    };

    // 1. Interview Mock Exam Weakness DB entries (unresolved)
    for (const [k, item] of Object.entries(wDb)) {
      if (!item || item.resolved) continue;
      const pts = Math.min(45, (item.wrongCount || 1) * 18);
      addDomainWeight(item.domain || '硬體核心', pts, true);
      if (item.lessonId) domainStats[item.domain || '硬體核心'].lessons.add(item.lessonId);
      items.push({ ...item, key: k, kind: 'interview_exam' });
    }

    // 2. Main 70-Lesson Quiz Mistakes
    for (const [lid, q] of Object.entries(st.quiz || {})) {
      if (!q || !q.wrong) continue;
      const l = getLesson(lid);
      if (!l) continue;
      const dom = (window.EL_GROUPS || [])[l.group] || '硬體核心';
      addDomainWeight(dom, Math.min(35, (q.wrongCount || 1) * 14), true);
      domainStats[dom].lessons.add(lid);
      items.push({
        key: `MAIN_${lid}`,
        id: `MAIN_${lid}`,
        kind: 'main_quiz',
        domain: dom,
        lessonId: lid,
        title: `${l.id} ${l.title}`,
        q: l.question,
        options: l.options,
        answer: l.options[0],
        analysis: `${l.theory} 公式：${l.formula}`,
        wrongCount: q.wrongCount || 1,
        lastWrong: q.date || '',
        source: '主線教材測驗'
      });
    }

    // 3. SRS Difficult Cards (ease <= 2.2 or interval <= 1 with reps === 0)
    for (const [lid, s] of Object.entries(st.srs || {})) {
      if (!s) continue;
      if (s.ease <= 2.25 || (s.reps === 0 && s.lastReview)) {
        const l = getLesson(lid);
        if (!l) continue;
        const dom = (window.EL_GROUPS || [])[l.group] || '硬體核心';
        addDomainWeight(dom, 10, false);
        domainStats[dom].lessons.add(lid);
      }
    }

    // Rank domains by weakness severity
    const rankedDomains = Object.values(domainStats)
      .map(d => ({
        domain: d.domain,
        score: Math.min(100, d.score),
        wrongItems: d.wrongItems,
        lessons: Array.from(d.lessons),
        level: d.score >= 35 ? 'high' : d.score >= 16 ? 'mid' : 'low'
      }))
      .sort((a, b) => b.score - a.score);

    // Upcoming interview countdown reminder
    const plans = st.interviewPlans || [];
    const today = new Date().toISOString().slice(0, 10);
    const upcoming = plans
      .filter(p => p.interviewDate && p.interviewDate >= today)
      .sort((a, b) => a.interviewDate.localeCompare(b.interviewDate))[0] || null;
    let daysLeft = null;
    if (upcoming) {
      daysLeft = Math.ceil((new Date(upcoming.interviewDate) - new Date(today)) / 86400000);
    }

    items.sort((a, b) => (b.wrongCount || 1) - (a.wrongCount || 1) || (b.lastWrong || '').localeCompare(a.lastWrong || ''));

    return {
      totalWeakItems: items.length,
      rankedDomains,
      topDomains: rankedDomains.slice(0, 3),
      items,
      upcoming,
      daysLeft
    };
  }

  // Record a single exam answer into Weakness DB in real time
  function recordExamAnswer(qItem, isCorrect, planLabel) {
    const st = ensureInterviewState();
    const key = qItem.key || qItem.id;
    const existing = st.weaknessDb[key];

    if (!isCorrect) {
      st.weaknessDb[key] = {
        id: qItem.id,
        domain: qItem.domain || '硬體核心',
        lessonId: qItem.lessonId || '',
        title: `${qItem.domain || '考點'} · ${qItem.lessonId || ''}`,
        q: qItem.q,
        options: qItem.options,
        answer: qItem.options[0],
        analysis: qItem.analysis,
        wrongCount: (existing?.wrongCount || 0) + 1,
        rightStreak: 0,
        lastWrong: new Date().toISOString(),
        resolved: false,
        source: planLabel || existing?.source || '模擬面試測驗'
      };
      // Also push corresponding lesson into SRS tomorrow for active recall!
      if (qItem.lessonId && getLesson(qItem.lessonId)) {
        const tom = new Date();
        tom.setDate(tom.getDate() + 1);
        const tomStr = `${tom.getFullYear()}-${String(tom.getMonth() + 1).padStart(2, '0')}-${String(tom.getDate()).padStart(2, '0')}`;
        st.srs = st.srs || {};
        st.srs[qItem.lessonId] = { interval: 1, ease: 2.2, reps: 0, due: tomStr, lastReview: new Date().toISOString() };
      }
    } else {
      // Answered correctly: resolve weakness if present!
      if (existing && !existing.resolved) {
        existing.rightStreak = (existing.rightStreak || 0) + 1;
        existing.resolved = true;
        existing.resolvedAt = new Date().toISOString();
      }
      if (qItem.kind === 'main_quiz' && qItem.lessonId && st.quiz?.[qItem.lessonId]) {
        st.quiz[qItem.lessonId].wrong = false;
        st.quiz[qItem.lessonId].lastCorrect = true;
        st.quiz[qItem.lessonId].date = new Date().toISOString();
      }
    }
    commitState();
  }

  // ===== Actions =====
  async function generatePlan() {
    const company = (document.getElementById('iv-company')?.value || '').trim();
    const role = (document.getElementById('iv-role')?.value || '').trim();
    const date = (document.getElementById('iv-date')?.value || '').trim();
    if (!company || !role) {
      notify('請輸入「面試公司」與「職缺名稱」');
      return;
    }

    const st = ensureInterviewState();
    const geminiKey = window.ELTutor?.getGeminiKey() || '';
    searching = true;
    searchStatus = geminiKey
      ? `正在聯網搜尋「${company} · ${role}」的網路面試經驗與考古題，並編排專屬教材與測驗…`
      : `正在依「${company} · ${role}」組裝面試方向、考古題庫與學習教材…`;
    window.render();

    try {
      let plan;
      if (geminiKey && navigator.onLine) {
        try {
          plan = await buildLiveWebPlan(company, role, date, geminiKey);
          notify(`已完成「${company}」網路面經搜尋並生成專屬教材與測驗！`);
        } catch (err) {
          plan = buildOfflinePlan(company, role, date);
          plan.experienceSummary = `（聯網搜尋暫時失敗：${err.message}，已自動切換內建大廠面試資料庫）` + plan.experienceSummary;
          notify('已切換內建題庫生成面試計畫（可檢查 Gemini API Key 或網路）');
        }
      } else {
        plan = buildOfflinePlan(company, role, date);
        notify(`已建立「${company} · ${role}」面試計畫與專屬教材！`);
      }

      st.interviewPlans.unshift(plan);
      activePlanId = plan.id;
      searching = false;
      searchStatus = '';
      subTab = 'setup';
      commitState();
      window.render();
    } catch (e) {
      searching = false;
      searchStatus = '';
      notify('建立失敗：' + (e.message || '未知錯誤'));
      window.render();
    }
  }

  function selectPlan(id) {
    activePlanId = id;
    examSession = null;
    window.render();
  }

  function deletePlan(id) {
    if (!confirm('確定刪除此面試計畫？（已記錄的弱點資料庫與測驗歷史將保留）')) return;
    const st = ensureInterviewState();
    st.interviewPlans = st.interviewPlans.filter(p => p.id !== id);
    activePlanId = st.interviewPlans[0]?.id || null;
    commitState();
    window.render();
  }

  function setSubTab(t) {
    subTab = t;
    if (t !== 'exam') examSession = null;
    window.render();
    window.scrollTo(0, 0);
  }

  function toggleStudyModule(modId) {
    const plan = getActivePlan();
    if (!plan) return;
    plan.studyDone = plan.studyDone || {};
    plan.studyDone[modId] = !plan.studyDone[modId];
    plan.updatedAt = new Date().toISOString();
    commitState();
    window.render();
  }

  function addManualPastQuestion() {
    const plan = getActivePlan();
    if (!plan) return;
    const q = (document.getElementById('iv-manual-q')?.value || '').trim();
    const dom = document.getElementById('iv-manual-dom')?.value || '量測、驗證與 Debug';
    const pts = (document.getElementById('iv-manual-pts')?.value || '').trim();
    if (!q) {
      notify('請輸入你找到的考古題內容');
      return;
    }
    plan.pastQuestions.unshift({
      q,
      domain: dom,
      lessonId: '',
      diff: '手動收藏考古題',
      keyPoints: pts || '請整理核心原理、設計限制與示波器實測證據。'
    });
    plan.updatedAt = new Date().toISOString();
    commitState();
    window.render();
    notify('已將網路考古題收錄進此面試計畫！');
  }

  function startPlanExam() {
    const plan = getActivePlan();
    if (!plan || !plan.quizQuestions?.length) {
      notify('請先建立面試計畫');
      return;
    }
    examSession = {
      mode: 'plan',
      planId: plan.id,
      company: plan.company,
      role: plan.role,
      items: shuffle(plan.quizQuestions).map(q => ({
        ...q,
        shuffledOpts: shuffle(q.options.map((v, i) => ({ v, i })))
      })),
      index: 0,
      answers: [],
      finished: false
    };
    subTab = 'exam';
    window.render();
    window.scrollTo(0, 0);
  }

  function startWeaknessExam() {
    const summary = getWeaknessSummary();
    const playable = summary.items.filter(it => Array.isArray(it.options) && it.options.length >= 3);
    if (!playable.length) {
      notify('太棒了！弱點資料庫目前沒有待重測的錯題。');
      return;
    }
    examSession = {
      mode: 'weakness',
      planId: 'WEAKNESS_DRILL',
      company: '弱點資料庫特訓',
      role: '精準消滅弱點錯題',
      items: shuffle(playable).slice(0, 10).map(q => ({
        ...q,
        shuffledOpts: shuffle(q.options.map((v, i) => ({ v, i })))
      })),
      index: 0,
      answers: [],
      finished: false
    };
    subTab = 'exam';
    window.render();
    window.scrollTo(0, 0);
  }

  function answerExamOption(optOriginalIdx) {
    if (!examSession) return;
    const cur = examSession.items[examSession.index];
    if (!cur || examSession.answers[examSession.index]) return;
    const correct = optOriginalIdx === 0;
    examSession.answers[examSession.index] = {
      chosenIdx: optOriginalIdx,
      correct,
      item: cur
    };
    recordExamAnswer(cur, correct, `${examSession.company} · ${examSession.role}`);
    window.render();
  }

  function nextExamStep() {
    if (!examSession) return;
    if (examSession.index < examSession.items.length - 1) {
      examSession.index++;
      window.render();
      window.scrollTo(0, 0);
    } else {
      finishExam();
    }
  }

  function finishExam() {
    if (!examSession || examSession.finished) return;
    examSession.finished = true;
    const total = examSession.items.length;
    const correctCount = examSession.answers.filter(a => a && a.correct).length;
    const domainStats = {};
    const wrongItems = [];

    examSession.answers.forEach(a => {
      if (!a) return;
      const d = a.item.domain || '硬體核心';
      if (!domainStats[d]) domainStats[d] = { right: 0, total: 0 };
      domainStats[d].total++;
      if (a.correct) domainStats[d].right++;
      else wrongItems.push({ id: a.item.id, domain: d, lessonId: a.item.lessonId || '', q: a.item.q });
    });

    const st = ensureInterviewState();
    st.interviewLogs.unshift({
      id: 'IL_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      planId: examSession.planId,
      company: examSession.company,
      role: examSession.role,
      date: new Date().toISOString(),
      score: correctCount,
      total,
      pct: Math.round((correctCount / total) * 100),
      domainStats,
      wrongCount: wrongItems.length
    });
    if (st.interviewLogs.length > 60) st.interviewLogs = st.interviewLogs.slice(0, 60);
    commitState();
    window.render();
    window.scrollTo(0, 0);
  }

  function resolveWeaknessItem(key) {
    const st = ensureInterviewState();
    if (key.startsWith('MAIN_')) {
      const lid = key.slice(5);
      if (st.quiz?.[lid]) st.quiz[lid].wrong = false;
    } else if (st.weaknessDb?.[key]) {
      st.weaknessDb[key].resolved = true;
      st.weaknessDb[key].resolvedAt = new Date().toISOString();
    }
    commitState();
    window.render();
    notify('已將此弱點標記為「已克服 ✓」');
  }

  function fillPreset(field, val) {
    const el = document.getElementById(field === 'company' ? 'iv-company' : 'iv-role');
    if (el) { el.value = val; el.focus(); }
  }

  // ===== Render Views =====
  function renderView() {
    const st = ensureInterviewState();
    const plan = getActivePlan();
    const weak = getWeaknessSummary(st);

    const tabs = [
      ['setup', '1. 公司與考古題'],
      ['study', `2. 專屬學習教材${plan ? ` (${Object.values(plan.studyDone || {}).filter(Boolean).length}/${plan.studyModules.length})` : ''}`],
      ['exam', '3. 實戰測驗與解析'],
      ['weakness', `4. 弱點資料庫${weak.totalWeakItems ? ` (${weak.totalWeakItems})` : ''}`]
    ];

    return `
      <div class="split" style="flex-wrap:wrap;margin-bottom:8px">
        <div>
          <h2>企業面試實戰與弱點總控中心</h2>
          <p class="muted" style="margin:2px 0 0">輸入目標公司與職缺 → 蒐集網路面經與考古題 → 安排學習教材 → 進入測驗與詳細解題分析 → 自動彙整弱點資料庫與提醒</p>
        </div>
        ${weak.totalWeakItems ? `<button class="sm danger" onclick="ELInterview.startWeaknessExam()">🎯 弱點特訓 (${weak.totalWeakItems} 題)</button>` : ''}
      </div>

      <!-- 4-Step Pipeline Stepper Tabs -->
      <div class="iv-stepper">
        ${tabs.map(([id, lbl]) => `<button class="iv-step-btn ${subTab === id ? 'active' : ''}" onclick="ELInterview.setSubTab('${id}')">${esc(lbl)}</button>`).join('')}
      </div>

      ${st.interviewPlans.length > 0 && subTab !== 'weakness' ? `
        <div class="iv-plan-strip">
          <span class="muted" style="font-size:12px">已建立的面試計畫：</span>
          ${st.interviewPlans.map(p => `
            <button class="sm ${plan && p.id === plan.id ? 'active' : ''}" onclick="ELInterview.selectPlan('${p.id}')">
              ${esc(p.company)} · ${esc(p.role.split(' ')[0])}${p.interviewDate ? ` (${esc(p.interviewDate.slice(5))})` : ''}
            </button>`).join('')}
        </div>` : ''}

      ${subTab === 'setup' ? renderSetupTab(plan)
        : subTab === 'study' ? renderStudyTab(plan)
        : subTab === 'exam' ? renderExamTab(plan)
        : renderWeaknessTab(weak, st)}
    `;
  }

  function renderSetupTab(plan) {
    const presets = window.EL_INTERVIEW_PRESETS || { companies: [], roles: [] };
    const hasKey = Boolean(window.ELTutor?.getGeminiKey());

    return `
      <div class="card">
        <div class="split" style="flex-wrap:wrap">
          <h3>🔍 新增面試目標（輸入公司與職缺，自動蒐集面經與考古題）</h3>
          <span class="tag ${hasKey ? 'ok' : ''}">${hasKey ? '🌐 Google 即時聯網搜尋已就緒' : '📚 內建半導體/硬體題庫＋直搜連結'}</span>
        </div>

        <div class="grid three" style="margin:12px 0 8px">
          <div>
            <label class="muted" for="iv-company">目標公司名稱（必填）</label>
            <input id="iv-company" type="text" style="width:100%;margin-top:4px" placeholder="例如：聯發科 MediaTek、群聯、NVIDIA…">
          </div>
          <div>
            <label class="muted" for="iv-role">應徵職缺名稱（必填）</label>
            <input id="iv-role" type="text" style="width:100%;margin-top:4px" placeholder="例如：Hardware RD、SI/PI、System Validation…">
          </div>
          <div>
            <label class="muted" for="iv-date">預計面試日期（選填，用於倒數提醒）</label>
            <input id="iv-date" type="date" style="width:100%;margin-top:4px">
          </div>
        </div>

        <div class="iv-preset-row">
          <span class="muted" style="font-size:12px">熱門公司快選：</span>
          ${presets.companies.map(c => `<button class="wb-chip" onclick="ELInterview.fillPreset('company','${esc(c)}')">${esc(c)}</button>`).join('')}
        </div>
        <div class="iv-preset-row">
          <span class="muted" style="font-size:12px">常見職缺快選：</span>
          ${presets.roles.map(r => `<button class="wb-chip" onclick="ELInterview.fillPreset('role','${esc(r)}')">${esc(r)}</button>`).join('')}
        </div>

        <div class="toolbar" style="margin-top:14px">
          <button class="primary" onclick="ELInterview.generatePlan()" ${searching ? 'disabled' : ''}>
            ${searching ? '⏳ 正在搜尋與編排教材…' : (hasKey ? '🌐 聯網搜尋面經考古題並生成教材' : '⚡ 生成面試考古題與學習教材')}
          </button>
          ${!hasKey ? `<button class="sm" onclick="go('settings')">設定免費 Gemini Key 解鎖即時 Google 爬搜面經 ↗</button>` : ''}
        </div>
        ${searching ? `<div class="callout" style="margin-top:10px">${esc(searchStatus)}</div>` : ''}
      </div>

      ${plan ? `
        <div class="card">
          <div class="split" style="flex-wrap:wrap">
            <div>
              <span class="tag ${plan.mode === 'live_web' ? 'ok' : ''}">${plan.mode === 'live_web' ? '🌐 Google 聯網實時蒐集' : '📚 專業資料庫＋職缺配對'}</span>
              <h2 style="margin:6px 0 2px">${esc(plan.company)} — ${esc(plan.role)}</h2>
              ${plan.interviewDate ? `<span class="muted">預計面試日：<b>${esc(plan.interviewDate)}</b></span>` : ''}
            </div>
            <div class="toolbar" style="margin:0">
              <button class="primary" onclick="ELInterview.setSubTab('study')">下一步：進入專屬學習教材 →</button>
              <button class="sm danger" onclick="ELInterview.deletePlan('${plan.id}')">刪除計畫</button>
            </div>
          </div>

          <div class="callout" style="margin-top:12px">
            <b>📋 網路面試風格與重點方向：</b><br>${esc(plan.experienceSummary)}
          </div>

          <h3 style="margin-top:14px">面試常見關卡流程</h3>
          <ol>${(plan.rounds || []).map(r => `<li>${esc(r)}</li>`).join('')}</ol>

          <h3 style="margin-top:14px">🔗 網路面經參考與一鍵直搜入口</h3>
          <div class="toolbar">
            ${(plan.sources || []).map(s => `<a class="pill" href="${esc(s.url)}" target="_blank" rel="noopener" style="padding:5px 12px;color:var(--accent)">${esc(s.title)} ↗</a>`).join('')}
          </div>
        </div>

        <h3 class="section">
          <span>📌 蒐集到的高頻面試考古題（${(plan.pastQuestions || []).length} 題）</span>
          <button class="sm primary" onclick="ELInterview.setSubTab('study')">去讀對應學習教材 →</button>
        </h3>
        ${(plan.pastQuestions || []).map((pq, i) => `
          <div class="card">
            <div class="split" style="flex-wrap:wrap">
              <span><span class="tag warn">${esc(pq.diff || '考古題')}</span> <span class="pill">${esc(pq.domain)}</span></span>
              ${pq.lessonId && getLesson(pq.lessonId) ? `<button class="sm" onclick="openLesson('${pq.lessonId}')">▶ 看 AI 白板教學 ${esc(pq.lessonId)}</button>` : ''}
            </div>
            <h3 style="margin-top:8px">Q${i + 1}. ${esc(pq.q)}</h3>
            <details>
              <summary>展開高分答題關鍵點</summary>
              <p>${esc(pq.keyPoints)}</p>
            </details>
          </div>`).join('')}

        <div class="card">
          <h3>➕ 補充你在 PTT / Dcard / 面試趣找到的真實考古題</h3>
          <div class="toolbar">
            <input id="iv-manual-q" type="text" placeholder="貼上考古題題目…">
            <select id="iv-manual-dom">
              ${(window.EL_GROUPS || []).map(g => `<option value="${esc(g)}">${esc(g)}</option>`).join('')}
            </select>
          </div>
          <textarea id="iv-manual-pts" style="min-height:80px" placeholder="寫下你的答題思路或面經重點（選填）"></textarea>
          <div class="toolbar">
            <button class="sm primary" onclick="ELInterview.addManualPastQuestion()">收錄此考古題</button>
          </div>
        </div>

        <div class="lesson-nav">
          <span></span>
          <button class="primary" onclick="ELInterview.setSubTab('study')">已掌握考題方向 → 下一步：學習專屬教材 →</button>
        </div>
      ` : `
        <div class="card empty">
          尚未建立任何公司面試目標。請在上方輸入「公司名稱」與「職缺名稱」（或直接點選熱門快選）立即開始！
        </div>`}
    `;
  }

  function renderStudyTab(plan) {
    if (!plan) {
      return `<div class="card empty">請先在「1. 公司與考古題」建立目標公司與職缺。<div style="margin-top:12px"><button class="primary" onclick="ELInterview.setSubTab('setup')">前往設定目標</button></div></div>`;
    }
    const mods = plan.studyModules || [];
    const doneCnt = mods.filter(m => plan.studyDone?.[m.id]).length;
    const pct = mods.length ? Math.round((doneCnt / mods.length) * 100) : 0;

    return `
      <div class="card">
        <div class="split" style="flex-wrap:wrap">
          <div>
            <div class="eyebrow">Step 2 · Tailored Interview Study Pack</div>
            <h2 style="margin:4px 0">${esc(plan.company)} · ${esc(plan.role)} 專屬學習教材</h2>
            <p class="muted">依該職缺考古題精選的 ${mods.length} 個核心考點，逐項讀懂並勾選；遇到卡關可直接點開該單元的 AI 白板影片！</p>
          </div>
          <button class="primary" onclick="ELInterview.startPlanExam()">我已學好 → 進入下一頁測驗 →</button>
        </div>
        <div class="split" style="margin-top:10px"><span>教材掌握進度</span><b>${doneCnt} / ${mods.length} (${pct}%)</b></div>
        <div class="track"><i style="width:${pct}%"></i></div>
      </div>

      ${mods.map((m, idx) => {
        const checked = Boolean(plan.studyDone?.[m.id]);
        const hasLesson = Boolean(m.lessonId && getLesson(m.lessonId));
        return `
          <div class="card ${checked ? 'iv-mod-done' : ''}">
            <div class="split" style="flex-wrap:wrap">
              <div>
                <span class="tag">${esc(m.domain)}</span>
                <span class="pill" style="margin-left:6px">考點 ${idx + 1} / ${mods.length}</span>
              </div>
              <div class="toolbar" style="margin:0">
                ${hasLesson ? `<button class="sm" onclick="openLesson('${m.lessonId}')">▶ 開啟 ${esc(m.lessonId)} AI 白板影片</button>` : ''}
                <button class="sm ${checked ? 'active' : 'primary'}" onclick="ELInterview.toggleStudyModule('${esc(m.id)}')">${checked ? '✓ 已掌握此教材' : '標記已學好'}</button>
              </div>
            </div>
            <h3 style="margin-top:10px">${esc(m.title)}</h3>
            <p class="muted"><b>為何必考：</b>${esc(m.whyAsked)}</p>
            <p><b>核心觀念：</b>${esc(m.coreConcept)}</p>
            ${m.formula ? `<div class="formula">${esc(m.formula)}</div>` : ''}
            <div class="callout pitfall"><strong>⚡ 面試踩坑提醒：</strong>${esc(m.trap)}</div>
            <div class="callout"><strong>🎤 90 秒答題一句話：</strong>${esc(m.interviewTip)}</div>
          </div>`;
      }).join('')}

      <div class="card" style="text-align:center;padding:24px">
        <h3>準備好檢驗學習成果了嗎？</h3>
        <p class="muted">下一頁將進行「${esc(plan.company)} · ${esc(plan.role)}」實戰情境測驗，每題附完整解題分析，並即時更新你的弱點資料庫。</p>
        <div class="toolbar" style="justify-content:center">
          <button onclick="ELInterview.setSubTab('setup')">← 回看考古題</button>
          <button class="primary" onclick="ELInterview.startPlanExam()">進入下一頁：開始實戰測驗 (${(plan.quizQuestions || []).length} 題) →</button>
        </div>
      </div>
    `;
  }

  function renderExamTab(plan) {
    if (!examSession) {
      const weak = getWeaknessSummary();
      return `
        <div class="grid two">
          <div class="card">
            <div class="eyebrow">Company Mock Exam</div>
            <h3 style="margin-top:4px">${plan ? `${esc(plan.company)} · ${esc(plan.role)} 實戰測驗` : '尚未選擇目標公司'}</h3>
            <p class="muted">共 ${plan ? (plan.quizQuestions || []).length : 0} 題高擬真硬體情境筆試，作答後立即顯示完整「解題分析」，答錯自動進入弱點資料庫並安排明日複習。</p>
            <button class="primary" ${plan ? '' : 'disabled'} onclick="ELInterview.startPlanExam()">開始公司實戰模擬測驗 →</button>
          </div>
          <div class="card">
            <div class="eyebrow">Weakness Targeted Drill</div>
            <h3 style="margin-top:4px">弱點資料庫精準複測（${weak.totalWeakItems} 題待補強）</h3>
            <p class="muted">專挑你過去在模擬考與主線測驗中答錯的弱點題目反覆攻堅，答對後自動標記為已克服！</p>
            <button class="danger" ${weak.totalWeakItems ? '' : 'disabled'} onclick="ELInterview.startWeaknessExam()">啟動弱點特訓測驗 →</button>
          </div>
        </div>
        ${renderRecentLogsCard()}
      `;
    }

    if (examSession.finished) {
      const total = examSession.items.length;
      const right = examSession.answers.filter(a => a && a.correct).length;
      const pct = Math.round((right / total) * 100);
      const wrongAns = examSession.answers.filter(a => a && !a.correct);

      // Domain breakdown
      const domMap = {};
      examSession.answers.forEach(a => {
        if (!a) return;
        const d = a.item.domain || '硬體核心';
        if (!domMap[d]) domMap[d] = { right: 0, total: 0 };
        domMap[d].total++;
        if (a.correct) domMap[d].right++;
      });

      return `
        <div class="card">
          <div class="eyebrow">Exam Complete · 學習狀況已寫入紀錄與弱點資料庫</div>
          <h2 style="margin-top:4px">${esc(examSession.company)} — 測驗成績與分析報告</h2>
          <div class="grid three" style="margin:14px 0">
            <div class="card stat"><div class="muted">本次得分</div><strong>${right} / ${total}</strong><div class="muted">正確率 ${pct}%</div></div>
            <div class="card stat"><div class="muted">新增/累計弱點</div><strong style="color:${wrongAns.length ? 'var(--danger)' : 'var(--ok)'}">${wrongAns.length} 題</strong><div class="muted">${wrongAns.length ? '已即時彙整至弱點資料庫' : '零錯題！完美過關'}</div></div>
            <div class="card stat"><div class="muted">建議下一步</div><strong style="font-size:19px">${pct >= 85 ? '準備面試口述' : '優先補強弱點'}</strong><div class="muted">${pct >= 85 ? '穩定度高' : '建議先看錯題白板影片'}</div></div>
          </div>

          <h3>各領域掌握度分布</h3>
          ${Object.entries(domMap).map(([d, v]) => {
            const p = Math.round((v.right / v.total) * 100);
            return `<div class="barline">
              <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(d)}</span>
              <div class="track"><i style="width:${p}%;background:${p < 70 ? '#e07a5f' : '#2aaf9f'}"></i></div>
              <span>${v.right}/${v.total}</span>
            </div>`;
          }).join('')}

          <div class="toolbar" style="margin-top:16px">
            <button class="primary" onclick="ELInterview.setSubTab('weakness')">查看弱點資料庫與補強計畫 →</button>
            <button onclick="ELInterview.startPlanExam()">再測一次</button>
            ${wrongAns.length ? `<button class="danger" onclick="ELInterview.startWeaknessExam()">立刻重練錯題</button>` : ''}
          </div>
        </div>

        ${wrongAns.length ? `
          <h3 class="section"><span>本次錯題解題分析總整理（已自動收錄弱點庫）</span></h3>
          ${wrongAns.map(a => `
            <div class="card">
              <div class="split">
                <span class="tag warn">${esc(a.item.domain)}</span>
                ${a.item.lessonId && getLesson(a.item.lessonId) ? `<button class="sm" onclick="openLesson('${a.item.lessonId}')">▶ 看 AI 白板影片 ${esc(a.item.lessonId)}</button>` : ''}
              </div>
              <h3 style="margin-top:8px">${esc(a.item.q)}</h3>
              <p><b>✓ 正確答案：</b>${esc(a.item.options[0])}</p>
              <div class="callout"><b>📘 解題分析：</b>${esc(a.item.analysis)}</div>
            </div>`).join('')}
        ` : ''}
      `;
    }

    // Active question screen
    const s = examSession;
    const item = s.items[s.index];
    const ans = s.answers[s.index];

    return `
      <div class="toolbar">
        <button class="sm" onclick="ELInterview.setSubTab('study')">← 返回學習教材</button>
        <span class="pill">${esc(s.company)} · 第 ${s.index + 1} / ${s.items.length} 題</span>
        <span class="tag">${esc(item.domain)}</span>
      </div>

      <div class="card">
        <div class="track" style="margin-bottom:14px"><i style="width:${((s.index + (ans ? 1 : 0)) / s.items.length) * 100}%"></i></div>
        <h2 style="font-size:19px;line-height:1.5">${esc(item.q)}</h2>

        <div style="margin-top:14px">
          ${item.shuffledOpts.map((o, j) => {
            let cls = 'quizopt';
            if (ans) {
              if (o.i === 0) cls += ' correct';
              else if (o.i === ans.chosenIdx) cls += ' wrong';
            }
            return `<button class="${cls}" ${ans ? 'disabled' : ''} onclick="ELInterview.answerExamOption(${o.i})">
              ${String.fromCharCode(65 + j)}. ${esc(o.v)}
            </button>`;
          }).join('')}
        </div>

        ${ans ? `
          <div class="feedback" style="margin-top:14px">
            <div style="font-size:15px;margin-bottom:6px">
              <b>${ans.correct ? '✓ 答對了！觀念非常紮實。' : '✗ 答錯了！已即時寫入「弱點資料庫」並排入明日複習。'}</b>
            </div>
            <p style="margin:6px 0"><b>正確答案：</b>${esc(item.options[0])}</p>
            <div class="callout" style="margin:8px 0">
              <b>📘 詳細解題分析：</b><br>${esc(item.analysis)}
            </div>
            <div class="toolbar" style="margin-bottom:0">
              <button class="primary" onclick="ELInterview.nextExamStep()">${s.index === s.items.length - 1 ? '完成測驗並查看成績單 →' : '下一題 →'}</button>
              ${item.lessonId && getLesson(item.lessonId) ? `<button class="sm" onclick="openLesson('${item.lessonId}')">▶ 開啟 ${esc(item.lessonId)} AI 白板教學補強</button>` : ''}
            </div>
          </div>` : ''}
      </div>
    `;
  }

  function renderRecentLogsCard() {
    const logs = getState().interviewLogs || [];
    if (!logs.length) return '';
    return `
      <div class="card">
        <h3>📊 近期面試測驗學習狀況紀錄（${logs.length} 次）</h3>
        <div class="scroll">
          <table>
            <thead><tr><th>時間</th><th>目標公司 / 模式</th><th>得分</th><th>正確率</th><th>弱點題數</th></tr></thead>
            <tbody>
              ${logs.slice(0, 12).map(l => `
                <tr>
                  <td>${new Date(l.date).toLocaleDateString()}</td>
                  <td><b>${esc(l.company)}</b><br><span class="muted">${esc(l.role)}</span></td>
                  <td>${l.score} / ${l.total}</td>
                  <td><span class="tag ${l.pct >= 80 ? 'ok' : l.pct >= 60 ? 'warn' : ''}">${l.pct}%</span></td>
                  <td>${l.wrongCount ? `<span style="color:var(--danger);font-weight:700">${l.wrongCount} 題</span>` : '0'}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderWeaknessTab(weak, st) {
    return `
      <div class="card hero" style="background:linear-gradient(135deg,#2b1d2e 0%,#492032 100%)">
        <div class="eyebrow" style="color:#fda4af">Real-Time Weakness Intelligence Database</div>
        <h1>弱點資料庫與精準補強雷達</h1>
        <p>自動即時彙整你在「企業模擬考」、「70 堂主線測驗」與「SRS 翻卡」的所有錯題與卡關點，讓你把時間 100% 投資在最容易失分的弱點上。</p>
        <div class="toolbar">
          <button class="hero-cta" ${weak.totalWeakItems ? '' : 'disabled'} onclick="ELInterview.startWeaknessExam()">🎯 啟動弱點特訓重測 (${weak.totalWeakItems} 題)</button>
          <button onclick="ELInterview.setSubTab('setup')">+ 建立新公司面試計畫</button>
        </div>
      </div>

      ${weak.rankedDomains.length ? `
        <div class="card">
          <h3>🔥 弱點領域風險排行（越上方越需優先學習）</h3>
          ${weak.rankedDomains.map(d => `
            <div class="weak-dom-row">
              <div class="split" style="flex-wrap:wrap">
                <div>
                  <span class="tag ${d.level === 'high' ? 'warn' : ''}">${d.level === 'high' ? '🔴 高風險急補' : d.level === 'mid' ? '🟠 中度待複習' : '🟢 輕微留意'}</span>
                  <b style="margin-left:6px">${esc(d.domain)}</b>
                  <span class="muted" style="margin-left:6px">（未克服錯題 ${d.wrongItems} 題）</span>
                </div>
                <div class="toolbar" style="margin:0">
                  ${d.lessons.slice(0, 3).map(lid => `<button class="sm" onclick="openLesson('${lid}')">▶ 補課 ${esc(lid)}</button>`).join('')}
                </div>
              </div>
              <div class="track" style="margin-top:7px"><i style="width:${d.score}%;background:${d.level === 'high' ? '#e11d48' : d.level === 'mid' ? '#f59e0b' : '#2aaf9f'}"></i></div>
            </div>`).join('')}
        </div>` : `
        <div class="card empty">
          🎉 目前弱點資料庫一片乾淨！完成「企業模擬測驗」或「單元檢核測驗」後，系統會即時彙整你的弱點與補強建議。
        </div>`}

      ${weak.items.length ? `
        <h3 class="section"><span>📌 待克服弱點明細（${weak.items.length} 題，重測答對即自動移除）</span></h3>
        ${weak.items.map(it => `
          <div class="card">
            <div class="split" style="flex-wrap:wrap">
              <span>
                <span class="tag warn">錯 ${it.wrongCount || 1} 次</span>
                <span class="pill" style="margin-left:4px">${esc(it.domain)}</span>
                <span class="muted" style="margin-left:6px">來源：${esc(it.source || '測驗')}</span>
              </span>
              <div class="toolbar" style="margin:0">
                ${it.lessonId && getLesson(it.lessonId) ? `<button class="sm primary" onclick="openLesson('${it.lessonId}')">▶ 看 AI 白板影片 ${esc(it.lessonId)}</button>` : ''}
                <button class="sm" onclick="ELInterview.resolveWeaknessItem('${esc(it.key)}')">✓ 標記已克服</button>
              </div>
            </div>
            <h3 style="margin-top:10px">${esc(it.q)}</h3>
            <details>
              <summary>展開正解與解題分析</summary>
              <p><b>✓ 正解：</b>${esc(it.answer || it.options?.[0] || '')}</p>
              <p class="muted">${esc(it.analysis || '')}</p>
            </details>
          </div>`).join('')}
      ` : ''}

      ${renderRecentLogsCard()}
    `;
  }

  return {
    renderView,
    generatePlan,
    selectPlan,
    deletePlan,
    setSubTab,
    toggleStudyModule,
    addManualPastQuestion,
    startPlanExam,
    startWeaknessExam,
    answerExamOption,
    nextExamStep,
    resolveWeaknessItem,
    fillPreset,
    getWeaknessSummary,
    buildOfflinePlan
  };
})();
