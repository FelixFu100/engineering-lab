// Engineering Lab v2.0 — Curriculum Plan, Technical English, Projects, Resources & 12 Calculators

window.EL_WEEKS = [
  ['SI 傳輸線與反射', 'L16 L17 L18 L19 L20', 'F01 F02'],
  ['Power 與轉換器', 'L11 L12 L13 L14 L15', 'F03 F04'],
  ['PI 與電源時序', 'L21 L22 L23 L24 L25', 'F05'],
  ['EMI/EMC 與回流', 'L36 L37 L38 L39 L40', 'F06'],
  ['USB/PCIe/Ethernet', 'L31 L32 L34', 'F07 F08'],
  ['DDR/NAND 與 Layout', 'L33 L35 L26 L27 L28', 'F09 F10'],
  ['Bring-up / Debug / 量測', 'L41 L42 L43 L44 L45', 'F11 F12'],
  ['電路、類比與選型補強', 'L01 L02 L03 L04 L05 L29 L30', 'F13 F14'],
  ['數位、介面與 CMOS', 'L06 L07 L08 L09 L10 L46', 'F15'],
  ['RTL / STA / CDC', 'L47 L48', 'F16 F17'],
  ['Verification / APR', 'L49 L50', 'F18 F19'],
  ['作品集與模擬面試', 'L44 L45 L50', 'F20']
];

window.EL_ENGLISH = [
  ['Electronic Components', 'component selection, parasitic inductance, derating, DC bias'],
  ['Circuit Analysis', 'node voltage, transient response, worst-case tolerance'],
  ['Power Supply Design', 'load transient, switching loss, phase margin, thermal budget'],
  ['Signal Integrity', 'reflection coefficient, impedance discontinuity, return path'],
  ['Power Integrity', 'target impedance, anti-resonance peak, rail margining'],
  ['PCB Layout', 'stackup, reference plane, stitching via, design rules'],
  ['Oscilloscope & Measurement', 'probe loading, ground spring, bandwidth, calibration'],
  ['Hardware Debugging', 'reproduce, isolate, hypothesis, A-B-A swap'],
  ['EMI/EMC', 'common-mode current, coupling path, pre-compliance margin'],
  ['Root Cause Analysis', 'evidence, corrective action, regression, containment'],
  ['Design Review', 'trade-off, design constraint, second-source qualification'],
  ['Technical Interview', 'technical ownership, measurable impact, lessons learned']
];

window.EL_CHECKLIST_ITEMS = [
  '能不看教材用自己的話解釋物理/電路機制',
  '能獨立完成核心公式推導與案例數值計算',
  '能說出實務設計取捨（Trade-off）與常見踩坑',
  '能設計量測驗證方法與可反證的 Debug 實驗',
  '能用英文 60–90 秒講出 Concept → Evidence → Result'
];

window.EL_NOTE_TEMPLATES = {
  derivation: '【公式推導與假設】\n- 假設條件：\n- 關鍵推導：\n- 數值檢核：\n',
  measurement: '【實板量測 / 波形紀錄】\n- 測試條件（Vin / Load / Temp）：\n- 探測方式與頻寬：\n- 實測結果 vs 規格：\n',
  rca: '【RCA 除錯紀錄】\n- Symptom / 重現率：\n- Hypothesis & 實驗：\n- Root Cause & 改善回歸：\n',
  english: '【英文 90s 口述稿】\nThe issue was reproducible under ... . We isolated the root cause by ... . The measurement showed ... . Based on the evidence, we implemented ... and verified ... .\n'
};

window.EL_PROJECTS = [
  ['P01 · 四層板設計', 'Schematic → placement → stackup → routing → DRC/DFM → Gerber → bring-up。交付：原理圖、PCB、review checklist、實測驗證報告。'],
  ['P02 · SI / PI 模擬', '用 LTspice 模擬 50 Ω 傳輸線、源端終端與 PDN 並聯反共振阻抗曲線。交付：假設、元件參數、波形曲線、分析與限制。'],
  ['P03 · FPGA 介面系統', 'Basys 3 / Artix-7：Counter、PWM、UART、SPI/I²C，整合 FIFO 與 ILA 除錯。交付：RTL、Self-checking Testbench、XDC、Timing Report。'],
  ['P04 · 自動化測試治具', 'Python pyserial / CSV 分析工具，自動掃描並統計電源 rail 或通訊介面裕度。交付：原始數據、可重現腳本、單元測試與 Error Log。'],
  ['P05 · Debug 案例作品集', '挑選可公開且不涉機密的工程問題，以 Symptom → Hypothesis → Evidence → Root Cause → Regression 完整呈現。'],
  ['P06 · NAND/Flash 驗證矩陣', '以讀 ID、時序模式、ECC status、pattern test、頻率/溫度角落建立完整驗證計畫與量測矩陣。']
];

window.EL_RESOURCES = [
  ['電路與電源', 'Analog Devices', 'https://www.analog.com/', 'LTspice、應用筆記、電源與類比設計指南'],
  ['電源 / SI / 介面', 'Texas Instruments', 'https://www.ti.com/', 'Datasheet、Reference Design、Webench 與 App Reports'],
  ['PCB 設計', 'Altium Education', 'https://education.altium.com/', 'PCB Stackup、高速 Layout 與設計流程教學'],
  ['PCB 實作', 'KiCad', 'https://www.kicad.org/', '開源原理圖、多層 PCB、DRC 與製造輸出'],
  ['FPGA', 'AMD Adaptive Computing', 'https://www.amd.com/', 'Vivado、Artix-7 文件、Timing Closure 與 XADC'],
  ['FPGA 開發板', 'Digilent', 'https://digilent.com/', 'Basys 3 官方手冊、Master XDC 與板卡原理圖'],
  ['高速介面', 'USB-IF', 'https://www.usb.org/', 'USB 2.0/3.2/Type-C/PD 官方規範'],
  ['高速介面', 'PCI-SIG', 'https://pcisig.com/', 'PCIe 規範與合規資訊'],
  ['記憶體', 'JEDEC', 'https://www.jedec.org/', 'DDR4/DDR5/LPDDR 記憶體標準'],
  ['儲存介面', 'ONFI', 'https://onfi.org/', 'NAND Flash ONFI 時序與介面規格'],
  ['網路 / EMC', 'IEEE', 'https://www.ieee.org/', 'Ethernet 與高速通訊標準入口'],
  ['EMC 法規', 'IEC', 'https://www.iec.ch/', 'IEC 61000 / CISPR 標準入口']
];

window.EL_CALCS = [
  {
    id: 'rc', name: 'RC 時間常數與截止頻率', tag: '類比',
    inputs: [['R (Ω)', 10000], ['C (nF)', 100]],
    fn: ([r, c]) => {
      const tauMs = r * c / 1e6;
      const fc = 1 / (2 * Math.PI * r * c * 1e-9);
      const trMs = 2.2 * tauMs;
      return `${fmt(tauMs)} ms 時間常數 (τ) · ${fmt(fc)} Hz 截止頻率 (−3 dB) · 10–90% tr ≈ ${fmt(trMs)} ms`;
    }
  },
  {
    id: 'tline', name: '傳輸線延遲與臨界長度', tag: 'SI',
    inputs: [['線長 (mm)', 100], ['波速 vp (mm/ns)', 150], ['Rise time tr (ns)', 1]],
    fn: ([l, v, t]) => {
      const td = l / v;
      const lcrit = v * t / 6;
      const flag = l >= lcrit ? '⚠ 超過 tr/6，需傳輸線 SI 分析' : '✓ 低於 tr/6 初篩門檻';
      return `單程延遲 td = ${fmt(td)} ns · 臨界長度 (tr/6) = ${fmt(lcrit)} mm\n${flag}`;
    }
  },
  {
    id: 'refl', name: '反射係數與負載初始電壓', tag: 'SI',
    inputs: [['特性阻抗 Z0 (Ω)', 50], ['負載阻抗 ZL (Ω)', 100], ['入射電壓 Vi (V)', 1]],
    fn: ([z, l, v]) => {
      const g = (l - z) / (l + z);
      const vl = v * (1 + g);
      return `ΓL = ${fmt(g)} · 負載初次到達電壓 = ${fmt(vl)} V`;
    }
  },
  {
    id: 'pdn', name: 'PDN 目標阻抗', tag: 'PI',
    inputs: [['允許壓降 ΔV (mV)', 30], ['最大電流步階 ΔI (A)', 2]],
    fn: ([v, i]) => `Z_target = ${fmt(v / i)} mΩ（${fmt(v / i / 1000)} Ω）`
  },
  {
    id: 'buck', name: 'Buck 電感漣波與峰值電流 (CCM)', tag: 'Power',
    inputs: [['Vin (V)', 12], ['Vout (V)', 3.3], ['電感 L (µH)', 4.7], ['切換頻率 fs (kHz)', 500], ['輸出電流 Iout (A)', 2]],
    fn: ([vi, vo, l, f, io]) => {
      if (vi <= vo) return '⚠ Vin 必須大於 Vout';
      const d = vo / vi;
      const dil = (vi - vo) * d / (l * f * 1e-3);
      const ipk = io + dil / 2;
      const ratio = (dil / io) * 100;
      return `Duty = ${fmt(d * 100)}% · ΔIL = ${fmt(dil)} A (${fmt(ratio)}% Iout) · Ipeak = ${fmt(ipk)} A`;
    }
  },
  {
    id: 'i2c', name: 'I²C 上升時間與 Pull-up 上限', tag: '介面',
    inputs: [['上拉電阻 Rp (kΩ)', 3.3], ['總線電容 Cb (pF)', 100], ['VDD (V)', 3.3]],
    fn: ([r, c, v]) => {
      const tr = 0.8473 * r * c;
      const iol = (v - 0.4) / r;
      return `tr (30–70%) ≈ ${fmt(tr)} ns · 低態灌電流 IOL ≈ ${fmt(iol)} mA`;
    }
  },
  {
    id: 'srf', name: '電容自諧振頻率 (SRF) + 阻抗曲線', tag: 'PI',
    inputs: [['有效容量 C (µF)', 10], ['總迴路電感 ESL (nH)', 1], ['ESR (mΩ)', 5]],
    hasPlot: true,
    fn: ([c, l, esr]) => {
      const srfMHz = 1 / (2 * Math.PI * Math.sqrt(c * 1e-6 * l * 1e-9)) / 1e6;
      return `fSRF = ${fmt(srfMHz)} MHz · 谷值阻抗 |Zmin| = ${fmt(esr)} mΩ`;
    }
  },
  {
    id: 'ldo', name: 'LDO 損耗、效率與結溫估算', tag: 'Power',
    inputs: [['Vin (V)', 5], ['Vout (V)', 3.3], ['Iout (A)', 0.5], ['θJA (°C/W)', 60], ['環境 Ta (°C)', 25]],
    fn: ([vi, vo, i, rja, ta]) => {
      if (vi < vo) return '⚠ Vin 必須 ≥ Vout';
      const p = (vi - vo) * i;
      const eff = (vo / vi) * 100;
      const tj = ta + p * rja;
      return `損耗 = ${fmt(p)} W · 理想效率 = ${fmt(eff)}% · 預估結溫 Tj ≈ ${fmt(tj)} °C`;
    }
  },
  {
    id: 'scope', name: '示波器頻寬與實測上升時間', tag: '量測',
    inputs: [['示波器系統頻寬 BW (MHz)', 350], ['訊號真實 tr (ns)', 1]],
    fn: ([bw, trSig]) => {
      const trSys = 350 / bw;
      const trMeas = Math.sqrt(trSig * trSig + trSys * trSys);
      const err = ((trMeas - trSig) / trSig) * 100;
      return `系統 tr ≈ ${fmt(trSys)} ns · 實測 tr ≈ ${fmt(trMeas)} ns（拉寬誤差 +${fmt(err)}%）`;
    }
  },
  {
    id: 'irdrop', name: 'PCB 銅箔走線電阻與 IR Drop', tag: 'PCB',
    inputs: [['走線長 L (mm)', 50], ['線寬 W (mm)', 1], ['銅厚 (oz)', 1], ['直流電流 I (A)', 2]],
    fn: ([l, w, oz, i]) => {
      // 1 oz copper ≈ 35 µm, ρ ≈ 1.72e-8 Ω·m @ 25°C -> sheet R ≈ 0.491 mΩ/sq
      const rMohm = (0.491 / oz) * (l / w);
      const vdropMv = rMohm * i;
      const pMw = (vdropMv * i);
      return `25°C 走線電阻 ≈ ${fmt(rMohm)} mΩ · IR Drop ≈ ${fmt(vdropMv)} mV · 發熱 ≈ ${fmt(pMw)} mW`;
    }
  },
  {
    id: 'db', name: 'dB / S-Parameter 損耗與電壓/功率比', tag: 'SI/RF',
    inputs: [['數值 (dB，如 -3 表示損耗 3 dB)', -3]],
    allowNonPositive: true,
    fn: ([db]) => {
      const vRatio = Math.pow(10, db / 20);
      const pRatio = Math.pow(10, db / 10);
      return `電壓/幅度比 (|S21|) = ${fmt(vRatio)} (${fmt(vRatio * 100)}%) · 功率比 = ${fmt(pRatio)} (${fmt(pRatio * 100)}%)`;
    }
  },
  {
    id: 'thermal', name: '熱設計預算（最大允許功耗）', tag: '熱設計',
    inputs: [['最高允許 Tj,max (°C)', 125], ['環境溫度 Ta (°C)', 55], ['熱阻 θJA (°C/W)', 45]],
    fn: ([tmax, ta, rja]) => {
      if (tmax <= ta) return '⚠ Tj,max 必須大於 Ta';
      const pmax = (tmax - ta) / rja;
      return `允許溫升 ΔT = ${fmt(tmax - ta)} °C · 最大允許功耗 Pmax = ${fmt(pmax)} W`;
    }
  }
];

function fmt(n) {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n) >= 10000 || (Math.abs(n) > 0 && Math.abs(n) < 0.001)) return n.toExponential(3);
  return Number(n.toPrecision(4)).toString();
}
window.EL_FMT = fmt;
