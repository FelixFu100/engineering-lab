// Engineering Lab v2.1 — AhaBoard-Style Interactive AI Whiteboard Video Tutor
// Features:
// 1. Progressive animated SVG whiteboard stage (16:9) with 25+ engineering visual archetypes
// 2. 5-scene structured video storyboard per lesson with Play/Pause, Speed, Scrubber & Fullscreen
// 3. Synchronized Web Speech API narration (zh-TW / en-US) + Silent Subtitle auto-advance mode
// 4. Interactive "舉手打斷發問" AI Tutor (instant offline engine + optional BYOK Gemini live mode)
// 5. Curated YouTube video companion + Personal pinned YouTube embed (synced via Gist)

window.ELTutor = (() => {
  const AI_KEY_STORAGE = 'felix-engineering-lab-gemini-key';

  let state = {
    lessonId: null,
    sceneIdx: 0,
    playing: false,
    voiceOn: true,
    lang: 'zh', // 'zh' | 'en'
    rate: 1.05,
    theater: false,
    progressPct: 0,
    customBoard: null, // { title, bullets[], formula?, speech } when interrupted with a question
    chatLog: [],       // [{ role: 'user'|'ai', text }]
    loadingAI: false
  };

  let progressTimer = null;
  let sceneStartTime = 0;
  let sceneDurationMs = 11000;
  let activeUtterance = null;
  let currentLessonObj = null;
  let currentMeta = null;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function getGeminiKey() {
    try { return localStorage.getItem(AI_KEY_STORAGE) || ''; } catch { return ''; }
  }
  function setGeminiKey(k) {
    try { localStorage.setItem(AI_KEY_STORAGE, (k || '').trim()); } catch {}
  }

  function getTutorMeta(lesson) {
    const base = (window.EL_TUTOR_DATA && window.EL_TUTOR_DATA[lesson.id]) || {};
    return {
      visual: base.visual || 'bringup_flow',
      analogy: base.analogy || `把「${lesson.title}」想成一套可量化的物理因果模型：先抓準主導參數與限制邊界，再用實測數據驗證假設。`,
      keyTakeaway: base.keyTakeaway || lesson.answer,
      channel: base.channel || 'EEVblog / Phil\'s Lab / Robert Feranec / TI',
      videoQuery: base.videoQuery || `${lesson.en} hardware engineering explained`,
      socraticHint: base.socraticHint || `先不看公式，試著從能量守恆、阻抗或時序邊界的角度，推想「${lesson.interview}」的核心原因。`
    };
  }

  // Build 5-scene whiteboard video storyboard for any lesson
  function buildScenes(lesson, meta) {
    const isEn = state.lang === 'en';
    const shortFormula = (lesson.formula || '').split('；').slice(0, 3).join('  |  ');

    if (isEn) {
      return [
        {
          label: '1. Intuition',
          badge: 'SCENE 01 · BIG PICTURE',
          headline: lesson.en,
          bullets: [
            `Topic: ${lesson.id} — ${lesson.title}`,
            `Key terms: ${lesson.keywords || lesson.en}`,
            'Goal: Build physical intuition before memorizing equations.'
          ],
          caption: `Welcome to ${lesson.id}: ${lesson.en}. Key engineering terms to master include ${lesson.keywords || lesson.en}. Let us break down the physical mechanism visually step by step.`,
          mode: 'visual'
        },
        {
          label: '2. Mechanism',
          badge: 'SCENE 02 · CORE MECHANISM',
          headline: 'How It Physically Works',
          bullets: [
            lesson.theory.slice(0, 62) + (lesson.theory.length > 62 ? '…' : ''),
            `Watch the animated whiteboard diagram for signal / current flow.`
          ],
          caption: `Observe the diagram on the whiteboard. Pay attention to the dominant parasitic paths, timing margins, or feedback loops that govern real-world hardware behavior.`,
          mode: 'visual'
        },
        {
          label: '3. Equations',
          badge: 'SCENE 03 · KEY EQUATIONS',
          headline: 'Design Formula Breakdown',
          formula: lesson.formula,
          bullets: [
            'Always verify operating assumptions before plugging numbers.',
            'Check worst-case temperature, voltage, and tolerance corners.'
          ],
          caption: `Here is the governing engineering relationship for ${lesson.en}. Never plug in nominal values blindly—always verify assumptions and worst-case corners.`,
          mode: 'formula'
        },
        {
          label: '4. Case & Pitfall',
          badge: 'SCENE 04 · REAL BOARD PITFALL',
          headline: 'Design Case & Classic Trap',
          bullets: [
            `Case: ${lesson.case}`,
            `Trap: ${lesson.pitfall || 'Verify parasitics and measurement setup.'}`
          ],
          caption: `In real hardware bring-up, most failures happen due to overlooked parasitics or setup errors. Always isolate one variable at a time and collect waveform evidence.`,
          mode: 'pitfall'
        },
        {
          label: '5. Interview Pitch',
          badge: 'SCENE 05 · 90s INTERVIEW READY',
          headline: 'How to Explain in an Interview',
          bullets: [
            `Q: ${lesson.interview}`,
            'Structure: Concept → Trade-off → Measurement Evidence → Result'
          ],
          caption: `In a technical interview on ${lesson.en}, structure your answer in 90 seconds: state the physical concept, explain the design trade-off, present concrete measurement evidence, and conclude with verified margin.`,
          mode: 'takeaway'
        }
      ];
    }

    return [
      {
        label: '1. 白話直覺',
        badge: '第 1 幕 · 30 秒聽懂直覺',
        headline: `${lesson.id}｜先用白話搞懂「${lesson.title}」`,
        bullets: [meta.analogy],
        caption: `歡迎來到 ${lesson.id}，${lesson.title}。先別背公式，用最白話的方式想像：${meta.analogy}`,
        mode: 'visual'
      },
      {
        label: '2. 動態圖解',
        badge: '第 2 幕 · 白板物理機制',
        headline: '看白板動畫：核心物理與電路機制',
        bullets: lesson.theory.split('；').map(s => s.trim()).filter(Boolean).slice(0, 3),
        caption: `接著看白板上的動態圖解。核心物理機制是：${lesson.theory}`,
        mode: 'visual'
      },
      {
        label: '3. 公式拆解',
        badge: '第 3 幕 · 關鍵公式與邊界',
        headline: '真正該記住的工程公式',
        formula: lesson.formula,
        bullets: [
          `核心關係：${shortFormula}`,
          '設計時先看「哪一項主導」，再檢查溫度、容差與最差角落。'
        ],
        caption: `把剛才的直覺寫成白板上的工程公式。計算時重點不是死背，而是知道每個變數調大或調小時，物理結果會往哪個方向走。`,
        mode: 'formula'
      },
      {
        label: '4. 案例與踩坑',
        badge: '第 4 幕 · 實戰數值與避雷',
        headline: '真實板子怎麼算？大家常踩什麼坑？',
        bullets: [
          `📌 案例：${lesson.case}`,
          `⚡ 踩坑：${lesson.pitfall || '操作前務必確認寄生參數與量測接地。'}`
        ],
        caption: `來看看實務案例：${lesson.case} 特別注意實務上最常踩的坑：${lesson.pitfall || ''}`,
        mode: 'pitfall'
      },
      {
        label: '5. 面試總結',
        badge: '第 5 幕 · 一句話帶走 + 驗收',
        headline: '面試官問這題，一句話切中要害！',
        bullets: [
          `🎯 一句話總結：${meta.keyTakeaway}`,
          `🎤 高頻追問：${lesson.interview}`,
          `🔬 實驗驗證：${lesson.lab}`
        ],
        caption: `最後幫你收斂成一句面試精華：${meta.keyTakeaway} 記住這句話，你就能隨時舉手追問，或直接往下做單元測驗驗收！`,
        mode: 'takeaway'
      }
    ];
  }

  // Animated Whiteboard SVG Generator (progressive stroke-draw + pulse animations!)
  function renderVisualSVG(visualType, sceneIdx) {
    // Re-trigger CSS animation on scene change using unique key attribute
    const k = `wb-anim s${sceneIdx}`;
    const commonGrid = `
      <defs>
        <pattern id="wbGrid" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.9" fill="#5eead4" opacity="0.16"/>
        </pattern>
        <marker id="arrTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 1L10 5L0 9z" fill="#5eead4"/>
        </marker>
        <marker id="arrCoral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 1L10 5L0 9z" fill="#fb7185"/>
        </marker>
        <marker id="arrAmber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 1L10 5L0 9z" fill="#fbbf24"/>
        </marker>
      </defs>
      <rect width="640" height="260" fill="url(#wbGrid)"/>`;

    let body = '';
    switch (visualType) {
      case 'rlc_srf':
        body = `
          <g class="${k}">
            <text x="26" y="30" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">MLCC PARASITIC MODEL &amp; IMPEDANCE Z(f)</text>
            <!-- Circuit left -->
            <path class="wb-draw" d="M26 125 H62 l7-14 10 28 10-28 10 28 10-14 h25 q10-28 20 0 q10-28 20 0 q10-28 20 0 h26" stroke="#5eead4" stroke-width="3" fill="none"/>
            <path class="wb-draw d1" d="M220 92 V158 M236 92 V158 M236 125 H278" stroke="#60a5fa" stroke-width="3" fill="none"/>
            <g fill="#e2e8f0" font-size="13" text-anchor="middle" class="wb-fade d1">
              <text x="86" y="168" fill="#fbbf24">ESR</text>
              <text x="164" y="168" fill="#fb7185">ESL (感性)</text>
              <text x="228" y="178" fill="#60a5fa">C_eff</text>
            </g>
            <!-- Bode V-curve right -->
            <path d="M322 215 H612 M322 215 V46" stroke="#64748b" stroke-width="1.8"/>
            <path class="wb-draw d1" d="M338 62 L456 184 Q468 196 480 184 L596 62" stroke="#5eead4" stroke-width="3.6" fill="none"/>
            <line class="wb-fade d2" x1="468" y1="188" x2="468" y2="215" stroke="#fb7185" stroke-width="2" stroke-dasharray="4 3"/>
            <circle class="wb-pulse" cx="468" cy="188" r="6" fill="#fb7185"/>
            <g font-size="12" class="wb-fade d2">
              <text x="330" y="54" fill="#94a3b8">|Z(f)|</text>
              <text x="588" y="234" fill="#94a3b8">Freq</text>
              <text x="352" y="114" fill="#60a5fa">容性區 1/ωC</text>
              <text x="512" y="114" fill="#fb7185" font-weight="700">感性區 ω·ESL</text>
              <text x="468" y="236" fill="#fbbf24" text-anchor="middle" font-weight="700">fSRF = 1/(2π√LC)</text>
            </g>
          </g>`;
        break;

      case 'rc_transient':
        body = `
          <g class="${k}">
            <text x="26" y="30" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">RC STEP RESPONSE · τ = R·C</text>
            <path d="M74 212 H596 M74 212 V48" stroke="#64748b" stroke-width="1.8"/>
            <line x1="74" y1="68" x2="590" y2="68" stroke="#94a3b8" stroke-dasharray="5 4" opacity="0.5"/>
            <path class="wb-draw" d="M74 212 Q150 94 285 75 T585 69" stroke="#5eead4" stroke-width="4" fill="none"/>
            <g stroke="#fbbf24" stroke-dasharray="4 3" stroke-width="1.6" class="wb-fade d1">
              <line x1="176" y1="121" x2="176" y2="212"/><line x1="74" y1="121" x2="176" y2="121"/>
              <line x1="380" y1="75" x2="380" y2="212"/><line x1="540" y1="70" x2="540" y2="212"/>
            </g>
            <circle class="wb-pulse" cx="176" cy="121" r="6" fill="#fbbf24"/>
            <circle class="wb-fade d2" cx="380" cy="75" r="5" fill="#5eead4"/>
            <circle class="wb-fade d2" cx="540" cy="70" r="5" fill="#60a5fa"/>
            <g fill="#e2e8f0" font-size="13" class="wb-fade d1">
              <text x="64" y="73" text-anchor="end">Vf</text>
              <text x="64" y="126" text-anchor="end" fill="#fbbf24" font-weight="700">63.2%</text>
              <text x="176" y="236" text-anchor="middle" fill="#fbbf24" font-weight="700">1τ</text>
              <text x="380" y="236" text-anchor="middle">3τ (95%)</text>
              <text x="540" y="236" text-anchor="middle" fill="#60a5fa">5τ (99.3%)</text>
              <text x="355" y="156" fill="#5eead4" text-anchor="middle" font-weight="600">tr (10%→90%) ≈ 2.2τ</text>
            </g>
          </g>`;
        break;

      case 'buck_hotloop':
        body = `
          <g class="${k}">
            <text x="26" y="28" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">SYNCHRONOUS BUCK · HOT LOOP &amp; INDUCTOR CURRENT</text>
            <rect class="wb-fade" x="34" y="48" width="222" height="162" rx="12" fill="#fb7185" fill-opacity="0.12" stroke="#fb7185" stroke-width="2.2" stroke-dasharray="7 5"/>
            <text x="145" y="68" fill="#fb7185" font-size="12" font-weight="700" text-anchor="middle">HIGH di/dt HOT LOOP (越短越小越好!)</text>
            <path class="wb-draw" d="M62 84 H222 V106 M222 142 V196 H62 V154 M62 128 V84" stroke="#fb7185" stroke-width="3" fill="none"/>
            <path d="M48 128 H76 M48 142 H76 M62 142 V154" stroke="#60a5fa" stroke-width="3"/>
            <rect x="200" y="102" width="44" height="32" rx="5" fill="#1e293b" stroke="#5eead4" stroke-width="2.4"/>
            <rect x="200" y="150" width="44" height="32" rx="5" fill="#1e293b" stroke="#5eead4" stroke-width="2.4"/>
            <path class="wb-draw d1" d="M222 134 V150 M222 142 H310 q13-30 26 0 q13-30 26 0 q13-30 26 0 H555" stroke="#5eead4" stroke-width="3.2" fill="none"/>
            <path class="wb-draw d2" d="M474 142 V160 M460 160 H488 M460 172 H488 M474 172 V196 H222" stroke="#60a5fa" stroke-width="2.8" fill="none"/>
            <!-- Animated current dot along SW -> L -> Load -->
            <circle r="5" fill="#fbbf24">
              <animateMotion dur="2.2s" repeatCount="indefinite" path="M222 142 H310 L388 142 H555"/>
            </circle>
            <g fill="#e2e8f0" font-size="12" text-anchor="middle">
              <text x="92" y="140" fill="#60a5fa" font-weight="700">Cin</text>
              <text x="222" y="122" font-size="11">HS</text>
              <text x="222" y="170" font-size="11">LS</text>
              <text x="275" y="128" fill="#fbbf24" font-weight="700">SW</text>
              <text x="349" y="168" fill="#5eead4" font-weight="700">L (ΔIL)</text>
              <text x="474" y="128" fill="#60a5fa">Cout</text>
              <text x="556" y="130" fill="#5eead4" font-weight="700">Vout = D·Vin</text>
            </g>
            <!-- Mini triangular ΔIL wave -->
            <path class="wb-draw d2" d="M498 228 L522 206 L546 228 L570 206 L594 228" stroke="#fbbf24" stroke-width="2.4" fill="none"/>
            <text x="546" y="246" fill="#fbbf24" font-size="11" text-anchor="middle">連續三角電流 ΔIL</text>
          </g>`;
        break;

      case 'tline_wave':
      case 'reflection_bounce':
        body = `
          <g class="${k}">
            <text x="26" y="28" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">TRANSMISSION LINE WAVE · Z0 = √(L'/C') · RETURN CURRENT</text>
            <!-- Signal trace & GND plane -->
            <rect x="46" y="96" width="548" height="14" rx="4" fill="#fbbf24"/>
            <rect x="34" y="182" width="572" height="18" rx="4" fill="#475569"/>
            <!-- Moving EM wave pulse -->
            <path class="wb-draw" d="M74 74 H192 L212 46 H312 L332 74 H545" stroke="#5eead4" stroke-width="3.2" fill="none" marker-end="url(#arrTeal)"/>
            <!-- Animated traveling wave packet -->
            <rect x="0" y="88" width="46" height="30" rx="6" fill="#5eead4" fill-opacity="0.32" stroke="#5eead4" stroke-width="2">
              <animate attributeName="x" values="54;520;54" dur="3.4s" repeatCount="indefinite"/>
            </rect>
            <!-- Mirror return current underneath -->
            <rect x="0" y="178" width="46" height="24" rx="5" fill="#fb7185" fill-opacity="0.35" stroke="#fb7185" stroke-width="2">
              <animate attributeName="x" values="520;54;520" dur="3.4s" repeatCount="indefinite"/>
            </rect>
            <!-- Field lines -->
            <g stroke="#60a5fa" stroke-width="2" fill="none" opacity="0.7" class="wb-fade d1">
              <path d="M160 112 Q132 146 160 180 M260 112 Q232 146 260 180 M360 112 Q332 146 360 180 M460 112 Q432 146 460 180"/>
            </g>
            <g fill="#e2e8f0" font-size="13" text-anchor="middle">
              <text x="128" y="64" fill="#5eead4" font-weight="700">vp ≈ 150 mm/ns →</text>
              <text x="530" y="64" fill="#fb7185" font-weight="700">ΓL = (ZL−Z0)/(ZL+Z0)</text>
              <text x="320" y="152" fill="#93c5fd">電磁場緊密鎖在訊號線與參考平面之間</text>
              <text x="320" y="226" fill="#fb7185" font-weight="700">← 高頻 Return Current（緊貼訊號正下方最小電感路徑）</text>
            </g>
          </g>`;
        break;

      case 'pdn_curve':
        body = `
          <g class="${k}">
            <text x="26" y="28" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">PDN IMPEDANCE PROFILE vs TARGET IMPEDANCE</text>
            <path d="M58 210 H604 M58 210 V46" stroke="#64748b" stroke-width="1.8"/>
            <line class="wb-draw" x1="58" y1="104" x2="600" y2="104" stroke="#fb7185" stroke-width="2.6" stroke-dasharray="8 5"/>
            <path class="wb-draw d1" d="M64 188 Q120 182 162 134 Q188 106 218 152 Q262 168 308 118 Q336 66 368 138 Q418 166 482 126 Q532 96 592 62" stroke="#5eead4" stroke-width="3.6" fill="none"/>
            <circle class="wb-pulse" cx="336" cy="84" r="7" fill="#fb7185"/>
            <g font-size="12" class="wb-fade d1">
              <text x="68" y="94" fill="#fb7185" font-weight="700">Z_target = ΔV_allow / ΔI_step（不可超標紅線）</text>
              <text x="352" y="76" fill="#fbbf24" font-weight="700">⚠ 並聯反共振峰 Anti-Resonance</text>
              <text x="108" y="232" fill="#cbd5e1" text-anchor="middle">VRM</text>
              <text x="222" y="232" fill="#cbd5e1" text-anchor="middle">Bulk Cap</text>
              <text x="366" y="232" fill="#5eead4" text-anchor="middle" font-weight="700">板級 MLCC</text>
              <text x="530" y="232" fill="#60a5fa" text-anchor="middle">Plane / Pkg / Die</text>
            </g>
          </g>`;
        break;

      case 'eye_diagram':
        body = `
          <g class="${k}">
            <text x="26" y="28" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">HIGH-SPEED SERIAL EYE DIAGRAM · UI = 1 / DATA RATE</text>
            <g class="wb-draw" stroke="#5eead4" stroke-width="2.8" fill="none">
              <path d="M52 68 H142 Q204 68 236 134 Q268 200 330 200 H426 Q488 200 520 134 Q552 68 596 68"/>
              <path d="M52 200 H142 Q204 200 236 134 Q268 68 330 68 H426 Q488 68 520 134 Q552 200 596 200"/>
              <path d="M52 68 H596 M52 200 H596" opacity="0.45"/>
            </g>
            <polygon class="wb-fade d1" points="308,134 348,100 408,100 448,134 408,168 348,168" fill="#fb7185" fill-opacity="0.24" stroke="#fb7185" stroke-width="2.4"/>
            <line class="wb-fade d2" x1="378" y1="70" x2="378" y2="198" stroke="#fbbf24" stroke-width="2.2" stroke-dasharray="4 3"/>
            <circle class="wb-pulse" cx="378" cy="134" r="5" fill="#fbbf24"/>
            <g font-size="12.5" text-anchor="middle" class="wb-fade d1">
              <text x="378" y="138" fill="#fb7185" font-weight="700">Eye Mask</text>
              <text x="378" y="54" fill="#fbbf24" font-weight="700">Eye Height（損耗 / 雜訊裕度）</text>
              <text x="378" y="232" fill="#5eead4" font-weight="700">← Eye Width（1 UI − Total Jitter）→</text>
            </g>
          </g>`;
        break;

      case 'timing_cdc':
      case 'sta_path':
        body = `
          <g class="${k}">
            <text x="26" y="28" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">TIMING CLOSURE · SETUP / HOLD WINDOW &amp; SLACK</text>
            <!-- Clock -->
            <text x="28" y="90" fill="#5eead4" font-size="13" font-weight="700">CLK</text>
            <path class="wb-draw" d="M74 100 H250 V58 H410 V100 H596" stroke="#5eead4" stroke-width="3.2" fill="none"/>
            <!-- Data with forbidden zone -->
            <text x="28" y="166" fill="#60a5fa" font-size="13" font-weight="700">DATA</text>
            <rect class="wb-fade d1" x="190" y="134" width="60" height="44" fill="#fb7185" fill-opacity="0.28"/>
            <rect class="wb-fade d1" x="250" y="134" width="46" height="44" fill="#fbbf24" fill-opacity="0.28"/>
            <path class="wb-draw d1" d="M74 178 H164 L182 134 H322 L340 178 H596" stroke="#60a5fa" stroke-width="3" fill="none"/>
            <line x1="250" y1="48" x2="250" y2="208" stroke="#fb7185" stroke-width="2" stroke-dasharray="5 4"/>
            <circle class="wb-pulse" cx="250" cy="79" r="5.5" fill="#fb7185"/>
            <g font-size="12.5" text-anchor="middle" class="wb-fade d2">
              <text x="220" y="204" fill="#fb7185" font-weight="700">T_setup</text>
              <text x="276" y="204" fill="#fbbf24" font-weight="700">T_hold</text>
              <text x="466" y="148" fill="#5eead4" font-weight="700">Setup：降頻可救 / 插 Pipeline</text>
              <text x="466" y="172" fill="#fbbf24" font-weight="700">Hold：同一邊緣，降頻無效！</text>
              <text x="320" y="240" fill="#cbd5e1">Slack ≥ 0 才算收斂 · 單 Bit 跨時鐘域必加 2-FF 同步器</text>
            </g>
          </g>`;
        break;

      case 'bode_transient':
        body = `
          <g class="${k}">
            <text x="26" y="28" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">CONTROL LOOP BODE PLOT &amp; LOAD STEP RESPONSE</text>
            <path d="M56 124 H316 M56 218 V48" stroke="#64748b" stroke-width="1.6"/>
            <line x1="56" y1="196" x2="316" y2="196" stroke="#fb7185" stroke-dasharray="4 3"/>
            <path class="wb-draw" d="M64 62 L188 124 L306 184" stroke="#5eead4" stroke-width="3.2" fill="none"/>
            <path class="wb-draw d1" d="M64 136 Q178 144 232 186 T308 198" stroke="#fbbf24" stroke-width="2.8" fill="none"/>
            <line class="wb-fade d2" x1="188" y1="124" x2="188" y2="196" stroke="#fb7185" stroke-width="2" stroke-dasharray="4 3"/>
            <circle class="wb-pulse" cx="188" cy="124" r="5" fill="#5eead4"/>
            <g font-size="11.5" fill="#e2e8f0">
              <text x="50" y="128" text-anchor="end">0dB</text>
              <text x="50" y="200" text-anchor="end">−180°</text>
              <text x="188" y="110" text-anchor="middle" fill="#5eead4" font-weight="700">fc</text>
              <text x="200" y="172" fill="#fb7185" font-weight="700">PM ≥ 45°–60°</text>
            </g>
            <!-- Right: Load step -->
            <path d="M352 104 H414 V126 Q448 188 492 188 Q536 188 570 104 H612" class="wb-draw d1" stroke="#60a5fa" stroke-width="3.2" fill="none"/>
            <line x1="352" y1="104" x2="612" y2="104" stroke="#94a3b8" stroke-dasharray="4 3" opacity="0.5"/>
            <text x="485" y="76" fill="#60a5fa" font-size="13" text-anchor="middle" font-weight="700">負載步階暫態 ΔV</text>
            <text x="485" y="220" fill="#fbbf24" font-size="12" text-anchor="middle">ΔV ≈ ΔI·ESR + ΔI·Δt / C_eff</text>
          </g>`;
        break;

      case 'emi_cm_dm':
        body = `
          <g class="${k}">
            <text x="26" y="28" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">DIFFERENTIAL MODE vs COMMON MODE RADIATION</text>
            <!-- DM Left -->
            <rect x="28" y="54" width="270" height="176" rx="12" fill="#5eead4" fill-opacity="0.06" stroke="#5eead4" stroke-opacity="0.4"/>
            <text x="163" y="78" fill="#5eead4" font-size="13" font-weight="700" text-anchor="middle">差模電流 I_DM（磁場互相抵消）</text>
            <path class="wb-draw" d="M62 120 H264" stroke="#5eead4" stroke-width="3.2" marker-end="url(#arrTeal)"/>
            <path class="wb-draw d1" d="M264 162 H62" stroke="#5eead4" stroke-width="3.2" marker-end="url(#arrTeal)"/>
            <text x="163" y="208" fill="#cbd5e1" font-size="12" text-anchor="middle">小迴路 → 幾乎不輻射</text>
            <!-- CM Right -->
            <rect x="334" y="54" width="278" height="176" rx="12" fill="#fb7185" fill-opacity="0.08" stroke="#fb7185" stroke-opacity="0.5"/>
            <text x="473" y="78" fill="#fb7185" font-size="13" font-weight="700" text-anchor="middle">共模電流 I_CM（線纜變天線!）</text>
            <path class="wb-draw" d="M368 114 H576 M368 148 H576" stroke="#fb7185" stroke-width="3.2" marker-end="url(#arrCoral)"/>
            <path class="wb-draw d1" d="M576 168 Q473 216 368 168" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5 4" fill="none"/>
            <!-- Radiating waves -->
            <path class="wb-pulse" d="M454 96 Q473 84 492 96 M442 86 Q473 68 504 86" stroke="#fb7185" stroke-width="2" fill="none"/>
            <text x="473" y="214" fill="#fbbf24" font-size="12" text-anchor="middle" font-weight="700">數十 µA 即可讓暗室輻射超標！</text>
          </g>`;
        break;

      case 'pcb_return':
      case 'stackup_imp':
        body = `
          <g class="${k}">
            <text x="26" y="28" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">4-LAYER STACKUP · LAYER TRANSITION &amp; STITCHING VIA</text>
            <rect x="44" y="88" width="552" height="14" rx="2" fill="#475569"/>
            <rect x="44" y="168" width="552" height="14" rx="2" fill="#475569"/>
            <path class="wb-draw" d="M58 64 H276 V206 H584" stroke="#fbbf24" stroke-width="4.5" fill="none"/>
            <path class="wb-draw d1" d="M324 88 V182" stroke="#5eead4" stroke-width="7" fill="none"/>
            <path class="wb-draw d2" d="M566 192 H324 V96 H74" stroke="#5eead4" stroke-width="2.4" stroke-dasharray="6 4" fill="none" marker-end="url(#arrTeal)"/>
            <circle r="5" fill="#fbbf24">
              <animateMotion dur="2.5s" repeatCount="indefinite" path="M58 64 H276 V206 H584"/>
            </circle>
            <g fill="#e2e8f0" font-size="12.5">
              <text x="54" y="54" fill="#fbbf24" font-weight="700">L1 Top 高速訊號</text>
              <text x="54" y="118" fill="#94a3b8">L2 GND Plane</text>
              <text x="54" y="160" fill="#94a3b8">L3 GND Plane</text>
              <text x="342" y="140" fill="#5eead4" font-weight="700">← 緊鄰 GND Stitching Via 提供低感回流通道</text>
              <text x="456" y="228" fill="#fbbf24" font-weight="700">L4 Bottom 高速訊號</text>
            </g>
          </g>`;
        break;

      case 'scope_probe':
        body = `
          <g class="${k}">
            <text x="26" y="28" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">MEASUREMENT TRUTH · LONG GROUND LEAD vs GROUND SPRING</text>
            <rect x="26" y="48" width="282" height="184" rx="12" fill="#fb7185" fill-opacity="0.08" stroke="#fb7185"/>
            <text x="167" y="74" fill="#fb7185" font-size="13" font-weight="700" text-anchor="middle">✗ 長鱷魚夾地線（假振鈴）</text>
            <path class="wb-draw" d="M46 154 H96 L108 92 L120 192 L132 108 L144 178 L156 128 L170 166 L186 146 H286" stroke="#fb7185" stroke-width="2.8" fill="none"/>
            <text x="167" y="216" fill="#cbd5e1" font-size="11.5" text-anchor="middle">L_gnd ≈ 150 nH 與探棒電容共振</text>
            <rect x="332" y="48" width="282" height="184" rx="12" fill="#5eead4" fill-opacity="0.08" stroke="#5eead4"/>
            <text x="473" y="74" fill="#5eead4" font-size="13" font-weight="700" text-anchor="middle">✓ 短地彈簧（真實波形）</text>
            <path class="wb-draw d1" d="M352 168 H418 L434 114 H594" stroke="#5eead4" stroke-width="3.4" fill="none"/>
            <text x="473" y="216" fill="#5eead4" font-size="11.5" text-anchor="middle" font-weight="600">最小迴路電感 · 還原真實上升緣</text>
          </g>`;
        break;

      case 'pcie_ltssm':
      case 'asic_flow':
      case 'bringup_flow': {
        const steps = visualType === 'pcie_ltssm'
          ? ['Detect', 'Polling', 'Config', 'L0 運作', 'Recovery']
          : visualType === 'asic_flow'
          ? ['RTL 設計', 'Synthesis', 'STA/CDC', 'APR 實體', 'Signoff']
          : ['1.無電短路', '2.限流上電', '3.各軌時序', '4.時鐘復位', '5.驗證回歸'];
        body = `
          <g class="${k}">
            <text x="26" y="28" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">STEP-BY-STEP ENGINEERING PIPELINE</text>
            ${steps.map((st, idx) => {
              const x = 22 + idx * 122;
              const hi = idx === Math.min(sceneIdx, 4);
              return `
                <rect class="wb-fade" x="${x}" y="96" width="104" height="68" rx="11"
                  fill="${hi ? '#5eead4' : '#1e293b'}" fill-opacity="${hi ? '0.22' : '0.9'}"
                  stroke="${hi ? '#5eead4' : '#60a5fa'}" stroke-width="${hi ? '3' : '2'}"/>
                <text x="${x + 52}" y="135" fill="${hi ? '#5eead4' : '#e2e8f0'}" font-size="13" font-weight="700" text-anchor="middle">${st}</text>
                ${idx < 4 ? `<path class="wb-draw" d="M${x + 104} 130 H${x + 122}" stroke="#fbbf24" stroke-width="2.5" marker-end="url(#arrAmber)"/>` : ''}
              `;
            }).join('')}
            <text x="320" y="218" fill="#fbbf24" font-size="13" text-anchor="middle" font-weight="600">單變因驗證 · 每階段保留原始證據與量化裕度</text>
          </g>`;
        break;
      }

      case 'uart_wave':
      case 'serial_bus':
        body = `
          <g class="${k}">
            <text x="26" y="28" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">SERIAL PROTOCOL WAVEFORM &amp; CENTER SAMPLING</text>
            <path class="wb-draw" d="M30 88 H84 V162 H144 V88 H204 V162 H324 V88 H444 V162 H504 V88 H604" stroke="#5eead4" stroke-width="3.4" fill="none"/>
            <g stroke="#fb7185" stroke-width="2" stroke-dasharray="4 3" class="wb-fade d1">
              <line x1="114" y1="68" x2="114" y2="184"/><line x1="174" y1="68" x2="174" y2="184"/>
              <line x1="234" y1="68" x2="234" y2="184"/><line x1="294" y1="68" x2="294" y2="184"/>
              <line x1="534" y1="68" x2="534" y2="184"/>
            </g>
            <circle class="wb-pulse" cx="114" cy="162" r="5" fill="#fb7185"/>
            <circle class="wb-pulse" cx="174" cy="88" r="5" fill="#fbbf24"/>
            <g fill="#e2e8f0" font-size="12" text-anchor="middle">
              <text x="56" y="76" fill="#94a3b8">Idle(1)</text>
              <text x="114" y="206" fill="#fb7185" font-weight="700">Start</text>
              <text x="174" y="206">D0</text>
              <text x="234" y="206">D1</text>
              <text x="360" y="206">D2 … D7</text>
              <text x="534" y="206" fill="#5eead4" font-weight="700">Stop(1)</text>
              <text x="320" y="238" fill="#fbbf24">中心取樣最大化時序容忍裕度（對抗頻偏與邊緣抖動）</text>
            </g>
          </g>`;
        break;

      case 'async_fifo':
        body = `
          <g class="${k}">
            <text x="26" y="28" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">ASYNC FIFO · DUAL CLOCK DOMAINS + GRAY CODE CDC</text>
            <rect x="26" y="56" width="166" height="156" rx="12" fill="#5eead4" fill-opacity="0.1" stroke="#5eead4" stroke-width="2"/>
            <rect x="242" y="76" width="156" height="104" rx="12" fill="#1e293b" stroke="#60a5fa" stroke-width="2.6"/>
            <rect x="448" y="56" width="166" height="156" rx="12" fill="#fbbf24" fill-opacity="0.1" stroke="#fbbf24" stroke-width="2"/>
            <path class="wb-draw" d="M192 118 H242 M398 118 H448" stroke="#60a5fa" stroke-width="3" marker-end="url(#arrTeal)"/>
            <path class="wb-draw d1" d="M192 178 H448" stroke="#fb7185" stroke-width="2.4" stroke-dasharray="6 4"/>
            <g fill="#e2e8f0" font-size="12.5" text-anchor="middle">
              <text x="109" y="88" fill="#5eead4" font-weight="700">Write (wclk)</text>
              <text x="109" y="130">wptr → Gray</text>
              <text x="109" y="156" fill="#94a3b8">產生 Full</text>
              <text x="320" y="124" fill="#60a5fa" font-weight="700">Dual-Port BRAM</text>
              <text x="320" y="148" font-size="11.5" fill="#94a3b8">資料安全緩衝</text>
              <text x="531" y="88" fill="#fbbf24" font-weight="700">Read (rclk)</text>
              <text x="531" y="130">rptr → Gray</text>
              <text x="531" y="156" fill="#94a3b8">產生 Empty</text>
              <text x="320" y="236" fill="#fb7185" font-weight="700">Gray Code 每次只變 1 Bit → 經 2-FF 安全跨越時鐘域</text>
            </g>
          </g>`;
        break;

      default:
        // Generic crisp engineering causal block diagram
        body = `
          <g class="${k}">
            <text x="26" y="28" fill="#94a3b8" font-size="12" font-family="ui-monospace,monospace">ENGINEERING CAUSAL MODEL · INPUT → MECHANISM → VERIFICATION</text>
            <rect class="wb-fade" x="34" y="88" width="150" height="82" rx="12" fill="#1e293b" stroke="#60a5fa" stroke-width="2.4"/>
            <rect class="wb-fade d1" x="242" y="76" width="166" height="106" rx="14" fill="#5eead4" fill-opacity="0.14" stroke="#5eead4" stroke-width="3"/>
            <rect class="wb-fade d2" x="466" y="88" width="140" height="82" rx="12" fill="#1e293b" stroke="#fbbf24" stroke-width="2.4"/>
            <path class="wb-draw" d="M184 129 H242 M408 129 H466" stroke="#5eead4" stroke-width="3" marker-end="url(#arrTeal)"/>
            <circle r="5" fill="#fbbf24"><animateMotion dur="2.6s" repeatCount="indefinite" path="M184 129 H466"/></circle>
            <g fill="#e2e8f0" font-size="13" text-anchor="middle" font-weight="700">
              <text x="109" y="124" fill="#60a5fa">輸入條件</text><text x="109" y="146" font-size="11" font-weight="400" fill="#94a3b8">規格 / 邊界 / 角落</text>
              <text x="325" y="124" fill="#5eead4">核心物理機制</text><text x="325" y="148" font-size="11" font-weight="400" fill="#cbd5e1">寄生 / 迴路 / 時序</text>
              <text x="536" y="124" fill="#fbbf24">實測驗證</text><text x="536" y="146" font-size="11" font-weight="400" fill="#94a3b8">波形 / 裕度 / RCA</text>
            </g>
          </g>`;
        break;
    }
    return `<svg class="wb-svg" viewBox="0 0 640 260" role="img" aria-label="AI 動態白板教學圖">${commonGrid}${body}</svg>`;
  }

  // Speech Engine (zh-TW / en-US)
  function stopSpeech() {
    clearInterval(progressTimer);
    progressTimer = null;
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
    activeUtterance = null;
  }

  function pickVoice(lang) {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (lang === 'en') {
      return voices.find(v => /en[-_]US/i.test(v.lang) && /Samantha|Alex|Google|Natural/i.test(v.name))
        || voices.find(v => /en[-_]US/i.test(v.lang))
        || voices.find(v => /^en/i.test(v.lang)) || null;
    }
    return voices.find(v => /zh[-_]TW/i.test(v.lang) && /Meijia|Mei-Jia|Google|Yating|Hanhan|Natural/i.test(v.name))
      || voices.find(v => /zh[-_]TW/i.test(v.lang))
      || voices.find(v => /zh[-_]Hant|zh[-_]HK|zh/i.test(v.lang)) || null;
  }

  function speakText(text, onFinished) {
    stopSpeech();
    const clean = String(text || '').replace(/[*#`]/g, '').trim();
    // Estimate duration for smooth progress bar & silent auto-play
    const charsPerSec = state.lang === 'en' ? 14 * state.rate : 4.6 * state.rate;
    sceneDurationMs = Math.max(4500, Math.min(26000, Math.round((clean.length / charsPerSec) * 1000) + 1200));
    sceneStartTime = Date.now();
    state.progressPct = 0;

    let finishedCalled = false;
    const finishOnce = () => {
      if (finishedCalled) return;
      finishedCalled = true;
      clearInterval(progressTimer);
      progressTimer = null;
      state.progressPct = 100;
      updateProgressDOM();
      if (onFinished) onFinished();
    };

    progressTimer = setInterval(() => {
      const elapsed = Date.now() - sceneStartTime;
      state.progressPct = Math.min(99, Math.round((elapsed / sceneDurationMs) * 100));
      updateProgressDOM();
      // In silent mode OR fallback if browser TTS never fires onend
      if ((!state.voiceOn || !('speechSynthesis' in window)) && elapsed >= sceneDurationMs) {
        finishOnce();
      } else if (state.voiceOn && elapsed >= sceneDurationMs + 9000) {
        finishOnce();
      }
    }, 140);

    if (state.voiceOn && 'speechSynthesis' in window && clean) {
      try {
        const u = new SpeechSynthesisUtterance(clean);
        const v = pickVoice(state.lang);
        if (v) u.voice = v;
        u.lang = state.lang === 'en' ? 'en-US' : 'zh-TW';
        u.rate = state.rate;
        u.pitch = 1.0;
        u.onend = () => { if (state.playing) finishOnce(); };
        u.onerror = () => { /* let progressTimer gracefully finish */ };
        activeUtterance = u;
        window.speechSynthesis.speak(u);
      } catch {}
    }
  }

  function updateProgressDOM() {
    const bar = document.getElementById('wb-progress-fill');
    if (bar) bar.style.width = `${state.progressPct}%`;
  }

  function playCurrentScene() {
    if (!currentLessonObj) return;
    state.customBoard = null;
    const scenes = buildScenes(currentLessonObj, currentMeta);
    const sc = scenes[state.sceneIdx] || scenes[0];
    state.playing = true;
    renderPlayer();
    speakText(sc.caption, () => {
      if (!state.playing) return;
      if (state.sceneIdx < scenes.length - 1) {
        state.sceneIdx++;
        playCurrentScene();
      } else {
        state.playing = false;
        state.progressPct = 100;
        renderPlayer();
      }
    });
  }

  // Public Controls
  function mount(lesson) {
    if (!lesson) return;
    if (state.lessonId !== lesson.id) {
      stopSpeech();
      state.lessonId = lesson.id;
      state.sceneIdx = 0;
      state.playing = false;
      state.progressPct = 0;
      state.customBoard = null;
      state.chatLog = [];
      state.theater = false;
    }
    currentLessonObj = lesson;
    currentMeta = getTutorMeta(lesson);
    renderPlayer();
  }

  function destroy() {
    stopSpeech();
    state.playing = false;
  }

  function togglePlay() {
    if (!currentLessonObj) return;
    if (state.playing) {
      state.playing = false;
      stopSpeech();
      renderPlayer();
    } else {
      if (state.sceneIdx >= 4 && state.progressPct >= 100) state.sceneIdx = 0;
      playCurrentScene();
    }
  }

  function jumpScene(idx) {
    if (!currentLessonObj) return;
    state.sceneIdx = Math.max(0, Math.min(4, idx));
    state.customBoard = null;
    state.progressPct = 0;
    if (state.playing) playCurrentScene();
    else { stopSpeech(); renderPlayer(); }
  }

  function prevScene() { jumpScene(state.sceneIdx - 1); }
  function nextScene() { jumpScene(state.sceneIdx + 1); }

  function toggleVoice() {
    state.voiceOn = !state.voiceOn;
    if (state.playing) playCurrentScene();
    else renderPlayer();
  }

  function toggleLang() {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    if (state.playing) playCurrentScene();
    else renderPlayer();
  }

  function setRate(r) {
    state.rate = Number(r) || 1.0;
    if (state.playing) playCurrentScene();
    else renderPlayer();
  }

  function toggleTheater() {
    state.theater = !state.theater;
    renderPlayer();
  }

  // Interactive AhaBoard "舉手打斷發問" AI Tutor
  function buildOfflineTutorReply(q, lesson, meta) {
    const low = q.toLowerCase();
    if (/白話|比喻|聽不懂|簡單|analogy|eli5/.test(low)) {
      return {
        title: '💡 白話重講一次',
        bullets: [meta.analogy, `一句話重點：${meta.keyTakeaway}`],
        speech: `沒問題，我換個最白話的方式講：${meta.analogy} 記住這個核心：${meta.keyTakeaway}`
      };
    }
    if (/案例|計算|算一次|數字|公式|formula|calc/.test(low)) {
      return {
        title: '🧮 帶你拆解公式與實戰案例',
        formula: lesson.formula,
        bullets: [`案例：${lesson.case}`, `驗證重點：${lesson.lab}`],
        speech: `我們把數字帶進來看：${lesson.case} 實務量測時記得：${lesson.lab}`
      };
    }
    if (/考考|考我|提示|引導|練習|homework|hint|quiz/.test(low)) {
      return {
        title: '🎯 引導思考題（不爆雷模式）',
        bullets: [meta.socraticHint, '想好後可以對照本課下方「05 / 單元檢核測驗」或追問我解答！'],
        speech: `好，我出一題引導思考題不直接爆雷：${meta.socraticHint}`
      };
    }
    if (/坑|踩雷|避雷|錯|失敗|pitfall|trap|debug/.test(low)) {
      return {
        title: '⚡ 工程實務最常踩的坑',
        bullets: [lesson.pitfall || '未考慮寄生參數與最差溫度/電壓角落。', `排查驗證：${lesson.lab}`],
        speech: `這課最常讓工程師踩雷的地方是：${lesson.pitfall || '忽略寄生參數'}。量測時建議：${lesson.lab}`
      };
    }
    if (/面試|英文|90秒|怎麼講|interview|pitch/.test(low)) {
      return {
        title: '🎤 90 秒面試高分答法',
        bullets: [
          `常見考題：${lesson.interview}`,
          `高分回答：${lesson.answer}`,
          `關鍵英文術語：${lesson.keywords || lesson.en}`
        ],
        speech: `如果面試官問你：${lesson.interview}，你可以這樣切入：${lesson.answer}`
      };
    }
    // General fallback combining full lesson insight
    return {
      title: `🤖 家教即時補充：${lesson.id}`,
      formula: lesson.formula,
      bullets: [
        `核心機制：${lesson.theory}`,
        `實戰關鍵：${meta.keyTakeaway}`,
        '💡 提示：在「同步與筆記」填入免費 Gemini API Key 即可解鎖任意開放式深度追問！'
      ],
      speech: `關於你的問題，先抓回這課的核心物理機制：${lesson.theory} 最重要的一句話是：${meta.keyTakeaway}`
    };
  }

  async function askGeminiLive(question, lesson, meta, apiKey) {
    const prompt = `你是一位像 Ahaboard.ai 的頂級硬體研發 / IC 設計 AI 白板家教。
目前正在教導章節：${lesson.id} ${lesson.title} (${lesson.en})
核心理論：${lesson.theory}
核心公式：${lesson.formula}
實務案例：${lesson.case}
常見踩坑：${lesson.pitfall}
學生在觀看白板影片時舉手發問：「${question}」

請用繁體中文回答，口氣親切、極度白話但工程精準。請嚴格只回傳 JSON（不要 markdown code fence）：
{
  "title": "白板標題（15字內）",
  "formula": "若需要補充公式寫在這裡，否則空字串",
  "bullets": ["白板重點1（精簡）", "白板重點2", "白板重點3"],
  "speech": "適合語音朗讀的 2-4 句白話口語講解（約 60-120 字，避免唸出雜亂符號）"
}`;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, responseMimeType: 'application/json' }
      })
    });
    if (!res.ok) throw new Error(`Gemini API ${res.status}`);
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = text.replace(/^```json\s*|\s*```$/g, '').trim();
    return JSON.parse(cleaned);
  }

  async function askTutor(presetText) {
    if (!currentLessonObj) return;
    const inp = document.getElementById('wb-ask-input');
    const q = (presetText || inp?.value || '').trim();
    if (!q) return;
    if (inp) inp.value = '';

    // Pause video playback cleanly on interrupt
    state.playing = false;
    stopSpeech();
    state.chatLog.push({ role: 'user', text: q });

    const key = getGeminiKey();
    const isPreset = Boolean(presetText);

    if (key && !isPreset) {
      state.loadingAI = true;
      renderPlayer();
      try {
        const reply = await askGeminiLive(q, currentLessonObj, currentMeta, key);
        state.loadingAI = false;
        state.customBoard = reply;
        state.chatLog.push({ role: 'ai', text: reply.speech || reply.bullets?.join(' ') || '' });
        renderPlayer();
        if (state.voiceOn && reply.speech) speakText(reply.speech, null);
        return;
      } catch (err) {
        state.loadingAI = false;
        // Graceful fallback to offline engine
        const fb = buildOfflineTutorReply(q, currentLessonObj, currentMeta);
        fb.bullets.push(`（Live AI 暫時連線失敗：${err.message}，已自動切回離線家教）`);
        state.customBoard = fb;
        state.chatLog.push({ role: 'ai', text: fb.speech });
        renderPlayer();
        if (state.voiceOn) speakText(fb.speech, null);
        return;
      }
    }

    const reply = buildOfflineTutorReply(q, currentLessonObj, currentMeta);
    state.customBoard = reply;
    state.chatLog.push({ role: 'ai', text: reply.speech });
    renderPlayer();
    if (state.voiceOn) speakText(reply.speech, null);
  }

  function backToStoryboard() {
    state.customBoard = null;
    stopSpeech();
    renderPlayer();
  }

  // Extract YouTube video ID from standard / short / embed URLs
  function parseYouTubeId(url) {
    const s = String(url || '').trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
    const m = s.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : '';
  }

  function renderPlayer() {
    const host = document.getElementById('tutor-theater-root');
    if (!host || !currentLessonObj) return;

    const scenes = buildScenes(currentLessonObj, currentMeta);
    const sc = scenes[state.sceneIdx] || scenes[0];
    const isCustom = Boolean(state.customBoard);
    const pinnedYt = typeof window.getPinnedVideo === 'function' ? window.getPinnedVideo(currentLessonObj.id) : '';
    const ytSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(currentMeta.videoQuery)}`;
    const hasKey = Boolean(getGeminiKey());

    host.innerHTML = `
      <div class="tutor-shell ${state.theater ? 'theater-mode' : ''}">
        <div class="tutor-head">
          <div>
            <span class="tutor-live-pill">✦ AI 白板影片家教</span>
            <span class="muted" style="margin-left:8px">${hasKey ? 'Gemini 即時追問已連線' : '離線互動白板引擎（免金鑰即用）'}</span>
          </div>
          <div class="tutor-head-btns">
            <button class="sm" onclick="ELTutor.toggleLang()" title="切換中文白話 / 英文面試講解">${state.lang === 'zh' ? '🇹🇼 中文白話' : '🇺🇸 English Pitch'}</button>
            <button class="sm" onclick="ELTutor.toggleTheater()">${state.theater ? '⤢ 退出劇院' : '⤢ 劇院放大'}</button>
          </div>
        </div>

        <!-- 16:9 Interactive Animated Whiteboard Screen -->
        <div class="wb-stage">
          <div class="wb-topbar">
            <span class="wb-badge">${esc(isCustom ? '✋ 舉手打斷 · AI 家教即時板書' : sc.badge)}</span>
            ${isCustom ? `<button class="wb-back-btn" onclick="ELTutor.backToStoryboard()">↩ 回到第 ${state.sceneIdx + 1} 幕影片</button>` : `<span class="wb-step-txt">第 ${state.sceneIdx + 1} / ${scenes.length} 幕</span>`}
          </div>

          <div class="wb-body">
            <div class="wb-visual-pane">
              ${renderVisualSVG(currentMeta.visual, state.sceneIdx)}
            </div>
            <div class="wb-notes-pane">
              <h3 class="wb-headline">${esc(isCustom ? state.customBoard.title : sc.headline)}</h3>
              ${(isCustom ? state.customBoard.formula : sc.formula) ? `<div class="wb-formula">${esc(isCustom ? state.customBoard.formula : sc.formula)}</div>` : ''}
              <ul class="wb-bullets">
                ${(isCustom ? (state.customBoard.bullets || []) : sc.bullets).map((b, i) => `<li style="animation-delay:${i * 0.22}s">${esc(b)}</li>`).join('')}
              </ul>
            </div>
          </div>

          <!-- Synchronized Live Subtitles -->
          <div class="wb-subtitle">
            <span>${state.loadingAI ? '🤖 AI 家教正在構思白板板書…' : esc(isCustom ? (state.customBoard.speech || '') : sc.caption)}</span>
          </div>

          <!-- Video Progress Bar -->
          <div class="wb-progress-track">
            <div class="wb-progress-fill" id="wb-progress-fill" style="width:${state.progressPct}%"></div>
          </div>
        </div>

        <!-- Video Player Controls + 5-Scene Chapter Scrubber -->
        <div class="wb-controls">
          <div class="wb-ctrl-left">
            <button class="primary sm" onclick="ELTutor.togglePlay()">${state.playing ? '⏸ 暫停講解' : '▶ 播放白板影片'}</button>
            <button class="sm" onclick="ELTutor.prevScene()" ${state.sceneIdx === 0 ? 'disabled' : ''}>⏮ 上一幕</button>
            <button class="sm" onclick="ELTutor.nextScene()" ${state.sceneIdx === scenes.length - 1 ? 'disabled' : ''}>下一幕 ⏭</button>
            <button class="sm ${state.voiceOn ? 'active' : ''}" onclick="ELTutor.toggleVoice()">${state.voiceOn ? '🔊 語音開' : '🔇 靜音字幕'}</button>
            <select class="sm" onchange="ELTutor.setRate(this.value)" aria-label="語速" style="padding:4px 8px">
              ${[0.85, 1.0, 1.05, 1.25, 1.5].map(r => `<option value="${r}" ${Math.abs(state.rate - r) < 0.01 ? 'selected' : ''}>${r}x</option>`).join('')}
            </select>
          </div>
          <div class="wb-chapters">
            ${scenes.map((s, i) => `<button class="wb-ch-btn ${!isCustom && i === state.sceneIdx ? 'active' : ''}" onclick="ELTutor.jumpScene(${i})">${esc(s.label)}</button>`).join('')}
          </div>
        </div>

        <!-- Ahaboard-Style "舉手打斷發問" Panel -->
        <div class="wb-qa-panel">
          <div class="wb-chips">
            <span class="muted" style="font-size:12px">✋ 聽不懂隨時打斷問家教：</span>
            <button class="wb-chip" onclick="ELTutor.askTutor('用更白話的比喻再講一次')">💡 更白話比喻</button>
            <button class="wb-chip" onclick="ELTutor.askTutor('帶我一步步算這課案例')">🧮 算一次案例</button>
            <button class="wb-chip" onclick="ELTutor.askTutor('實務最容易踩什麼坑？')">⚡ 踩坑避雷</button>
            <button class="wb-chip" onclick="ELTutor.askTutor('出題引導考考我（不爆雷）')">🎯 引導題考我</button>
            <button class="wb-chip" onclick="ELTutor.askTutor('教我面試 90 秒怎麼講')">🎤 面試 90 秒</button>
          </div>
          <div class="toolbar" style="margin:8px 0 0">
            <input id="wb-ask-input" type="text" placeholder="${hasKey ? '輸入任何硬體疑問（Gemini 家教將直接寫上白板並朗讀）…' : '輸入問題或點上方快速提問（可於同步頁設定免費 Gemini Key 啟用自由追問）…'}" onkeydown="if(event.key==='Enter')ELTutor.askTutor()">
            <button class="primary sm" onclick="ELTutor.askTutor()" ${state.loadingAI ? 'disabled' : ''}>舉手發問</button>
          </div>
        </div>

        <!-- Companion Real-World Video Bar (Curated + Personal Pinned YouTube Sync) -->
        <div class="wb-video-bar">
          <div class="split" style="flex-wrap:wrap;gap:8px">
            <div>
              <b style="font-size:13.5px">🎬 搭配實戰教學影片</b>
              <span class="muted" style="margin-left:6px">推薦頻道：${esc(currentMeta.channel)}</span>
            </div>
            <div class="toolbar" style="margin:0">
              <a class="yt-search-link" href="${ytSearchUrl}" target="_blank" rel="noopener">▶ YouTube 精準搜尋本課影片 ↗</a>
              <button class="sm" onclick="window._promptPinVideo('${currentLessonObj.id}')">${pinnedYt ? '✎ 更換釘選影片' : '+ 釘選我的 YouTube 影片'}</button>
              ${pinnedYt ? `<button class="sm danger" onclick="window._clearPinVideo('${currentLessonObj.id}')">移除</button>` : ''}
            </div>
          </div>
          ${pinnedYt ? `
            <div class="yt-embed-wrap">
              <iframe src="https://www.youtube.com/embed/${esc(pinnedYt)}" title="Lesson Video" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>
            </div>` : ''}
        </div>
      </div>`;
  }

  return {
    mount,
    destroy,
    togglePlay,
    jumpScene,
    prevScene,
    nextScene,
    toggleVoice,
    toggleLang,
    setRate,
    toggleTheater,
    askTutor,
    backToStoryboard,
    parseYouTubeId,
    getGeminiKey,
    setGeminiKey,
    getTutorMeta,
    buildScenes
  };
})();
