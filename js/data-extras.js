// Engineering Lab v2.0 — Deep-Dive Derivations, SVG Diagrams & Practical Code Labs
// All SVGs use currentColor & balanced stroke tones so they render crisply in both Light & Dark themes.

window.EL_EXTRA = {
  L01: `<h3>公式推導：從元件關係到串聯自諧振</h3>
<p>電容 <code>q = C·v</code> 對時間微分得 <code>i = C·dv/dt</code>；正弦穩態 <code>e^(jωt)</code> 下微分相當於乘 <code>jω</code>，故 <code>ZC = 1/(jωC)</code>；同理 <code>ZL = jωL</code>。真實 MLCC 串聯模型為 <code>Z(ω) = ESR + j(ω·ESL − 1/(ωC))</code>，令虛部為 0 即得自諧振頻率 <code>fSRF = 1/(2π√(ESL·C))</code>。</p>
<svg class="diagram" viewBox="0 0 640 200" role="img" aria-label="MLCC ESR ESL 串聯等效模型與阻抗曲線">
  <g stroke="currentColor" stroke-width="2.2" fill="none" opacity="0.85">
    <path d="M24 92H72l8-14 12 28 12-28 12 28 12-14h42q11-30 22 0q11-30 22 0q11-30 22 0h44"/>
    <path d="M280 62V122M298 62V122M298 92H345"/>
  </g>
  <g fill="currentColor" font-size="13" text-anchor="middle">
    <text x="104" y="142" font-weight="600">ESR</text>
    <text x="203" y="142" font-weight="600">ESL</text>
    <text x="289" y="142" font-weight="600">C_eff</text>
    <text x="184" y="34" font-weight="700">MLCC 串聯寄生模型</text>
  </g>
  <g transform="translate(380,26)">
    <path d="M18 130H235M18 130V14" stroke="currentColor" stroke-width="1.6" opacity="0.5"/>
    <path d="M26 24L118 108Q126 116 134 108L226 24" stroke="#2c9ba3" stroke-width="3" fill="none"/>
    <line x1="126" y1="112" x2="126" y2="130" stroke="#e07a5f" stroke-width="1.6" stroke-dasharray="4 3"/>
    <circle cx="126" cy="112" r="4" fill="#e07a5f"/>
    <g fill="currentColor" font-size="11.5">
      <text x="24" y="12">log|Z|</text>
      <text x="210" y="146">log f</text>
      <text x="48" y="64" fill="#2c9ba3">容性 −20dB/dec</text>
      <text x="150" y="64" fill="#e07a5f">感性 +20dB/dec</text>
      <text x="126" y="146" text-anchor="middle" fill="#e07a5f" font-weight="700">fSRF (|Z|=ESR)</text>
    </g>
  </g>
</svg>
<h3>計算與 SPICE 練習</h3>
<p>比較 <code>100 nF (ESL=0.5 nH)</code> 與 <code>10 µF (ESL=1 nH)</code> 的 SRF，並於 SPICE 加入 <code>1 nH</code> 實裝迴路電感觀察並聯反共振峰。</p>
<details><summary>展開解答</summary><p>理想 SRF 分別約 <b>22.5 MHz</b> 與 <b>1.59 MHz</b>；實裝後迴路電感往往大於封裝本身 ESL，且 DC bias 會拉高有效 SRF 並縮小低頻容性裕度。</p></details>`,

  L03: `<h3>RC 充放電曲線與關鍵時間點</h3>
<svg class="diagram" viewBox="0 0 640 200" role="img" aria-label="一階 RC 充電暫態曲線">
  <path d="M60 165H590M60 165V22" stroke="currentColor" stroke-width="1.8" opacity="0.55"/>
  <line x1="60" y1="36" x2="585" y2="36" stroke="currentColor" stroke-width="1.2" stroke-dasharray="5 4" opacity="0.4"/>
  <path d="M60 165 Q130 58 240 42 T580 36.8" stroke="#2c9ba3" stroke-width="3.2" fill="none"/>
  <g stroke="#e07a5f" stroke-width="1.4" stroke-dasharray="4 3">
    <line x1="155" y1="83.5" x2="155" y2="165"/><line x1="60" y1="83.5" x2="155" y2="83.5"/>
    <line x1="345" y1="42.5" x2="345" y2="165"/><line x1="535" y1="37" x2="535" y2="165"/>
  </g>
  <circle cx="155" cy="83.5" r="4.5" fill="#e07a5f"/>
  <circle cx="345" cy="42.5" r="4.5" fill="#2c9ba3"/>
  <circle cx="535" cy="37" r="4.5" fill="#2c9ba3"/>
  <g fill="currentColor" font-size="12.5">
    <text x="52" y="40" text-anchor="end">Vf</text>
    <text x="52" y="88" text-anchor="end" fill="#e07a5f" font-weight="700">63.2%</text>
    <text x="155" y="185" text-anchor="middle" font-weight="700">1τ</text>
    <text x="345" y="185" text-anchor="middle">3τ (95.0%)</text>
    <text x="535" y="185" text-anchor="middle">5τ (99.3%)</text>
    <text x="275" y="118">10%–90% 上升時間 tr ≈ 2.2τ ≈ 0.35 / fc</text>
  </g>
</svg>`,

  L07: `<h3>Setup / Hold 取樣窗口與 2-FF 同步器</h3>
<svg class="diagram" viewBox="0 0 640 210" role="img" aria-label="Setup Hold 時序窗口與雙級同步器">
  <g transform="translate(16,12)">
    <text x="10" y="18" fill="currentColor" font-size="13" font-weight="700">1. Setup / Hold 取樣禁區</text>
    <text x="10" y="64" fill="currentColor" font-size="12">CLK</text>
    <path d="M52 72H145V44H245V72H290" stroke="#2c9ba3" stroke-width="2.6" fill="none"/>
    <text x="10" y="116" fill="currentColor" font-size="12">DATA</text>
    <rect x="108" y="96" width="37" height="28" fill="#e07a5f" opacity="0.22"/>
    <rect x="145" y="96" width="28" height="28" fill="#f2cc8f" opacity="0.32"/>
    <path d="M52 124H96L108 96H188L200 124H290" stroke="currentColor" stroke-width="2.2" fill="none"/>
    <line x1="145" y1="36" x2="145" y2="144" stroke="#e07a5f" stroke-width="1.5" stroke-dasharray="4 3"/>
    <text x="126" y="156" fill="#e07a5f" font-size="11.5" text-anchor="middle" font-weight="700">Tsetup</text>
    <text x="166" y="156" fill="#d97706" font-size="11.5" text-anchor="middle" font-weight="700">Thold</text>
    <text x="148" y="180" fill="currentColor" font-size="11.5" text-anchor="middle" opacity="0.8">資料在禁區內變化將引發亞穩態</text>
  </g>
  <g transform="translate(330,12)">
    <text x="10" y="18" fill="currentColor" font-size="13" font-weight="700">2. 單 Bit 2-FF CDC 同步器</text>
    <rect x="65" y="52" width="66" height="68" rx="6" fill="none" stroke="#2c9ba3" stroke-width="2.2"/>
    <rect x="180" y="52" width="66" height="68" rx="6" fill="none" stroke="#2c9ba3" stroke-width="2.2"/>
    <path d="M12 72H65M131 72H180M246 72H292" stroke="currentColor" stroke-width="2.2" fill="none"/>
    <path d="M40 148H205M98 148V120M213 148V120" stroke="#e07a5f" stroke-width="2" fill="none"/>
    <g fill="currentColor" font-size="12" text-anchor="middle">
      <text x="36" y="64">Async</text>
      <text x="98" y="88" font-weight="700">FF1</text>
      <text x="155" y="64" fill="#e07a5f" font-size="10.5">MTBF</text>
      <text x="213" y="88" font-weight="700">FF2</text>
      <text x="272" y="64">Sync</text>
      <text x="145" y="168" fill="#e07a5f">Destination CLK_B（FF1→FF2 盡量擺近）</text>
    </g>
  </g>
</svg>`,

  L12: `<h3>推導：電感伏秒平衡與 Hot Loop 關鍵路徑</h3>
<p>理想 CCM 下，上管導通期間 <code>vL = Vin − Vo</code>，下管導通期間 <code>vL = −Vo</code>。穩態一週期平均電感電壓為 0：<code>(Vin−Vo)D − Vo(1−D) = 0 ⇒ Vo = D·Vin</code>。由 <code>v = L·di/dt</code> 得 <code>ΔIL = (Vin−Vo)D / (L·fs)</code>。</p>
<svg class="diagram" viewBox="0 0 640 215" role="img" aria-label="同步 Buck 轉換器與 Hot Loop">
  <rect x="42" y="34" width="210" height="145" rx="10" fill="#e07a5f" opacity="0.12" stroke="#e07a5f" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="148" y="24" fill="#e07a5f" font-size="12.5" font-weight="700" text-anchor="middle">HIGH di/dt HOT LOOP（務必最小化！）</text>
  <g stroke="currentColor" stroke-width="2.2" fill="none">
    <path d="M62 56H220V82M220 120V162H62V120M62 96V56"/>
    <path d="M50 96H74M50 108H74M62 108V120"/>
    <rect x="200" y="82" width="40" height="32" rx="4" stroke="#2c9ba3"/>
    <rect x="200" y="128" width="40" height="30" rx="4" stroke="#2c9ba3"/>
    <path d="M220 114V128M220 121H315q12-26 24 0q12-26 24 0q12-26 24 0H540"/>
    <path d="M475 121V138M463 138H487M463 148H487M475 148V162H220"/>
    <rect x="520" y="121" width="38" height="41" rx="4"/>
  </g>
  <g fill="currentColor" font-size="12" text-anchor="middle">
    <text x="86" y="106" text-anchor="start" font-weight="600">Cin</text>
    <text x="220" y="102" font-size="11">HS FET</text>
    <text x="220" y="147" font-size="11">LS FET</text>
    <text x="276" y="110" fill="#e07a5f" font-weight="700">SW Node</text>
    <text x="351" y="142" font-weight="600">L (ΔIL)</text>
    <text x="475" y="112" font-weight="600">Cout</text>
    <text x="539" y="146">Load</text>
    <text x="410" y="192" opacity="0.8">SW Node 銅皮短小精悍降低 dv/dt EMI；FB 回饋線遠離 SW 與電感</text>
  </g>
</svg>`,

  L15: `<h3>電源迴路波特圖（Bode Plot）與負載暫態拆解</h3>
<svg class="diagram" viewBox="0 0 640 205" role="img" aria-label="Bode plot 相位裕度與負載暫態壓降">
  <g transform="translate(16,12)">
    <text x="10" y="16" fill="currentColor" font-size="13" font-weight="700">Bode Plot：Phase Margin (PM)</text>
    <path d="M36 90H295M36 165V28" stroke="currentColor" stroke-width="1.5" opacity="0.5"/>
    <line x1="36" y1="154" x2="295" y2="154" stroke="#e07a5f" stroke-width="1.2" stroke-dasharray="4 3"/>
    <path d="M44 38L165 90L280 142" stroke="#2c9ba3" stroke-width="2.8" fill="none"/>
    <path d="M44 102Q155 110 210 146T285 156" stroke="#d97706" stroke-width="2.4" fill="none"/>
    <line x1="165" y1="90" x2="165" y2="154" stroke="#e07a5f" stroke-width="1.6" stroke-dasharray="4 3"/>
    <circle cx="165" cy="90" r="4" fill="#2c9ba3"/>
    <circle cx="165" cy="122" r="4" fill="#d97706"/>
    <g fill="currentColor" font-size="11">
      <text x="30" y="94" text-anchor="end">0dB</text>
      <text x="30" y="157" text-anchor="end">−180°</text>
      <text x="165" y="80" text-anchor="middle" fill="#2c9ba3" font-weight="700">fc</text>
      <text x="192" y="140" fill="#e07a5f" font-weight="700">PM ≥ 45°–60°</text>
    </g>
  </g>
  <g transform="translate(335,12)">
    <text x="10" y="16" fill="currentColor" font-size="13" font-weight="700">Load Step 輸出壓降拆解</text>
    <path d="M25 60H85V78Q115 128 155 128Q195 128 228 60H290" stroke="#2c9ba3" stroke-width="2.8" fill="none"/>
    <line x1="25" y1="60" x2="290" y2="60" stroke="currentColor" stroke-dasharray="4 3" opacity="0.4"/>
    <line x1="85" y1="60" x2="85" y2="128" stroke="#e07a5f" stroke-width="1.6"/>
    <g fill="currentColor" font-size="11.5">
      <text x="92" y="75" fill="#e07a5f">ΔV_ESR = ΔI·ESR</text>
      <text x="92" y="110" fill="#2c9ba3">ΔV_C ≈ ΔI·Δt / C_eff</text>
      <text x="155" y="160" text-anchor="middle" opacity="0.8">頻寬 fc 越高，迴路反應時間 Δt 越短</text>
    </g>
  </g>
</svg>`,

  L16: `<h3>分布式模型與電報員方程推導</h3>
<p>長度 <code>dx</code> 微小線段具串聯 <code>R′dx, L′dx</code> 與並聯 <code>G′dx, C′dx</code>。由 KVL/KCL 轉頻域得傳播常數 <code>γ = √((R′+jωL′)(G′+jωC′))</code>、行波比 <code>Z0 = √((R′+jωL′)/(G′+jωC′))</code>。低損耗下簡化為 <code>Z0 ≈ √(L′/C′)</code> 與 <code>vp ≈ 1/√(L′C′)</code>。</p>
<svg class="diagram" viewBox="0 0 640 205" role="img" aria-label="傳輸線訊號及參考平面回流">
  <rect x="28" y="136" width="584" height="18" rx="3" fill="#64748b"/>
  <rect x="56" y="62" width="528" height="12" rx="3" fill="#d97706"/>
  <g stroke="#2c9ba3" stroke-width="2" fill="none">
    <path d="M148 79Q115 106 148 132M224 79Q191 106 224 132M300 79Q267 106 300 132M376 79Q343 106 376 132M452 79Q419 106 452 132"/>
  </g>
  <path d="M98 44H522l-13-7m13 7l-13 7" fill="none" stroke="#d97706" stroke-width="3"/>
  <path d="M522 170H98l13-7m-13 7l13 7" fill="none" stroke="#2c9ba3" stroke-width="3"/>
  <g fill="currentColor" font-size="13.5" text-anchor="middle">
    <text x="320" y="28" font-weight="700">Signal Current →（高頻走表面集膚層）</text>
    <text x="320" y="114">電磁場集中於訊號與鄰近參考平面之間</text>
    <text x="320" y="195" font-weight="700">← Return Current（緊貼訊號正下方最小電感路徑）</text>
  </g>
</svg>
<h3>反射設計案例與 LTspice 實驗</h3>
<p>理想 1 V step、源阻 10 Ω、50 Ω trace、開路負載：入射波 = <code>1 × 50/60 = 0.833 V</code>，初次到達負載因 <code>ΓL = +1</code> 變為 <code>1.667 V</code>；若源端串聯 <code>40 Ω</code> 使 <code>Rs + Rdrv = 50 Ω</code>，入射 0.5 V、開路負載一次到位 1 V，返回波被源端完全吸收。</p>`,

  L17: `<h3>Microstrip（微帶線）vs Stripline（帶狀線）結構對照</h3>
<svg class="diagram" viewBox="0 0 640 195" role="img" aria-label="Microstrip 與 Stripline 截面比較">
  <g transform="translate(20,16)">
    <text x="140" y="18" fill="currentColor" font-size="14" font-weight="700" text-anchor="middle">Microstrip（外層微帶線）</text>
    <rect x="20" y="64" width="240" height="58" fill="#2c9ba3" opacity="0.16" stroke="#2c9ba3"/>
    <rect x="108" y="48" width="64" height="16" fill="#d97706"/>
    <rect x="20" y="122" width="240" height="14" fill="#64748b"/>
    <g fill="currentColor" font-size="12" text-anchor="middle">
      <text x="140" y="40">W（線寬） / 空氣 εr=1</text>
      <text x="220" y="96">H（介質 εr）</text>
      <text x="140" y="156">參考平面（僅單側，速度較快、EMI 較高）</text>
    </g>
  </g>
  <g transform="translate(340,16)">
    <text x="140" y="18" fill="currentColor" font-size="14" font-weight="700" text-anchor="middle">Stripline（內層帶狀線）</text>
    <rect x="20" y="40" width="240" height="14" fill="#64748b"/>
    <rect x="20" y="54" width="240" height="68" fill="#2c9ba3" opacity="0.18" stroke="#2c9ba3"/>
    <rect x="112" y="80" width="56" height="16" fill="#d97706"/>
    <rect x="20" y="122" width="240" height="14" fill="#64748b"/>
    <g fill="currentColor" font-size="12" text-anchor="middle">
      <text x="218" y="72">H1</text>
      <text x="218" y="112">H2</text>
      <text x="140" y="156">上下雙平面屏蔽（FEXT 低、速度較慢）</text>
    </g>
  </g>
</svg>`,

  L18: `<h3>反射係數推導與反彈圖（Bounce Diagram）</h3>
<p>負載端滿足邊界條件 <code>V = Vi + Vr</code>、<code>I = (Vi − Vr)/Z0</code> 與 <code>V = ZL·I</code>，聯立整理即得 <code>ΓL = Vr/Vi = (ZL − Z0)/(ZL + Z0)</code>。</p>
<svg class="diagram" viewBox="0 0 640 190" role="img" aria-label="傳輸線源端串聯終端反彈圖">
  <line x1="150" y1="32" x2="150" y2="174" stroke="currentColor" stroke-width="2.5"/>
  <line x1="490" y1="32" x2="490" y2="174" stroke="currentColor" stroke-width="2.5"/>
  <path d="M150 48L490 92" stroke="#2c9ba3" stroke-width="2.8" fill="none"/>
  <path d="M490 92L150 136" stroke="#e07a5f" stroke-width="2.8" fill="none"/>
  <g fill="currentColor" font-size="12.5">
    <text x="150" y="22" text-anchor="middle" font-weight="700">Source (Rs+Rdrv = Z0, ΓS = 0)</text>
    <text x="490" y="22" text-anchor="middle" font-weight="700">Load (Open, ΓL = +1)</text>
    <text x="320" y="64" text-anchor="middle" fill="#2c9ba3" font-weight="700">t = 0 → td：入射波 +0.5 V</text>
    <text x="320" y="128" text-anchor="middle" fill="#e07a5f" font-weight="700">t = td → 2td：反射波 +0.5 V（源端完全吸收！）</text>
    <text x="502" y="96" font-weight="700">V_load = 1.0 V</text>
    <text x="138" y="140" text-anchor="end" font-weight="700">V_src = 1.0 V</text>
  </g>
</svg>`,

  L20: `<h3>眼圖結構與關鍵指標（Eye Diagram Anatomy）</h3>
<svg class="diagram" viewBox="0 0 640 205" role="img" aria-label="高速串列訊號眼圖結構">
  <g stroke="#2c9ba3" stroke-width="2.4" fill="none" opacity="0.85">
    <path d="M55 46H145Q205 46 235 102Q265 158 325 158H435Q495 158 525 102Q555 46 595 46"/>
    <path d="M55 158H145Q205 158 235 102Q265 46 325 46H435Q495 46 525 102Q555 158 595 158"/>
    <path d="M55 46H595M55 158H595" opacity="0.45"/>
  </g>
  <polygon points="315,102 355,74 405,74 445,102 405,130 355,130" fill="#e07a5f" opacity="0.22" stroke="#e07a5f" stroke-width="2"/>
  <line x1="380" y1="48" x2="380" y2="156" stroke="#d97706" stroke-width="2" stroke-dasharray="4 3"/>
  <line x1="250" y1="102" x2="510" y2="102" stroke="#2c9ba3" stroke-width="1.6" stroke-dasharray="4 3"/>
  <g fill="currentColor" font-size="12" text-anchor="middle">
    <text x="380" y="106" fill="#e07a5f" font-weight="700">Eye Mask</text>
    <text x="380" y="34" fill="#d97706" font-weight="700">Eye Height（雜訊/損耗裕度）</text>
    <text x="380" y="182" fill="#2c9ba3" font-weight="700">← Eye Width（1 UI − Total Jitter）→</text>
    <text x="235" y="182" fill="#e07a5f">Jitter</text>
  </g>
</svg>`,

  L21: `<h3>寬頻 PDN 阻抗曲線與反共振峰（Z vs Frequency）</h3>
<svg class="diagram" viewBox="0 0 640 210" role="img" aria-label="PDN 全頻段阻抗與 Target Impedance">
  <path d="M56 172H605M56 172V22" stroke="currentColor" stroke-width="1.6" opacity="0.5"/>
  <line x1="56" y1="78" x2="600" y2="78" stroke="#e07a5f" stroke-width="2" stroke-dasharray="6 4"/>
  <path d="M62 155Q115 150 155 104Q180 78 210 120Q250 135 295 88Q320 50 350 105Q395 128 455 96Q510 72 585 40" stroke="#2c9ba3" stroke-width="3" fill="none"/>
  <circle cx="322" cy="64" r="5" fill="#e07a5f"/>
  <g fill="currentColor" font-size="11.5">
    <text x="64" y="70" fill="#e07a5f" font-weight="700">Z_target = ΔVallow / ΔIstep</text>
    <text x="332" y="54" fill="#e07a5f" font-weight="700">反共振峰（超標風險！）</text>
    <text x="95" y="192" text-anchor="middle">VRM (&lt;100kHz)</text>
    <text x="215" y="192" text-anchor="middle">Bulk Cap</text>
    <text x="355" y="192" text-anchor="middle">MLCC (1–50MHz)</text>
    <text x="515" y="192" text-anchor="middle">Plane / Pkg / Die</text>
  </g>
</svg>`,

  L27: `<h3>高速訊號換層與 GND Stitching Via 回流路徑</h3>
<svg class="diagram" viewBox="0 0 640 200" role="img" aria-label="訊號換層與 Stitching Via 回流示意">
  <rect x="40" y="54" width="560" height="12" fill="#64748b"/>
  <rect x="40" y="130" width="560" height="12" fill="#64748b"/>
  <path d="M55 34H285V162H585" stroke="#d97706" stroke-width="4" fill="none"/>
  <path d="M330 54V142" stroke="#2c9ba3" stroke-width="6" fill="none"/>
  <path d="M565 150H330V60H75" stroke="#2c9ba3" stroke-width="2.2" stroke-dasharray="5 3" fill="none"/>
  <g fill="currentColor" font-size="12">
    <text x="46" y="49">L2 GND Plane</text>
    <text x="46" y="124">L3 GND Plane</text>
    <text x="175" y="25" fill="#d97706" font-weight="700">Top 高速訊號</text>
    <text x="460" y="182" fill="#d97706" font-weight="700">Bottom 高速訊號</text>
    <text x="346" y="102" fill="#2c9ba3" font-weight="700">← GND Stitching Via（緊貼訊號 Via）</text>
  </g>
</svg>`,

  L32: `<h3>PCIe LTSSM 鏈路訓練狀態流程</h3>
<svg class="diagram" viewBox="0 0 640 165" role="img" aria-label="PCIe LTSSM 狀態流程">
  <g fill="none" stroke="#2c9ba3" stroke-width="2.2">
    <rect x="18" y="42" width="96" height="44" rx="8"/>
    <rect x="142" y="42" width="96" height="44" rx="8"/>
    <rect x="266" y="42" width="114" height="44" rx="8"/>
    <rect x="410" y="42" width="84" height="44" rx="8" stroke="#e07a5f" stroke-width="2.8"/>
    <rect x="524" y="42" width="98" height="44" rx="8" stroke="#d97706"/>
    <path d="M114 64H142M238 64H266M380 64H410M494 56H524M524 74H494" stroke="currentColor" stroke-width="2"/>
  </g>
  <g fill="currentColor" font-size="12.5" text-anchor="middle" font-weight="600">
    <text x="66" y="69">Detect</text>
    <text x="190" y="69">Polling</text>
    <text x="323" y="69">Configuration</text>
    <text x="452" y="69" fill="#e07a5f">L0 (正常)</text>
    <text x="573" y="69" fill="#d97706">Recovery</text>
    <text x="320" y="128" font-weight="400" font-size="12" opacity="0.85">卡在 Detect 查電氣/AC電容 → Polling 查時鐘/極性 → Recovery 查 Gen3/4 等化與通道損耗</text>
  </g>
</svg>`,

  L37: `<h3>差模電流（DM）vs 共模電流（CM）輻射機制</h3>
<svg class="diagram" viewBox="0 0 640 185" role="img" aria-label="差模與共模電流路徑比較">
  <g transform="translate(18,14)">
    <text x="135" y="18" fill="currentColor" font-size="13.5" font-weight="700" text-anchor="middle">Differential Mode（場互相抵消）</text>
    <rect x="18" y="44" width="60" height="86" rx="6" fill="none" stroke="currentColor" stroke-width="2"/>
    <rect x="218" y="44" width="60" height="86" rx="6" fill="none" stroke="currentColor" stroke-width="2"/>
    <path d="M78 68H218" stroke="#2c9ba3" stroke-width="3"/>
    <path d="M218 106H78" stroke="#2c9ba3" stroke-width="3"/>
    <text x="148" y="60" fill="#2c9ba3" font-size="12" text-anchor="middle" font-weight="700">I_DM →</text>
    <text x="148" y="124" fill="#2c9ba3" font-size="12" text-anchor="middle" font-weight="700">← I_DM</text>
    <text x="148" y="156" fill="currentColor" font-size="11.5" text-anchor="middle" opacity="0.8">緊鄰對偶走線 → 迴路面積極小</text>
  </g>
  <g transform="translate(335,14)">
    <text x="145" y="18" fill="#e07a5f" font-size="13.5" font-weight="700" text-anchor="middle">Common Mode（線纜變身天線！）</text>
    <rect x="18" y="44" width="60" height="72" rx="6" fill="none" stroke="currentColor" stroke-width="2"/>
    <rect x="218" y="44" width="60" height="72" rx="6" fill="none" stroke="currentColor" stroke-width="2"/>
    <path d="M78 66H218M78 96H218" stroke="#e07a5f" stroke-width="3"/>
    <path d="M248 116Q248 152 148 152Q48 152 48 116" stroke="#e07a5f" stroke-width="2" stroke-dasharray="5 4" fill="none"/>
    <text x="148" y="58" fill="#e07a5f" font-size="12" text-anchor="middle" font-weight="700">I_CM →（兩線同向）</text>
    <text x="148" y="146" fill="#e07a5f" font-size="11.5" text-anchor="middle">← 經大地/機殼寄生電容大迴路返回</text>
  </g>
</svg>`,

  L41: `<h3>示波器探棒：長地線夾 vs 短地彈簧（Ground Spring）</h3>
<svg class="diagram" viewBox="0 0 640 175" role="img" aria-label="示波器探棒長地線與短地彈簧差異">
  <g transform="translate(20,12)">
    <rect x="10" y="10" width="280" height="145" rx="10" fill="#e07a5f" opacity="0.08" stroke="#e07a5f"/>
    <text x="150" y="34" fill="#e07a5f" font-size="13" font-weight="700" text-anchor="middle">✗ 長鱷魚夾地線（大迴路 L ≈ 150 nH）</text>
    <path d="M40 102L95 102L108 62L120 132L132 76L144 118L156 90L170 108L260 102" stroke="#e07a5f" stroke-width="2.4" fill="none"/>
    <text x="150" y="142" fill="currentColor" font-size="11.5" text-anchor="middle">產生 50–100 MHz 假振鈴 + 耦合開關磁場雜訊</text>
  </g>
  <g transform="translate(330,12)">
    <rect x="10" y="10" width="280" height="145" rx="10" fill="#2c9ba3" opacity="0.08" stroke="#2c9ba3"/>
    <text x="150" y="34" fill="#2c9ba3" font-size="13" font-weight="700" text-anchor="middle">✓ 短地彈簧 / 同軸探測（極小迴路）</text>
    <path d="M40 108H105L118 76H260" stroke="#2c9ba3" stroke-width="2.8" fill="none"/>
    <text x="150" y="142" fill="currentColor" font-size="11.5" text-anchor="middle">還原真實上升緣與輸出紋波，消除地線電感假象</text>
  </g>
</svg>`,

  L43: `<h3>新板首次上電 Bring-up 標準作業流程（SOP）</h3>
<svg class="diagram" viewBox="0 0 640 155" role="img" aria-label="Board Bring-up SOP 流程圖">
  <g fill="none" stroke="#2c9ba3" stroke-width="2">
    <rect x="12" y="38" width="108" height="54" rx="8"/>
    <rect x="138" y="38" width="110" height="54" rx="8"/>
    <rect x="266" y="38" width="110" height="54" rx="8"/>
    <rect x="394" y="38" width="110" height="54" rx="8"/>
    <rect x="522" y="38" width="106" height="54" rx="8"/>
    <path d="M120 65H138M248 65H266M376 65H394M504 65H522" stroke="currentColor"/>
  </g>
  <g fill="currentColor" font-size="11.5" text-anchor="middle" font-weight="600">
    <text x="66" y="61">1. 無電檢查</text><text x="66" y="79" font-weight="400">目視/極性/短路</text>
    <text x="193" y="61">2. 限流上電</text><text x="193" y="79" font-weight="400">靜態電流/熱像</text>
    <text x="321" y="61">3. Power Rail</text><text x="321" y="79" font-weight="400">電壓/時序/PGOOD</text>
    <text x="449" y="61">4. 時鐘復位</text><text x="449" y="79" font-weight="400">Clock/Reset/Strap</text>
    <text x="575" y="61">5. 韌體介面</text><text x="575" y="79" font-weight="400">JTAG/UART/週邊</text>
    <text x="320" y="130" font-weight="400" opacity="0.82">每片板皆須填寫 Bring-up Log（板號、阻值、電流、實測電壓、飛線改料清單）</text>
  </g>
</svg>`,

  L44: `<h3>實戰 RCA 系統化拆解範例</h3>
<p>情境：100 塊板有 3 塊在高負載隨機 Reboot。</p>
<ol>
  <li><b>鎖定重現</b>：固定 FW、環境溫度與負載樣型，記錄重現率、板號與原始 UART/Kernel Log。</li>
  <li><b>列出互斥假設</b>：A. 核心電源瞬降觸發 UVLO；B. 系統時鐘掉鎖；C. 元件過溫觸發 OTP；D. 軟體 Watchdog/DDR 錯誤。</li>
  <li><b>設計反證實驗</b>：用 Reset# 觸發多通道示波器抓電源與時鐘；執行 A-B-A 換電源/換溫箱單變因測試。</li>
  <li><b>確認根因與回歸</b>：修正後於高低溫角落連續燒機驗證裕度，不把未證實的相關性當作根因。</li>
</ol>`,

  L48: `<h3>STA Launch / Capture 時序路徑與 Slack 公式</h3>
<svg class="diagram" viewBox="0 0 640 190" role="img" aria-label="STA Launch Capture 路徑示意">
  <rect x="44" y="42" width="64" height="58" rx="6" fill="none" stroke="#2c9ba3" stroke-width="2.2"/>
  <rect x="180" y="46" width="160" height="50" rx="18" fill="#2c9ba3" opacity="0.14" stroke="#2c9ba3" stroke-width="2"/>
  <rect x="412" y="42" width="64" height="58" rx="6" fill="none" stroke="#2c9ba3" stroke-width="2.2"/>
  <path d="M108 66H180M340 66H412" stroke="currentColor" stroke-width="2.4" fill="none"/>
  <path d="M22 146H444M76 146V100M444 146V100" stroke="#e07a5f" stroke-width="2" fill="none"/>
  <g fill="currentColor" font-size="12" text-anchor="middle">
    <text x="76" y="75" font-weight="700">FF1</text>
    <text x="260" y="75" font-weight="600">T_comb（組合邏輯）</text>
    <text x="444" y="75" font-weight="700">FF2</text>
    <text x="142" y="56" font-size="11">T_cq</text>
    <text x="260" y="138" fill="#e07a5f" font-weight="700">CLK (T_clk + Skew − Uncertainty)</text>
    <text x="556" y="64" text-anchor="middle" font-weight="700" fill="#2c9ba3">Setup: 跨 1 週期</text>
    <text x="556" y="86" text-anchor="middle" font-weight="700" fill="#e07a5f">Hold: 同 1 邊緣</text>
    <text x="320" y="176" opacity="0.85">Setup Slack = (Tclk + Tskew − Tsetup − Uncert) − (Tcq,max + Tcomb,max) ≥ 0</text>
  </g>
</svg>`,

  F03: `<h3>可合成參數化 Counter（含 Clock Enable）</h3>
<pre class="code">module counter #(
  parameter int N = 8
)(
  input  logic         clk,
  input  logic         rst,
  input  logic         en,
  output logic [N-1:0] count
);
  always_ff @(posedge clk) begin
    if (rst)      count &lt;= '0;
    else if (en)  count &lt;= count + 1'b1;
  end
endmodule</pre>
<p>同步 Reset 範例；Testbench 必測：Reset 優先權、Enable=0 保持、最大值 Rollover，以及仿真時縮小參數驗證 off-by-one。</p>`,

  F06: `<h3>UART 8N1 訊框時序與中心取樣</h3>
<svg class="diagram" viewBox="0 0 640 165" role="img" aria-label="UART 8N1 時序圖">
  <path d="M24 46H76V106H126V46H176V106H276V46H376V106H476V46H596" stroke="#2c9ba3" stroke-width="2.8" fill="none"/>
  <g stroke="#e07a5f" stroke-width="1.6" stroke-dasharray="3 3">
    <line x1="101" y1="36" x2="101" y2="122"/>
    <line x1="151" y1="36" x2="151" y2="122"/>
    <line x1="201" y1="36" x2="201" y2="122"/>
    <line x1="251" y1="36" x2="251" y2="122"/>
    <line x1="501" y1="36" x2="501" y2="122"/>
  </g>
  <g fill="currentColor" font-size="11.5" text-anchor="middle">
    <text x="50" y="38">Idle(1)</text>
    <text x="101" y="138" fill="#e07a5f" font-weight="700">Start(0)</text>
    <text x="151" y="138">D0(LSB)</text>
    <text x="201" y="138">D1</text>
    <text x="251" y="138">D2</text>
    <text x="375" y="138">D3 … D7(MSB)</text>
    <text x="501" y="138" fill="#2c9ba3" font-weight="700">Stop(1)</text>
    <text x="320" y="158" opacity="0.8">RX 偵測下降緣後等 0.5 bit 到正中央取樣，之後每 1.0 bit 取樣一次</text>
  </g>
</svg>`,

  F12: `<h3>Async FIFO 雙時鐘域與 Gray Code 指標架構</h3>
<svg class="diagram" viewBox="0 0 640 185" role="img" aria-label="非同步 FIFO 架構圖">
  <rect x="20" y="26" width="165" height="135" rx="10" fill="#2c9ba3" opacity="0.09" stroke="#2c9ba3"/>
  <rect x="242" y="42" width="156" height="96" rx="10" fill="none" stroke="currentColor" stroke-width="2.4"/>
  <rect x="455" y="26" width="165" height="135" rx="10" fill="#d97706" opacity="0.09" stroke="#d97706"/>
  <path d="M185 78H242M398 78H455" stroke="currentColor" stroke-width="2.4"/>
  <path d="M185 128H455" stroke="#e07a5f" stroke-width="2" stroke-dasharray="5 3"/>
  <g fill="currentColor" font-size="12" text-anchor="middle">
    <text x="102" y="50" fill="#2c9ba3" font-weight="700">Write Domain (wclk)</text>
    <text x="102" y="84">wptr → Gray Code</text>
    <text x="102" y="108">比較得 Full Flag</text>
    <text x="320" y="84" font-weight="700">Dual-Port BRAM</text>
    <text x="320" y="106" font-size="11">深度 2^N</text>
    <text x="538" y="50" fill="#d97706" font-weight="700">Read Domain (rclk)</text>
    <text x="538" y="84">rptr → Gray Code</text>
    <text x="538" y="108">比較得 Empty Flag</text>
    <text x="320" y="152" fill="#e07a5f" font-weight="700">Gray Pointer 經 2-FF 同步跨時鐘域（每次只變 1 bit）</text>
  </g>
</svg>`,

  F13: `<h3>Python 電源 Rail CSV 自動化分析範例</h3>
<pre class="code">import csv
from pathlib import Path
from statistics import mean, stdev

def analyze_rail(csv_path: str, lo: float, hi: float):
    rows = list(csv.DictReader(Path(csv_path).open(newline="")))
    vals = [float(r["voltage_v"]) for r in rows if r.get("voltage_v")]
    assert vals, "No valid samples found"
    fails = [v for v in vals if not (lo &lt;= v &lt;= hi)]
    return {
        "n": len(vals), "min": min(vals), "max": max(vals),
        "mean": mean(vals), "std": stdev(vals) if len(vals) > 1 else 0.0,
        "fail_count": len(fails), "pass": len(fails) == 0,
    }</pre>
<p>實務務必將規格上下限、待測板號與腳本版本一併輸出至結果報表，且絕不覆蓋原始量測 CSV。</p>`
};
