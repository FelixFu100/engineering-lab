// Engineering Lab v2.2 — Company Interview Knowledge Base, Past Questions & Scenario Quiz Bank
// Provides rich instant offline interview prep for major IC Design Houses & Tech Companies,
// AND pairs with live Gemini Google-Search grounding for real-time web research on ANY company/role.

window.EL_INTERVIEW_PRESETS = {
  companies: [
    '聯發科 MediaTek',
    '瑞昱 Realtek',
    '群聯 Phison',
    '聯詠 Novatek',
    '輝達 NVIDIA',
    '高通 Qualcomm',
    '台積電 TSMC',
    '慧榮 Silicon Motion',
    'AMD',
    'Apple',
    'Google',
    '達發 Airoha'
  ],
  roles: [
    'Hardware RD 硬體研發工程師',
    'IC System Validation 矽後驗證工程師',
    'SI / PI 高速訊號工程師',
    'Power 電源研發工程師',
    'AE / FAE 系統應用工程師',
    'Digital IC / RTL 設計工程師',
    'FPGA 設計工程師',
    'EMC / EMI 工程師'
  ]
};

// Company profiles compiled from common public hardware/IC interview patterns
window.EL_COMPANY_PROFILES = [
  {
    match: /聯發科|mediatek|mtk/i,
    canonical: '聯發科 MediaTek',
    style: '極重基礎物理直覺與實戰除錯深度。一面常考基本電子學、Buck/LDO、SI/PI、高速介面或 RTL/STA 筆試白板題；二面與主管面深挖過往專案中「你如何證明根因（RCA）」與跨部門協作（IC/FW/HW）。',
    rounds: ['線上/現場專業筆試或白板推導（45–60m）', '部門技術面談：深挖履歷專案與實測波形證據', '主管/跨團隊面談：系統架構、壓力處理與英文口述'],
    focusGroups: [2, 3, 4, 8, 9],
    priorityLessons: ['L12', 'L15', 'L16', 'L18', 'L21', 'L22', 'L23', 'L33', 'L41', 'L44', 'L47', 'L48'],
    pastQuestions: [
      {
        q: '畫出同步 Buck 電路，推導穩態輸出電壓公式與電感電流漣波 ΔIL，並說明 PCB 上哪個迴路（Hot Loop）最影響 EMI 與 SW 振鈴？',
        domain: 'Power 電源設計', lessonId: 'L12', diff: '高頻必考',
        keyPoints: '伏秒平衡 (Vin−Vo)D = Vo(1−D)；ΔIL = (Vin−Vo)D/(L·fs)；輸入電容 Cin → 上管 → 下管 → GND 為高 di/dt Hot Loop，必須最短最緊密。'
      },
      {
        q: 'SoC 待機或高負載時偶發重開機，你只有示波器與電源供應器，如何系統化定位是 Power Rail 瞬降、Clock 異常還是韌體問題？',
        domain: '量測、驗證與 Debug', lessonId: 'L44', diff: '高頻必考',
        keyPoints: '先設 Reset# 單次觸發同步抓 Core Rail / PGOOD / RefClk 時間先後順序；用外接乾淨電源或調整負載做 A-B-A 單變因反證，不把時間相關誤當因果。'
      },
      {
        q: '為什麼高壓降壓 LDO 在 1 MHz 以上 PSRR 變差？實務上要如何抑制給 RF/PLL 的高頻電源雜訊？',
        domain: 'Power 電源設計', lessonId: 'L11', diff: '中高頻',
        keyPoints: '受限內部誤差放大器迴路頻寬與 pass FET 寄生電容，加上 headroom 不足進入 dropout 區；實務搭配低 ESL 去耦、π型磁珠濾波與乾淨地平面。'
      },
      {
        q: '解釋 DDR 為什麼不能全部走線等長？寫入與讀取時的 DQ/DQS 相位關係與 Training 在做什麼？',
        domain: '高速介面與儲存', lessonId: 'L33', diff: '高頻必考',
        keyPoints: 'CA/CLK 採 Fly-by 拓撲靠 Write Leveling 補償；DQ/DM 相對同 Byte DQS 源同步對齊；開機 Training 掃描 Vref 與延遲窗口最大化眼寬。'
      },
      {
        q: 'Setup Violation 與 Hold Violation 各怎麼修？降頻為什麼不能修 Hold？多 bit 訊號跨時鐘域怎麼處理？',
        domain: '數位電路', lessonId: 'L07', diff: '高頻必考',
        keyPoints: 'Setup 跨 1 週期可降頻/插 Pipeline/縮組合邏輯；Hold 在同一邊緣與週期無關需插 Delay；多 bit CDC 用 Async FIFO（Gray Code）或 Handshake。'
      },
      {
        q: '示波器量到 SW Node 或高速時鐘出現劇烈 Ringing，如何 1 分鐘內證明是電路真實振鈴還是探棒量測假象？',
        domain: '量測、驗證與 Debug', lessonId: 'L41', diff: '高頻必考',
        keyPoints: '不改電路條件，將長鱷魚夾地線換成短地彈簧（Ground Spring）或同軸探測，比較不同頻寬/低電容探棒，看振鈴頻率與幅度是否消失。'
      }
    ]
  },
  {
    match: /瑞昱|realtek/i,
    canonical: '瑞昱 Realtek',
    style: '極注重實務電路功力、高速介面（Ethernet/USB/PCIe/Audio）、EMI/ESD 防護與電子學基礎推導。面試官常拿白紙直接讓你畫電路、算分壓/RC/OpAmp 與分析板級雜訊路徑。',
    rounds: ['基礎電子學與電路手寫筆試（RC/OpAmp/MOSFET/邏輯）', '技術面談：介面電路（Ethernet/USB/PCIe）與 EMI/ESD 除錯案例', '主管面談：實作深度與問題拆解能力'],
    focusGroups: [0, 3, 5, 6, 7],
    priorityLessons: ['L01', 'L03', 'L05', 'L16', 'L18', 'L19', 'L27', 'L31', 'L34', 'L37', 'L39', 'L41'],
    pastQuestions: [
      {
        q: 'Ethernet 1000BASE-T 只能連上 100M 無法跑 1G，請由實體層到暫存器列出你的排查順序，並說明變壓器下方為何嚴禁鋪銅？',
        domain: '高速介面與儲存', lessonId: 'L34', diff: '高頻必考',
        keyPoints: '查 4 對雙絞線導通、PHY Strap 與 Auto-Neg、MDIO 讀 Link Partner、100 Ω 差分 SI 與 Magnetics 極性；變壓器下方禁鋪銅以維持 1.5 kVrms 耐壓隔離與降低初/次級寄生電容耦合。'
      },
      {
        q: '裝了 TVS 二極體為什麼產品打 ESD 接觸放電 ±8kV 還是當機或燒 PHY？PCB Layout 要怎麼改？',
        domain: 'EMI / EMC', lessonId: 'L39', diff: '高頻必考',
        keyPoints: 'TVS 離連接器太遠或接地路徑寄生電感大造成 V = Vclamp + L·di/dt 過高；應緊貼連接器採直通走線（零 Stub）、低容值 TVS、多過孔下地，並避開敏感時鐘/Reset 區。'
      },
      {
        q: '為什麼幾十 µA 的共模電流（Common Mode）就足以讓暗室輻射超標？高速差分對跨地平面裂縫會發生什麼事？',
        domain: 'EMI / EMC', lessonId: 'L37', diff: '高頻必考',
        keyPoints: '共模電流同向流經外接長線纜形成高效天線；差分對跨分割縫會阻斷回流並把差模訊號轉換為共模（Mode Conversion），直接激發槽孔輻射。'
      },
      {
        q: '畫出反相與非反相 Op-Amp 放大器，解釋為何接大電容負載會震盪，以及如何用 Riso 或雙回授補償？',
        domain: '電子學與類比', lessonId: 'L05', diff: '中高頻',
        keyPoints: '輸出內阻 Ro 與負載電容 CL 形成額外極點吃掉 Phase Margin；在輸出串聯隔離電阻 Riso 並依 datasheet 做迴路補償。'
      },
      {
        q: 'USB Type-C 接頭正插能用、反插沒反應或無法快充，硬體上要怎麼逐點量測定位？',
        domain: '高速介面與儲存', lessonId: 'L31', diff: '高頻必考',
        keyPoints: '先量 CC1/CC2 電壓與 Rd/Rp 偵測、VBUS 供電與 PD 溝通波形，再檢查 SuperSpeed 正反插切換 Mux 控制腳與 TX/RX 差分極性及 AC 耦合電容。'
      },
      {
        q: '給定 50 Ω 傳輸線、驅動器內阻 10 Ω、末端開路，畫出源端與負載端電壓反彈波形，並計算源端串阻 Rs。',
        domain: 'SI 訊號完整性', lessonId: 'L18', diff: '高頻必考',
        keyPoints: '無終端時入射 0.833V、開路初到 1.667V 振盪；加 Rs = 40 Ω 緊靠驅動器，入射 0.5V、開路一次到位 1.0V，反射波被匹配源端完全吸收。'
      }
    ]
  },
  {
    match: /群聯|phison|慧榮|silicon\s*motion|smi/i,
    canonical: '群聯 / 儲存主控 IC 廠',
    style: '高度聚焦 NAND Flash（ONFI/Toggle/ECC）、PCIe Gen4/Gen5 高速通道、SI/PI（眼圖/PDN/熱與 IR Drop）、異常斷電保護（PLP）以及高壓快速除錯能力。',
    rounds: ['專業筆試：SI/PI、Power、NAND/PCIe 基礎與電路計算', '技術深挖：高速走線、阻抗匹配、眼圖閉合與實板 Debug 流程', '主管面談：抗壓性、產品量產導入與客戶端 FAE/RD 協作'],
    focusGroups: [2, 3, 4, 6, 8],
    priorityLessons: ['L16', 'L17', 'L18', 'L20', 'L21', 'L22', 'L24', 'L27', 'L32', 'L35', 'L42', 'L44'],
    pastQuestions: [
      {
        q: 'PCIe Gen4 SSD 插入主機板後降速成 Gen3 或只剩 x2，如何區分是通道 SI 損耗、RefClk 還是韌體 EQ 設定問題？',
        domain: '高速介面與儲存', lessonId: 'L32', diff: '高頻必考',
        keyPoints: '讀 LTSSM 停留狀態、Lane Error Counter 與晶片內建 Rx Margining；固定硬體切換 FW/強鎖速率，並以 VNA/TDR 檢查 AC 耦合電容挖空、過孔 Stub 與插損 S21。'
      },
      {
        q: 'NAND Flash 在高溫讀寫出現資料錯誤，怎麼判斷是介面時序/SI 問題還是顆粒本身 ECC 錯誤率上升？',
        domain: '高速介面與儲存', lessonId: 'L35', diff: '高頻必考',
        keyPoints: '降低 ONFI/Toggle 時脈觀察是否立即恢復、讀取 ECC Status 統計與 Raw Data 錯誤分佈、檢查 VCCQ 電源瞬降，並交叉替換已知良品顆粒。'
      },
      {
        q: '高速 16 GT/s（PCIe Gen4）走線在多層板換層時，為什麼 Via Stub 會打閉眼圖？如何估算諧振頻率並解決？',
        domain: 'PCB Layout / DFM', lessonId: 'L27', diff: '高頻必考',
        keyPoints: 'Via Stub 形成四分之一波長開路短截線 f_res ≈ vp/(4·l_stub) 造成插入損耗深谷；解法包含背鑽（Backdrill）、改用盲埋孔、選擇換層位置縮短 Stub 與加大 Antipad。'
      },
      {
        q: 'SSD 高速連續寫入時核心軌 0.85V 吃 5A，實測負載端電壓掉到 0.79V 觸發異常，如何診斷與設計低 IR Drop + 低阻抗 PDN？',
        domain: 'PI 電源完整性', lessonId: 'L24', diff: '高頻必考',
        keyPoints: '用四線 Kelvin 比較 VRM 輸出與 SoC 腳位壓差；消除 BGA 下方過孔 Swiss Cheese 瓶頸、加厚銅箔、啟用差分 Remote Sense 並以 Ztarget = ΔV/ΔI 配置低感 MLCC。'
      },
      {
        q: '眼圖閉合時，如何區分隨機抖動（RJ）、確定性抖動（DJ）與符際干擾（ISI）？為什麼不能把 RJ 與 DJ 直接相加？',
        domain: 'SI 訊號完整性', lessonId: 'L20', diff: '高頻必考',
        keyPoints: 'RJ 為無界高斯分佈隨目標 BER 放大（TJ = DJ + α(BER)·RJ）；切換 1010 與 PRBS31 碼型對比並搭配 VNA S21 損耗與接收端 CTLE/DFE 驗證 ISI。'
      },
      {
        q: 'TDR 量到距離起始點往返 1 ns 處出現明顯電容性下凹（低阻抗），已知 FR-4 波速 150 mm/ns，不連續點在哪裡？常見成因是什麼？',
        domain: '量測、驗證與 Debug', lessonId: 'L42', diff: '中高頻',
        keyPoints: '單程距離 d = vp·Δt/2 = 75 mm；電容性下凹常見於 AC 耦合電容大焊盤下方未挖空參考平面、連接器焊盤或過大 Via Pad。'
      }
    ]
  },
  {
    match: /nvidia|輝達|amd|qualcomm|高通|apple|google|broadcom|博通/i,
    canonical: '外商頂尖 IC / 系統大廠',
    style: '重視第一性原理（First Principles）、全英文 90 秒技術溝通、極端邊界推導與系統級 Trade-off。不考死背定義，而是連續追問「Why? What if temperature drops to -20°C? How do you prove it with measurements?」',
    rounds: ['Recruiter + Technical Phone Screen（基礎物理/電路/Debug 快問快答）', '4–5 輪 Onsite / Virtual Panel（SI/PI、Power、System Debug、Cross-functional）', 'Hiring Manager Bar Raiser（深度專案 Ownership 與英文簡報）'],
    focusGroups: [2, 3, 4, 6, 8, 9],
    priorityLessons: ['L12', 'L15', 'L16', 'L18', 'L20', 'L21', 'L22', 'L25', 'L32', 'L33', 'L41', 'L44', 'L45', 'L48'],
    pastQuestions: [
      {
        q: 'Why does adding more decoupling capacitors of different values sometimes make your Power Integrity WORSE? Draw Z(f) and explain how to fix it.',
        domain: 'PI 電源完整性', lessonId: 'L22', diff: '外商必考',
        keyPoints: '大電容在 SRF 以上呈感性，與小電容容性並聯形成高 Q 反共振峰（Anti-resonance）；解法為降低實裝迴路電感、避免過大容值跨距、引入受控阻尼 ESR 並以 S2P 模型仿真。'
      },
      {
        q: 'A 1 MHz GPIO signal on a 10 cm trace shows severe overshoot and false triggering. Explain why a "slow" 1 MHz signal has transmission-line reflections.',
        domain: 'SI 訊號完整性', lessonId: 'L16', diff: '外商必考',
        keyPoints: '傳輸線效應取決於邊緣上升時間 tr（f_knee ≈ 0.5/tr）與走線延遲 td 比例（td ≥ tr/6），與重複頻率無關；需加源端串聯終端電阻或調慢驅動強度（Slew Rate Control）。'
      },
      {
        q: 'Walk me through the hardest hardware bug you debugged (in English, 90 seconds). How did you prove it was Root Cause rather than a Workaround?',
        domain: '量測、驗證與 Debug', lessonId: 'L44', diff: '外商必考',
        keyPoints: '嚴守 Symptom & Repro → Controlled Isolation → Waveform Evidence → Causal Mechanism（能主動重現與消除）→ Regression Margin across PVT corners。'
      },
      {
        q: 'Your Buck converter shows ringing on the load transient waveform. Is the control loop definitely unstable? How do you prove it?',
        domain: 'Power 電源設計', lessonId: 'L15', diff: '外商必考',
        keyPoints: '不一定；除了低 Phase Margin，也可能是輸出 LC 寄生諧振、反共振或探棒長地線假象。必須以 FRA 量 Bode Plot（確認 PM ≥ 45°–60°）並用短地彈簧重測高低溫角落。'
      },
      {
        q: 'Explain why a CCM Boost converter is harder to compensate than a Buck converter of the same switching frequency.',
        domain: 'Power 電源設計', lessonId: 'L13', diff: '中高頻',
        keyPoints: 'CCM Boost 存在右半平面零點（RHPZ）：加大 Duty 充磁期間輸出能量反而先短暫下降，引入額外 −90° 相移，迫使交越頻率壓在最低 RHPZ 的 1/3–1/5 以下。'
      },
      {
        q: 'How do you perform a 2-port Shunt-Through VNA measurement for a 5 mΩ PDN, and why does a standard 1-port reflection measurement fail?',
        domain: 'PI 電源完整性', lessonId: 'L21', diff: '進階必考',
        keyPoints: '毫歐阻抗下 1-port 反射係數 Γ ≈ −1，極小誤差即導致嚴重失真；2-port Shunt-Through 改測 S21（Z ≈ 25·S21）並須加共模隔離變壓器（Braid Breaker）消除地迴路誤差。'
      }
    ]
  },
  {
    match: /聯詠|novatek|立錡|richtek|ti|texas|adi|analog|台達|delta/i,
    canonical: '電源 / 類比 / 驅動 IC 大廠',
    style: '重度檢驗類比電路、功率轉換器（Buck/Boost/LDO）、迴路補償（Bode Plot/Type II-III）、MOSFET 損耗與熱設計，以及精準的實驗室儀器量測功力。',
    rounds: ['類比與電源專業筆試（計算題＋繪圖推導）', '技術面談：電源拓撲、補償穩定度、MOSFET SOA 與量測除錯', '主管面談：實測報告嚴謹度與跨組溝通'],
    focusGroups: [0, 2, 4, 7, 8],
    priorityLessons: ['L01', 'L03', 'L04', 'L05', 'L11', 'L12', 'L13', 'L14', 'L15', 'L21', 'L25', 'L38'],
    pastQuestions: [
      {
        q: '畫出 Buck 控制迴路波特圖，說明交越頻率 fc、相位裕度 PM 與增益裕度 GM 的設計目標，以及輸出 MLCC DC Bias 變小會如何移動極點？',
        domain: 'Power 電源設計', lessonId: 'L15', diff: '高頻必考',
        keyPoints: '目標 PM ≥ 45°–60°、GM ≥ 6–10 dB、fc ≈ fs/10–fs/5；輸出有效電容 C 變小會讓 LC 雙極點往高頻移動並改變相位曲線，須在最差偏壓與溫度驗證。'
      },
      {
        q: 'DC/DC 轉換器輕載與重載效率偏低的主因分別是什麼？如何用實板量測精準分離導通損耗與開關損耗？',
        domain: 'Power 電源設計', lessonId: 'L14', diff: '高頻必考',
        keyPoints: '輕載由靜態電流 Iq、閘極驅動與切換損耗主導；重載由 I²·RDS(on) 與電感 DCR 主導。用四線 Kelvin 量效率、變換切換頻率與輸入電壓並對比 SW 波形與熱像。'
      },
      {
        q: '為什麼不能只看 VGS(th) 選功率 MOSFET？熱插拔或軟啟動電路中為何平均電流很小 MOSFET 卻燒毀？',
        domain: '電子學與類比', lessonId: 'L04', diff: '高頻必考',
        keyPoints: 'Vth 只是 250 µA 導通點，須看實際驅動電壓下的 RDS(on)；軟啟動期間同時承受高 VDS 與電流停在線性區，易超 DC SOA 發生二次熱崩潰。'
      },
      {
        q: '在 Buck 輸入端加一組 LC EMI 濾波器，結果電源出現低頻振盪，物理原因是什麼？怎麼解決？',
        domain: 'EMI / EMC', lessonId: 'L38', diff: '中高頻',
        keyPoints: 'DC/DC 穩壓輸入呈負增量電阻特性，若 LC 濾波器無阻尼峰值阻抗違反 Middlebrook 準則（|Zout_filter| ≪ |Zin_conv|）會自激震盪；需加並聯 RC 或高 ESR 電解阻尼支路。'
      },
      {
        q: '5V 轉 3.3V、0.5A 選用 LDO，若 SOT-23 封裝 θJA = 180°C/W、環境 55°C，結溫會到幾度？可行嗎？',
        domain: 'Power 電源設計', lessonId: 'L11', diff: '高頻必考',
        keyPoints: '功耗 0.85W，溫升 0.85×180 = 153°C，Tj = 208°C 遠超 125–150°C 上限必燒毀；須換低熱阻散熱封裝加鋪銅過孔或改用 Buck。'
      }
    ]
  },
  {
    match: /台積電|tsmc|鴻海|廣達|緯創|華碩|和碩|仁寶|英業達/i,
    canonical: '晶圓製造 / 系統電子大廠',
    style: '重視工程紀律（Board Bring-up SOP、DVT/EVT/PVT、DFM/DFA/DFT）、產線良率根因分析（8D / 5 Why / A-B-A）、EMC 合規整改與跨廠區量產穩定度。',
    rounds: ['基本工程能力與邏輯/英文測驗', '部門技術面談：Bring-up、異常分析（RCA/8D）與元件選型降額', '人資與高階主管面談：穩定度、執行力與團隊合作'],
    focusGroups: [2, 5, 7, 8],
    priorityLessons: ['L11', 'L12', 'L23', 'L24', 'L26', 'L29', 'L30', 'L36', 'L39', 'L40', 'L43', 'L44', 'L45'],
    pastQuestions: [
      {
        q: '剛從 SMT 廠回來的第一片新原型板完全不開機，請條列你從無電到上電的標準 Bring-up 排查順序。',
        domain: '量測、驗證與 Debug', lessonId: 'L43', diff: '高頻必考',
        keyPoints: '無電目視極性/連錫 → 量各主要電源對地阻值排除短路 → 電源供應器設限流上電看靜態電流與熱像 → 逐軌確認電壓/PGOOD/上電時序 → 查 Clock/Reset/Boot Strap。'
      },
      {
        q: '量產導入一顆 MLCC 或 Power IC 的 Second Source（替代料），你要設計哪些資格驗證項目才能放行？',
        domain: 'PCB Layout / DFM', lessonId: 'L29', diff: '高頻必考',
        keyPoints: '先比對規格書（有效容值 DC Bias、ESR、封裝焊盤、時序、保護機制與 Errata），再跑電氣/SI/PI/效率/熱/高低溫角落與產線 SMT 焊接良率矩陣驗證。'
      },
      {
        q: '產線 100 片板有 3 片在高溫燒機重啟，你如何撰寫一份讓客戶與主管信服的 8D / RCA 報告？',
        domain: '量測、驗證與 Debug', lessonId: 'L44', diff: '高頻必考',
        keyPoints: '鎖定重現率與時間線、單變因 A-B-A 隔離根因、以波形證明失效機制（區分根因與 Workaround）、提出短期圍堵與長期設計/製程對策並附高低溫回歸裕度。'
      },
      {
        q: 'EDA 軟體 DRC 零錯誤是否就能直接發包給板廠？出 Gerber 前必做的 DFM / DFA / DFT 檢查有哪些？',
        domain: 'PCB Layout / DFM', lessonId: 'L30', diff: '高頻必考',
        keyPoints: 'DRC 只查幾何不保證功能！必查獨立 Gerber/鑽孔對齊、阻抗層疊公差、3D 機構干涉、極性/1 腳絲印、BGA VIPPO 塞孔要求與治具測試點覆蓋率。'
      },
      {
        q: '產品在 EMC 暗室發現某頻點輻射超標 5 dB，如何在有限時間內找到真因並驗證有效對策（且留足 Margin）？',
        domain: 'EMI / EMC', lessonId: 'L40', diff: '高頻必考',
        keyPoints: '對照時鐘倍頻/開關頻率、用近場與電流探棒定位輻射線纜、固定擺位採單變因 A/B/A 驗證對策、目標留 ≥6 dB 裕度並回測 SI 與溫升副作用。'
      }
    ]
  }
];

// Scenario-based Mock Interview Quiz Bank (each tagged with domain, lessonId, detailed analysis & trap breakdown)
window.EL_INTERVIEW_QUIZ_BANK = [
  {
    id: 'IQ01', domain: 'SI 訊號完整性', group: 3, lessonId: 'L16',
    q: '面試情境：一顆 MCU 輸出 1 MHz 的緩慢控制訊號，走線長 120 mm（FR-4，vp = 150 mm/ns），驅動器上升時間 tr = 0.5 ns。實測接收端出現嚴重過衝與誤觸發，最根本的物理原因是？',
    options: [
      '走線單程延遲 td = 0.8 ns 已遠超 tr/6（0.083 ns），高速邊緣成分引發傳輸線反射，與 1 MHz 重複頻率無關',
      '1 MHz 頻率太高超過 FR-4 截止頻率，導致介質全部短路',
      '走線直流銅箔電阻過大，造成訊號能量被放大過衝',
      '只要頻率低於 10 MHz 就絕不會有傳輸線效應，必是軟體 Bug'
    ],
    analysis: '走線單程延遲 td = 120 / 150 = 0.8 ns，而訊號上升時間只有 0.5 ns（td > tr，甚至遠大於保守臨界值 tr/6 = 0.083 ns）。傳輸線效應取決於「邊緣速度 tr」而非「時鐘頻率」，解法是在源端緊貼輸出腳串聯匹配電阻 Rs 或調慢 GPIO slew rate。'
  },
  {
    id: 'IQ02', domain: 'SI 訊號完整性', group: 3, lessonId: 'L18',
    q: '白板計算：50 Ω 無損傳輸線，驅動器輸出阻抗 Rdrv = 10 Ω，負載為高阻開路（ZL = ∞）。欲採用點對點「源端串聯終端」消除來回振鈴，應選用多大電阻且擺放於何處？',
    options: [
      '串聯約 39–40 Ω 電阻，且必須緊貼發射端（Driver）引腳擺放',
      '串聯 50 Ω 電阻，且擺放於接收端（Receiver）引腳旁邊',
      '並聯 50 Ω 電阻到地，擺放於傳輸線正中央位置',
      '串聯 100 Ω 電阻，隨意擺放於走線任意位置皆等效'
    ],
    analysis: '源端串聯終端條件為 Rs + Rdrv ≈ Z0 ⇒ Rs ≈ 50 − 10 = 40 Ω（常用標準值 39 Ω）。入射波 0.5V 到開路端因 ΓL = +1 疊加為 1.0V 一次到位，返回源端的波被匹配的源端吸收（ΓS = 0）；若把 Rs 放在接收端則無法在發射端吸收反射波。'
  },
  {
    id: 'IQ03', domain: 'Power 電源設計', group: 2, lessonId: 'L12',
    q: 'Layout 審查：同步降壓 Buck 轉換器（12V → 1.8V / 4A / 500 kHz）實測 SW Node 出現劇烈 20V 過衝振鈴並導致輻射超標，最應優先檢查並縮短哪個電流迴路？',
    options: [
      '輸入陶瓷電容 Cin → 上管 HS FET → 下管 LS FET → Cin GND 構成的高 di/dt Hot Loop',
      '輸出端負載電阻到遠端測試點的直流迴路',
      '輸出電感 L 到 LED 電源指示燈的電流迴路',
      'VOUT 遠端回饋分壓電阻到地平面的直流路徑'
    ],
    analysis: 'Buck 輸出電感電流是連續三角波，但輸入開關支路（Cin ↔ HS FET ↔ LS FET）電流在數奈秒內從 0 劇烈跳變至 Iout（極高 di/dt）。此 Hot Loop 的寄生電感 L_loop 會直接產生 V = L_loop·di/dt 的致命 SW 過衝尖峰與高頻 EMI。'
  },
  {
    id: 'IQ04', domain: 'Power 電源設計', group: 2, lessonId: 'L15',
    q: '面試追問：某同步 Buck 轉換器在電子負載步階測試時出現明顯振鈴，主管問你「這是不是代表控制迴路已經不穩定？」，最嚴謹的工程回答與驗證方式是？',
    options: [
      '不一定；除了低 Phase Margin，也可能是寄生 LC 諧振或探棒長地線假象，須以 FRA 量 Bode Plot 並換短地彈簧於高低溫角落確認',
      '一定是不穩定，直接把輸出電容容量加大 10 倍就必定穩定',
      '只要平均電壓沒掉超過 5%，任何振鈴都不代表穩定度問題',
      '把示波器開啟 1 kHz 濾波器看振鈴消失即可判定穩定'
    ],
    analysis: '時域振鈴可能是 Phase Margin 偏低（<30°），也可能是量測地線電感耦合或 PDN 反共振。唯一黃金標準是用頻率響應分析儀（FRA）實測開環 Bode Plot（確認 PM ≥ 45°–60°、GM ≥ 6–10 dB），並檢核低溫/高偏壓角落。'
  },
  {
    id: 'IQ05', domain: 'PI 電源完整性', group: 4, lessonId: 'L22',
    q: 'PDN 設計題：核心軌 1.0V 允許 ±30 mV、最大動態步階 2A（Ztarget = 15 mΩ）。工程師並聯了超低 ESR 的 10 µF 與 0.1 µF MLCC，卻在 12 MHz 發現阻抗衝高到 45 mΩ 超標，主因與對策是？',
    options: [
      '大電容高頻呈感性與小電容容性形成並聯「反共振峰」；應降低實裝迴路電感、縮減容值跨距或引入受控阻尼 ESR',
      '電容總容量太小，只要把 0.1 µF 換成 1 pF 就能讓 12 MHz 阻抗歸零',
      '12 MHz 屬於直流區，只要加大主電源變壓器瓦數即可解決',
      'MLCC 並聯時總電感會相加變大，因此每個電源軌只能放 1 顆電容'
    ],
    analysis: '不同容值的超低 ESR MLCC 並聯時，大電容超過自身 SRF 後呈感性，會與小電容在 SRF 以下的容性形成高 Q 值並聯 LC 諧振（Anti-resonance Peak）。解法是優化佈局降低安裝電感、採用密集容值配比或多顆同值低 ESL 電容搭配適當阻尼。'
  },
  {
    id: 'IQ06', domain: 'PI 電源完整性', group: 4, lessonId: 'L24',
    q: '實測診斷：0.85V 核心電源滿載 5A 時，在 SoC 封裝電容端量到 0.79V（偏低 60 mV），但在 VRM 輸出端量到 0.85V。空載時兩端皆為 0.85V。這代表什麼問題？',
    options: [
      '屬於 PCB 電源路徑直流壓降（IR Drop，等效路徑阻值約 12 mΩ），應檢查平面瓶頸/過孔並考慮 Remote Sense',
      '屬於 VRM 內部參考電壓基準漂移，應更換回授分壓電阻',
      '屬於示波器頻寬不足造成的量測誤差',
      '屬於交流電容 ESR 過大造成的暫態壓降，加更多 0.1 µF MLCC 即可修復'
    ],
    analysis: '空載兩端相等、滿載 5A 時兩端相差 60 mV，符合歐姆定律 ΔV = I·R（R = 60 mV / 5 A = 12 mΩ），明確鎖定為 PCB 銅箔/過孔直流 IR Drop。加去耦電容對直流壓降完全無效，必須擴大載流銅面積、增加電源過孔或拉差分 Remote Sense 至負載端。'
  },
  {
    id: 'IQ07', domain: 'PCB Layout / DFM', group: 5, lessonId: 'L27',
    q: '高速佈局題：四層板（Top / GND / GND / Bottom）上一條高速訊號從 Top 換層至 Bottom，最關鍵的回流完整性處理是？',
    options: [
      '在訊號過孔旁緊鄰放置 1–2 顆 GND Stitching Via，提供 L2 到 L3 參考平面的最低電感回流路徑',
      '刻意把 L2 與 L3 地平面切開，防止高頻回流電流相互干擾',
      '將訊號過孔周圍 5 mm 內的所有地平面全數挖空',
      '只要兩層都是 GND 就會在板邊自然連通，訊號過孔旁完全不需任何額外過孔'
    ],
    analysis: '高頻回流電流走最小電感路徑緊貼訊號線下方；換層若無鄰近 GND Stitching Via，回流必須繞遠路找其他接地孔，瞬間擴大迴路面積引發阻抗突變、串擾與強烈 EMI。'
  },
  {
    id: 'IQ08', domain: '高速介面與儲存', group: 6, lessonId: 'L32',
    q: '高速介面除錯：新設計的 PCIe Gen4 x4 板卡插上系統後總是退回 Gen3 運作，下列哪項排查步驟最能直接區分「板級 SI 通道損耗」與「韌體 EQ 設定」？',
    options: [
      '讀取 LTSSM 狀態與晶片內建 Rx Eye Margining，固定板卡切換已知良好 FW / 強鎖速率，並以 VNA/TDR 核對通道 S21 與 AC 耦合焊盤挖空',
      '直接把 100 MHz RefClk 調高到 125 MHz 看能否強迫進 Gen4',
      '拔掉 TX 路徑上的 0.22 µF AC 耦合電容改接 0 Ω 降低插損',
      '只用三用電表量測差分線直流導通是否小於 1 Ω 即可排除 SI 問題'
    ],
    analysis: 'PCIe 降速常在 Recovery/EQ 階段發生；結合晶片內部 Eye Margining（看各 Lane 眼高眼寬）、單變因換 FW 與 VNA S21/TDR 量測才能精準定位。切忌移除 PCIe 規範必備的 TX AC 耦合電容！'
  },
  {
    id: 'IQ09', domain: '高速介面與儲存', group: 6, lessonId: 'L33',
    q: 'DDR 佈局觀念：為什麼現代 DDR4/DDR5 不要求「全板資料線與位址線完全等長」，其正確的時序約束邏輯是？',
    options: [
      'DQ/DM 相對同 Byte 的 DQS 採源同步組內等長；CA/CLK 採 Fly-by 拓撲並靠開機 Write Leveling 補償飛越延遲',
      '因為 DDR4 頻率低於 100 MHz，完全不需要任何等長或時序控制',
      '所有 DQ 必須嚴格等長於 RESET# 訊號線',
      'DDR 靠單一差分對串列傳輸，沒有平行資料線'
    ],
    analysis: 'DDR 的每個 Byte Lane 都有專屬的源同步選通 DQS，因此組內（DQ/DM 對 DQS）需嚴格控制 skew（含封裝延遲）；而命令位址採 Fly-by 依序經過各顆粒以減少分支反射，由控制器 Write Leveling 自動校準各顆粒時差。'
  },
  {
    id: 'IQ10', domain: 'EMI / EMC', group: 7, lessonId: 'L37',
    q: 'EMC 暗室實戰：產品在 240 MHz 輻射超標 8 dB，將外接 USB 纜線拔除後瞬間下降 14 dB（合規）。用高頻電流探棒夾整束 USB 線測得顯著電流，該電流屬於什麼模式？首選對策為何？',
    options: [
      '共模電流（Common-Mode）；應在連接器旁加共模扼流圈（CMC）、確保外殼 360° 低感搭接機殼地並檢查差分對稱與回流完整性',
      '差模電流（Differential-Mode）；應把 USB 差分走線刻意拉成不同長度抵消',
      '純直流漏電流；應把 VBUS 線寬加粗一倍即可消除 240 MHz 輻射',
      '熱雜訊電流；把外殼塗黑加強散熱即可通過法規'
    ],
    analysis: '電流探棒夾住整束線纜時，方向相反的差模磁場互相抵消，量到的淨電流即為同向流過整條線纜的「共模電流（I_CM）」。外接線纜充當高效天線，必須靠源頭改善不對稱/回流＋端口緊鄰 CMC＋良好 360° 屏蔽搭接解決。'
  },
  {
    id: 'IQ11', domain: '量測、驗證與 Debug', group: 8, lessonId: 'L41',
    q: '量測判讀：你需要精準量測一個真實上升時間 tr = 1.0 ns 的數位訊號，現有一套 350 MHz 示波器系統（系統 tr ≈ 1.0 ns）。若直接量測，螢幕上讀到的上升時間大約會是多少？',
    options: [
      '約 1.41 ns（依 √(1² + 1²) 拉寬，誤差高達 +41%，應改選 ≥ 1 GHz 系統）',
      '精準等於 1.00 ns，因為 350 MHz 已經遠大於 1 MHz',
      '約 0.50 ns，示波器會讓訊號看起來變快一倍',
      '約 2.00 ns，兩者直接算術相加'
    ],
    analysis: '依近高斯系統上升時間疊加公式 tr_meas ≈ √(tr_sig² + tr_sys²)，當系統頻寬 350 MHz（tr_sys ≈ 0.35/350MHz = 1 ns）量 1 ns 訊號時，實測值膨脹為 √2 ≈ 1.414 ns。工程上通常要求量測系統頻寬至少達 3–5 倍膝點頻率（使誤差 < 3%–5%）。'
  },
  {
    id: 'IQ12', domain: '量測、驗證與 Debug', group: 8, lessonId: 'L44',
    q: 'RCA 思維題：高溫燒機時系統隨機重啟，工程師同時更換了 PMIC、加大輸出電容並更新了韌體，重測 2 小時沒再發生。主管為何退回這份結案報告？',
    options: [
      '違反單變因控制且無法證明失效因果機制（缺乏反證與長期裕度驗證），只能算未證實的 Workaround 而非 Root Cause',
      '因為只測了 2 小時，只要測滿 2.5 小時就能證明三項改動都必要',
      '因為硬體問題絕不能透過量測波形驗證，只能靠多換零件試錯',
      '因為主管不允許更新韌體，只能改動硬體'
    ],
    analysis: '同時更動多個變數即使症狀暫時消失，既無法確認哪一項才是真因，也可能讓潛在邊界缺陷在量產換料後復發。真正的 RCA 必須靠單變因 A-B-A 隔離、可重現反證實驗與 PVT 角落裕度驗證。'
  },
  {
    id: 'IQ13', domain: '數位電路', group: 1, lessonId: 'L07',
    q: 'IC / FPGA 必考題：時序報告同時出現一條路徑 Setup Slack = −0.2 ns 與另一條路徑 Hold Slack = −0.15 ns。如果把系統主時鐘頻率砍半（週期加倍），結果會如何？',
    options: [
      'Setup Violation 獲得改善甚至消除，但 Hold Violation 完全不會改善（因為 Hold 檢查發生在同一個時鐘邊緣）',
      'Setup 與 Hold Violation 兩者都會立刻變成正值',
      'Hold Violation 獲得修復，但 Setup Violation 會更嚴重',
      '降頻對 Setup 與 Hold 兩者皆無任何影響'
    ],
    analysis: 'Setup 要求資料在「下一個」時鐘邊緣前到達（Tclk 變大直接增加 Setup 裕度）；Hold 要求資料在「同一個」時鐘邊緣後維持不變（Tcq,min + Tcomb,min ≥ Thold + Tskew），公式中完全不含 Tclk，故降頻無法修復 Hold 違規！'
  },
  {
    id: 'IQ14', domain: 'IC Design / ASIC', group: 9, lessonId: 'L48',
    q: 'STA 簽核觀念：實作高速數位電路時，為了讓 Timing Report 顯示全部綠燈，新人對一條跨模組慢速關鍵路徑直接加上 `set_false_path`。這種做法的嚴重風險是？',
    options: [
      '工具會停止檢查該路徑的實際延遲，導致下線回片後在高溫低壓慢角發生真實 Setup 違規與隨機資料錯亂',
      '工具會自動幫這條路徑插入 Pipeline 加速一倍',
      '會讓晶片面積縮小一半但保證功能 100% 正確',
      '只在 FPGA 有效，在 ASIC 流程中會被忽略'
    ],
    analysis: '`set_false_path` 只能用在「功能上永遠不會被觸發」或「已有完整跨時鐘同步架構」的路徑，絕不能用來掩蓋真正的時序違規，否則 STA 簽核將完全失真。'
  },
  {
    id: 'IQ15', domain: '電子學與類比', group: 0, lessonId: 'L04',
    q: '功率元件選型：3.3V MCU GPIO 要直接驅動一顆 N-MOSFET 當作 5A 負載開關。Datasheet 標示 VGS(th) max = 2.5V，但僅在 VGS = 10V 標示 RDS(on) = 15 mΩ。直接採用會發生什麼風險？',
    options: [
      'VGS = 3.3V 僅略高於微安級門檻 Vth，MOSFET 未完全導通而停在線性高阻區，承受 5A 時劇烈發燙甚至燒毀',
      '因為 3.3V > 2.5V，保證能達到 15 mΩ 完美低損耗導通',
      'MOSFET 會反向崩潰擊穿 MCU GPIO 腳位',
      '只要把開關頻率拉高到 1 MHz 就能讓 RDS(on) 降回 15 mΩ'
    ],
    analysis: 'VGS(th) 只是開始有微弱電流（如 250 µA）的門檻！3.3V 邏輯直推必須選用明訂「VGS = 2.5V 或 3.3V 下保證 RDS(on)」的 Logic-Level MOSFET，或加入專用 Gate Driver 提升驅動電壓。'
  },
  {
    id: 'IQ16', domain: '高速介面與儲存', group: 6, lessonId: 'L35',
    q: '儲存系統題：Embedded 系統使用 Raw NAND Flash 儲存設定檔，若在寫入過程中突然發生非預期斷電，為何可能造成整個分區開機失敗？硬體與系統應如何聯防？',
    options: [
      '半寫頁（Partially Programmed Page）會導致不可糾錯 ECC 錯誤與 Metadata 損毀；硬體可加掉電偵測（Brownout/PLP 儲能電容），韌體採原子寫入/雙份備份與強 ECC',
      '斷電會把 NAND 內所有 Block 自動清零變成全 0',
      '只要改用更細的 SPI 走線就能避免斷電資料損毀',
      'NAND Flash 是揮發性記憶體，一斷電本來就會失去所有資料'
    ],
    analysis: 'NAND 寫入/擦除需要毫秒級電荷注入，中途掉電會留下不穩定閾值電壓單元（半寫頁）。高可靠度系統（如 SSD/工控）會結合硬體掉電偵測中斷＋備援電容完成最後寫入，並搭配韌體 Copy-on-Write / 雙分區保護。'
  }
];
