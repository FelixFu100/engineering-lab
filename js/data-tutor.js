// Engineering Lab v2.1 — AhaBoard-Style AI Whiteboard Tutor Data for ALL 70 Lessons
// Each lesson gets:
// - analogy: Plain-language physical intuition ("一聽就懂的生活/物理比喻")
// - visual: Animated whiteboard diagram engine archetype
// - keyTakeaway: 1-sentence exam/interview punchline
// - channel: Recommended authoritative hardware engineering channel
// - videoQuery: Targeted YouTube search query for companion deep-dive video
// - socraticHint: Guided "Homework Mode" hint for active thinking

window.EL_TUTOR_DATA = {
  // Group 0: 電子學與類比
  L01: {
    visual: 'rlc_srf',
    analogy: '把真實 MLCC 電容想成「儲水池（C）接了一根細吸管（ESL）」。低頻時水慢慢進出很順暢；頻率一高，吸管內的水來不及來回加速（電感慣性），整顆電容在自諧振點之後反而變成阻礙高頻電流的電感！',
    keyTakeaway: '高頻去耦看的是「含實裝迴路的整體阻抗曲線 Z(f)」，不是標稱容量越大越好。',
    channel: 'EEVblog / Eric Bogatin / TI Precision Labs',
    videoQuery: 'MLCC ESR ESL self resonant frequency DC bias explained',
    socraticHint: '試著寫出 Z = ESR + j(ωL − 1/ωC)：當虛部等於 0 時，ω 與 L、C 是什麼關係？如果 L 不變、C 變小，谷值會往左還是往右移？'
  },
  L02: {
    visual: 'circuit_thevenin',
    analogy: '戴維寧等效就像把一整棟複雜配電室「裝箱簡化」成一顆電池（Vth）串聯一顆內阻（Rth）。一旦你接上外部負載，負載就會跟這顆內阻分壓，所以空載 6V 接上負載立刻往下掉。',
    keyTakeaway: '任何分壓器或感測器接進後級（如 ADC）前，先算它的戴維寧內阻 Rth 是否遠小於負載阻抗。',
    channel: 'Organic Chemistry Tutor / TI Precision Labs',
    videoQuery: 'Thevenin equivalent circuit loading effect ADC input impedance',
    socraticHint: '10kΩ 與 10kΩ 分壓的戴維寧內阻 Rth 是兩者並聯（5kΩ）。把 6V 經過 5kΩ 再接到 10kΩ 負載，分壓比例是多少？'
  },
  L03: {
    visual: 'rc_transient',
    analogy: 'RC 充電就像透過細水管（R）往水桶（C）注水：剛開始水桶空空的、壓差最大所以充最快；越接近滿水位壓差越小、充得越慢，經過 1τ 剛好充到 63.2%，要 5τ 才算幾乎全滿（99.3%）。',
    keyTakeaway: '記住黃金三角：τ = RC、1τ = 63.2%、5τ = 99.3%、10–90% 上升時間 ≈ 2.2τ。',
    channel: 'EEVblog / w2aew',
    videoQuery: 'RC time constant transient response low pass filter oscilloscope',
    socraticHint: '如果把 R 加倍且 C 減半，時間常數 τ 和截止頻率 fc 會改變嗎？但對前級驅動電流有什麼影響？'
  },
  L04: {
    visual: 'mosfet_switch',
    analogy: 'MOSFET 的 Vth 就像水龍頭「剛轉出第一滴水」的角度，絕不是全開位置！要讓大電流低損耗通過，閘極電壓必須遠高於 Vth（進入低 RDS(on) 區），而且不能停在半開的線性區太久以免過熱燒毀（SOA）。',
    keyTakeaway: '功率 MOSFET 選型必看「實際 VGS 下的 RDS(on)」、Qg 開關損耗與熱插拔 SOA 曲線。',
    channel: 'GreatScott / Phil\'s Lab / TI',
    videoQuery: 'MOSFET RDSon Vgs threshold Miller plateau SOA explained',
    socraticHint: '3.3V GPIO 直接推一顆 Vth = 2.5V 的功率管，為什麼實測常常發燙甚至燒毀？去查它的輸出特性曲線 VGS=3.3V 那一條！'
  },
  L05: {
    visual: 'opamp_loop',
    analogy: '負回授運放像一位反應超快的司機，永遠盯著兩個輸入腳讓它們幾乎相等（虛短）。但司機反應速度有限（GBW）且方向盤轉速有上限（Slew Rate），如果在車尾拖一顆超重拖車（大電容負載），方向盤會延遲導致左右搖擺震盪！',
    keyTakeaway: '運放頻寬看 GBW / Noise Gain，接大電容負載會吃掉 Phase Margin，需加 Riso 隔離補償。',
    channel: 'TI Precision Labs (Op Amps)',
    videoQuery: 'TI Precision Labs op amp stability capacitive load phase margin',
    socraticHint: '反相放大器增益 −10，為什麼算頻寬時要除以 Noise Gain = 11 而不是 10？'
  },

  // Group 1: 數位電路
  L06: {
    visual: 'digital_logic',
    analogy: '組合邏輯像沒有記憶的自動販賣機：你按什麼按鈕就立刻決定輸出，而且硬體裡所有邏輯閘是「同時平行運作」的，不像寫 C 語言一行一行慢慢跑。',
    keyTakeaway: '硬體是平行執行的；組合邏輯路徑延遲不同會產生毛刺（Glitch），嚴禁直連 Clock 或非同步 Reset。',
    channel: 'Ben Eater / Nandland',
    videoQuery: 'combinational vs sequential logic glitches hazards digital design',
    socraticHint: '如果 A 和 ¬A 經過不同層數的邏輯閘再做 AND，理論上永遠是 0，為什麼真實示波器上卻會看到一根超窄脈衝？'
  },
  L07: {
    visual: 'timing_cdc',
    analogy: 'Setup / Hold 就像高鐵關門拍照：快門按下前你必須提前站好不動（Setup），快門按下後還要保持姿勢一瞬間（Hold）。如果剛好在快門瞬間眨眼移動，照片就會糊掉（亞穩態），需要兩級 FF 幫它有時間冷靜定格。',
    keyTakeaway: '降頻能救 Setup，但救不了 Hold！單 bit 跨時鐘用 2-FF，多 bit 必須用 Async FIFO 或 Handshake。',
    channel: 'Nandland / ZipCPU / DigiKey',
    videoQuery: 'setup hold time metastability clock domain crossing 2FF synchronizer',
    socraticHint: '為什麼對一個 4-bit 計數器把 4 條線各自接 2-FF 跨時鐘域，會抓到完全沒出現過的幽靈數字？'
  },
  L08: {
    visual: 'fsm_clock',
    analogy: 'FSM 就像流程清晰的工廠產線指揮官：每個步驟都在同一個大鼓聲（共用 Clock）下切換。如果隨便拿雜訊訊號去敲自己的小鼓（組合邏輯切 Clock），整個產線節拍就會亂掉。',
    keyTakeaway: '優先用 Clock Enable 取代邏輯分頻 Clock；FSM 必寫 default 安全恢復路徑防止卡死。',
    channel: 'Nandland / Intel FPGA',
    videoQuery: 'Moore vs Mealy FSM clock gating vs clock enable Verilog',
    socraticHint: 'Reset 為什麼常用「非同步拉低（立刻重置）、同步釋放（跟著時鐘鬆手）」？如果釋放瞬間剛好撞上時鐘邊緣會怎樣？'
  },
  L09: {
    visual: 'level_shift',
    analogy: '不同電壓域對話就像兩個人對「大聲」的標準不同：1.8V 喊破喉嚨對 3.3V 來說可能還聽不清楚（沒過 VIH）。更危險的是如果一方沒開機，另一方硬講話，電流會從保護二極體倒灌進去把沒開機的系統偷偷喚醒一半！',
    keyTakeaway: '跨電壓必核對 VIH/VIL 與 Back-powering 倒灌路徑；I²C 屬 Open-drain 需對應雙向架構。',
    channel: 'TI / Phil\'s Lab',
    videoQuery: 'logic level shifting open drain back powering Ioff explained',
    socraticHint: '當 1.8V 晶片還沒上電（VDD=0V），3.3V UART TX 卻一直維持高電位，電流會從哪裡流進 1.8V 電源軌？'
  },
  L10: {
    visual: 'serial_bus',
    analogy: 'UART 像兩個人各自看手錶約好每秒講幾字（非同步）；SPI 像指揮官打拍子（SCLK）大家精準對拍高速傳遞；I²C 像兩條共用白板線，誰想寫 0 就拉低、放手靠彈簧（上拉電阻）彈回 1。',
    keyTakeaway: 'SPI 錯位 1 bit 先查 CPOL/CPHA；I²C 上拉電阻太大會拖慢上升緣，太小則拉不低 VOL。',
    channel: 'Ben Eater / Phil\'s Lab / Rohde & Schwarz',
    videoQuery: 'UART SPI I2C RS485 protocol oscilloscope debugging explained',
    socraticHint: 'I²C 總線掛了太多裝置造成電容 Cb 變大，你該把上拉電阻 Rp 改大還是改小？改太小又有什麼限制？'
  },

  // Group 2: Power 電源設計
  L11: {
    visual: 'power_ldo',
    analogy: 'LDO 就像一顆自動調節的「智慧可變電阻水閥」，把多餘的電壓差（Vin − Vout）全部直接燒成熱量消耗掉！優點是安靜乾淨、體積小，缺點是壓差大或電流大時立刻變暖暖包。',
    keyTakeaway: 'LDO 必算熱預算 P=(Vin−Vout)·Iout 與 Tj；高頻 PSRR 會因迴路頻寬限制與 headroom 不足而跌落。',
    channel: 'TI Precision Labs (Power) / EEVblog',
    videoQuery: 'LDO dropout voltage PSRR thermal calculation ESR stability explained',
    socraticHint: '如果把 5V→3.3V、0.5A 換成 12V→3.3V、0.5A，LDO 的效率會從 66% 掉到多少？功耗會變幾瓦？'
  },
  L12: {
    visual: 'buck_hotloop',
    analogy: 'Buck 降壓像「高速開關水龍頭＋重型飛輪（電感）＋水塔（輸出電容）」：上管開關快速切脈衝，靠電感慣性把能量平滑送出去。最吵鬧的地方是輸入電容與上下管繞的那一小圈（Hot Loop），必須縮得越緊越好！',
    keyTakeaway: 'Buck 成敗看三件事：伏秒平衡選電感（ΔIL/Isat）、最小化輸入 Hot Loop、收緊 SW Node 降 EMI。',
    channel: 'Phil\'s Lab / Robert Feranec / TI Power',
    videoQuery: 'Buck converter design hot loop PCB layout inductor selection',
    socraticHint: '為什麼 Buck 輸入端的電流是劇烈跳動的方波，但輸出端電感後的電流卻是連續三角波？哪一邊的迴路電感最致命？'
  },
  L13: {
    visual: 'boost_topo',
    analogy: 'Boost 升壓像「先捏住水管儲壓（電感充電），再突然放手把壓力疊加噴到更高樓層」。因為要先把能量存在電感，突然要更多輸出時得花更久時間儲能，反而讓輸出先稍微掉一下（這就是 RHPZ 右半平面零點！）。',
    keyTakeaway: 'Boost 輸入平均電流比輸出電流大很多，選電感與開關務必按輸入峰值算；CCM 需留意 RHPZ 限制頻寬。',
    channel: 'TI Power Supply Design Seminar / GreatScott',
    videoQuery: 'Boost converter RHP zero input current design explained',
    socraticHint: '5V 升 12V 輸出 1A（效率 90%），如果你只看輸出 1A 就買一顆 Isat = 1.5A 的電感，一開機會發生什麼事？'
  },
  L14: {
    visual: 'power_loss',
    analogy: '電源損耗像開車油耗：怠速塞車看靜態耗油（輕載看 Iq 與開關次數），高速公路重載看輪胎阻力（重載看 I²·RDS(on) 與電感 DCR）。量效率一定要在車輪端量（四線 Kelvin），別把加油管線漏掉的也算進去。',
    keyTakeaway: '輕載效率看 Iq/開關損耗，重載看導通損耗 I²R；效率量測必用四線法扣除線損。',
    channel: 'TI / Rohde & Schwarz',
    videoQuery: 'DC DC converter switching conduction loss efficiency measurement',
    socraticHint: '某顆 Buck 在輕載效率很高，但一過 50% 負載效率就直線下滑且電感發燙，最可能要優化哪兩項參數？'
  },
  L15: {
    visual: 'bode_transient',
    analogy: '電源迴路穩定度像浴室調冷熱水：如果水管太長反應慢（相位落後逼近 180°），你嫌冷轉大熱水、燙到又猛轉冷水，水溫就會永久來回震盪！留夠 Phase Margin（≥45°–60°）才能快速穩在水溫目標。',
    keyTakeaway: '用 Bode Plot 確認 fc 與 PM ≥ 45°–60°，並搭配高低溫角落的 Load Transient 交叉驗證。',
    channel: 'TI Power / Biricha / Rohde & Schwarz',
    videoQuery: 'SMPS control loop stability Bode plot phase margin load transient',
    socraticHint: '負載突然拉大 1A 時，瞬間第一下垂直掉下去的電壓主要是由電容的哪個寄生參數決定？後面慢慢掉的曲線又由什麼決定？'
  },

  // Group 3: SI 訊號完整性
  L16: {
    visual: 'tline_wave',
    analogy: '把高速 PCB 走線想成「長長的高速公路」：訊號不是一通電整條線瞬間變高，而是像波浪以約 15 公分/ns 往前衝。如果上升緣超快（車隊很短），哪怕一秒只發一班車（低頻 1MHz），路況不平照樣撞車反射！',
    keyTakeaway: '需不需要 SI 分析看的是「Rise Time vs 走線延遲（tr/6）」而非 Clock 頻率；高頻回流緊貼訊號正下方平面。',
    channel: 'Eric Bogatin / Robert Feranec / Rick Hartley',
    videoQuery: 'transmission line signal integrity return current path explained',
    socraticHint: '為什麼一個 1 MHz 的緩慢時鐘，如果驅動器上升時間只有 0.3 ns，在 5 公分走線上就可能出現嚴重振鈴？'
  },
  L17: {
    visual: 'stackup_imp',
    analogy: '特性阻抗 50 Ω 不是水管有多塞（直流電阻），而是「水管的口徑與管壁彈性」：只要整條水管口徑一致，水波就能順順前進不反彈；外層微帶線（Microstrip）一面露在空氣跑得快，內層帶狀線（Stripline）上下有屏蔽更安靜。',
    keyTakeaway: '50 Ω 是行波 V/I 比 √(L′/C′)，由板廠 Stackup 幾何決定；量產前必鎖定疊構並索取 TDR Coupon 報告。',
    channel: 'Robert Feranec / Altium Academy / Eric Bogatin',
    videoQuery: 'characteristic impedance 50 ohm microstrip stripline PCB stackup',
    socraticHint: '如果板廠把表層到 GND 層的介質厚度 H 加厚了一倍，原本的線寬會讓特性阻抗變大還是變小？為什麼？'
  },
  L18: {
    visual: 'reflection_bounce',
    analogy: '訊號反射就像甩動一條綁在牆上的長繩：末端開路（沒東西吸能量）波浪會原封不動彈回來疊加變兩倍！在發射端放一顆源端串阻 Rs，就像發射者手腕戴了避震器，把彈回來的波一次吸收掉不再亂晃。',
    keyTakeaway: '點對點走線最常用源端串阻（Rs + Rdrv ≈ Z0），關鍵是 Rs 必須緊貼發射端 IC 腳位擺放！',
    channel: 'Eric Bogatin / Altium Academy / w2aew',
    videoQuery: 'transmission line reflection lattice diagram source series termination',
    socraticHint: '50 Ω 走線接開路負載，驅動器內阻 10 Ω，請問要在哪裡串聯多大電阻，才能讓負載端一次就平穩到位不震盪？'
  },
  L19: {
    visual: 'crosstalk_diff',
    analogy: '串擾就像兩條靠太近的鐵軌：旁邊高鐵飛奔過去（高 di/dt、dv/dt），氣流會把鄰車晃動起來！而差分訊號雖然兩條線反相走，但如果走線不對稱或跨過地平面裂縫，失衡的能量就會變成共模雜訊往外噴射。',
    keyTakeaway: '降串擾靠拉大間距（≥3W）＋緊貼參考平面；差分對仍需要完整參考平面以控制阻抗與共模回流。',
    channel: 'Eric Bogatin / Rick Hartley / Robert Feranec',
    videoQuery: 'crosstalk NEXT FEXT differential pair reference plane PCB',
    socraticHint: '把訊號層貼近參考平面（縮短 H），為什麼既能縮小線寬又能大幅降低相鄰走線的串擾？'
  },
  L20: {
    visual: 'eye_diagram',
    analogy: '眼圖就是把成千上萬個 0 和 1 的波形疊在同一張照片上：中間空白區域（眼睛）張得越大越健康，代表取樣點既不會上下判錯（眼高＝雜訊裕度），也不會左右抓偏（眼寬＝時序與 Jitter 裕度）。',
    keyTakeaway: '眼圖閉合要靠碼型（1010 vs PRBS）與 S21/Jitter 分解區分 ISI 通道損耗還是時鐘抖動。',
    channel: 'Keysight Labs / Rohde & Schwarz / Samtec',
    videoQuery: 'eye diagram jitter ISI S-parameters S21 S11 explained',
    socraticHint: '如果輸入重複的 1010 波形眼圖很開，但一換成隨機 PRBS31 眼圖就閉合，主因偏向通道 ISI 還是電源隨機雜訊？'
  },

  // Group 4: PI 電源完整性
  L21: {
    visual: 'pdn_curve',
    analogy: 'PDN 就像一場分頻接力供水：當晶片在幾奈秒內突然搶大電流，遠方水庫（VRM）根本來不及反應，必須靠中繼水塔（Bulk）、門口水桶（板級 MLCC）到晶片腳邊水杯（封裝/Die 電容）無縫接力，讓全頻段阻抗都壓在目標線下。',
    keyTakeaway: 'Ztarget = ΔV / ΔI 是全頻段上限；量測毫歐級 PDN 必須用 2-Port Shunt-Through VNA 法。',
    channel: 'Eric Bogatin / Steve Sandler / Picotest',
    videoQuery: 'PDN power integrity target impedance shunt through VNA explained',
    socraticHint: '當晶片核心電壓從 3.3V 降到 0.8V、瞬態電流卻翻倍時，為什麼 PDN 目標阻抗會瞬間嚴苛將近 8 倍？'
  },
  L22: {
    visual: 'pdn_curve',
    analogy: '混用一大一小兩顆超低 ESR 電容，就像把一隻大彈簧（大電容高頻呈感性）跟一顆小水球（小電容容性）並聯——在交界頻率兩者互踢皮球，反而震出一個超高的阻抗山峰（反共振峰）！',
    keyTakeaway: '優先降低每顆電容的安裝迴路電感（短寬引出＋雙 Via），並用模擬控制反共振峰而非盲目亂加電容。',
    channel: 'Eric Bogatin / Keysight / Phil\'s Lab',
    videoQuery: 'decoupling capacitor anti-resonance mounting inductance PCB',
    socraticHint: '兩顆不同容值電容並聯在 15 MHz 出現反共振尖峰，為什麼「改用多顆相同容值」或「適度增加阻尼 ESR」能把山峰壓平？'
  },
  L23: {
    visual: 'power_seq',
    analogy: '多電源軌 SoC 上電就像飛機起飛前檢查表：必須照順序一項一項啟動（例如先核心再 I/O），全部穩壓且時鐘起振後才放開煞車（Reset#）。順序亂了或快速重開機殘壓沒放乾淨，晶片內部就可能鎖死（Latch-up）。',
    keyTakeaway: '必測冷開機、正常關機與「快速斷電重啟（Brownout）」最差角落，確認單調上升與 Reset 釋放時機。',
    channel: 'TI / Analog Devices',
    videoQuery: 'power supply sequencing PGOOD monotonic ramp brownout SoC',
    socraticHint: '為什麼板子靜置一分鐘再開機都正常，但拔掉電源 0.5 秒馬上插回去就常常開不了機？你會先抓哪幾條波形？'
  },
  L24: {
    visual: 'pcb_return',
    analogy: 'PCB 銅箔不是零電阻超導體！當 BGA 下方打滿密密麻麻的過孔，電源平面就像被挖滿洞的瑞士起司，大電流被迫擠過窄橋（Necking），不只電壓掉一大截（IR Drop），窄橋還會發燙讓電阻更高。',
    keyTakeaway: '1 oz 銅約 0.5 mΩ/方；大電流低壓軌善用差分 Remote Sense 並以四線 Kelvin 法搭配熱像查壓降。',
    channel: 'Altium Academy / Robert Feranec',
    videoQuery: 'PCB IR drop power plane necking Swiss cheese Kelvin measurement',
    socraticHint: '負載端量到 0.94V（目標 1.00V），但 VRM 輸出電容處量到 1.00V，請問這是 VRM 不準還是 PCB 壓降？如何修正？'
  },
  L25: {
    visual: 'scope_probe',
    analogy: '做電源驗證就像幫選手做體檢：不能只在冷氣房散步量心跳（室溫空載），必須在酷暑衝刺跑（高溫滿載跳載）下用精準儀器（短地彈簧、定好頻寬）量出最差數值，確認離紅線還有安全餘量。',
    keyTakeaway: '相關不等於因果！證明電源是當機根因，必須放大時間軸找先後順序並做受控反證實驗。',
    channel: 'Keysight / Rohde & Schwarz / Picotest',
    videoQuery: 'power rail ripple noise measurement oscilloscope probe tip and barrel',
    socraticHint: '為什麼測電源紋波常會看到「20 MHz 頻寬限制」與「全頻寬」兩種量法？各自想抓什麼問題？'
  },

  // Group 5: PCB Layout / DFM
  L26: {
    visual: 'stackup_imp',
    analogy: 'PCB 設計就像蓋大樓：先定好承重牆與樓層結構（Stackup），再決定電梯與機房位置（Placement），最後才拉水管電線（Routing）。如果一開始把機房擺錯樓層，後面管線再怎麼繞都救不了！',
    keyTakeaway: '四層板優先確保高速訊號緊鄰完整 GND 參考平面（如 Sig-GND-GND-Sig）；Placement 決定 70% 成敗。',
    channel: 'Robert Feranec / Rick Hartley / Phil\'s Lab',
    videoQuery: '4 layer PCB stackup Sig GND GND Sig placement rules Robert Feranec',
    socraticHint: '同樣是四層板，為什麼現代高速設計越來越推崇 Sig / GND / GND / Sig，而不是傳統的 Sig / GND / PWR / Sig？'
  },
  L27: {
    visual: 'pcb_return',
    analogy: '高頻訊號換層就像火車換高架橋：訊號從這根柱子（Signal Via）跳到下一層，底下的影子（回流電流）也必須緊鄰一根專屬電梯（GND Stitching Via）跟著換層；如果旁邊沒電梯，影子被迫繞全城一大圈就會變成巨型 EMI 天線！',
    keyTakeaway: '高速換層必配緊鄰 GND Stitching Via；別亂切地平面，改用「分區擺位」隔離類比與數位回流。',
    channel: 'Rick Hartley / Robert Feranec / Eric Bogatin',
    videoQuery: 'PCB return path ground stitching via plane split via stub explained',
    socraticHint: '如果高速訊號是從參考「GND 層」換到參考「3.3V 電源層」，旁邊不能直接打短接過孔，應該放什麼元件幫高頻回流過橋？'
  },
  L28: {
    visual: 'tline_wave',
    analogy: '等長繞線不是為了把電路板畫得像迷宮藝術品，真正的目標是「同時到達（等延遲）」！外層跟內層車速不同、IC 封裝裡面的小路長短也不同，而且蛇形繞太擠訊號還會直接跨欄抄近路。',
    keyTakeaway: '蛇形間距常需 ≥ 3W 避免自耦合；高速介面要做「Delay Matching（含封裝與層速差）」而非盲目全板等長。',
    channel: 'Robert Feranec / Altium Academy',
    videoQuery: 'PCB length matching delay tuning serpentine crosstalk explained',
    socraticHint: '一條走外層 50 mm、另一條走內層 50 mm，哪一條訊號會先到達終點？為什麼？'
  },
  L29: {
    visual: 'circuit_thevenin',
    analogy: 'Datasheet 裡的 Absolute Maximum Ratings 就像橋樑的「壓垮極限重量」，絕不是每天通車的安全載重！工程選型一定要留降額（Derating）空間，換替代料時也不能只看外包裝數字相同。',
    keyTakeaway: '依 Recommended Operating Conditions 設計並做電壓/功率/溫度降額；Second Source 必跑完整電氣與角落驗證。',
    channel: 'Phil\'s Lab / EEVblog',
    videoQuery: 'schematic design review checklist component derating second source',
    socraticHint: '在 5V 電源上如果遇到 1V 瞬態過衝，為何選 6.3V MLCC 風險極高，實務常會至少選 10V 或 16V？'
  },
  L30: {
    visual: 'bringup_flow',
    analogy: '軟體 DRC 通過就像 Word 拼字檢查沒有紅線——它只保證沒有錯別字（幾何間距合格），但完全不知道你文章邏輯寫反了（腳位接錯、極性畫反、外殼裝不進去）！',
    keyTakeaway: '出板前必做獨立 Gerber 檢視、3D 機構檢查、極性/1腳標示、DFM/DFA（如 BGA VIPPO 塞孔）與測試點覆蓋。',
    channel: 'Robert Feranec / KiCad / Phil\'s Lab',
    videoQuery: 'PCB DFM DFA DFT Gerber review checklist before manufacturing',
    socraticHint: '如果在細間距 BGA 焊盤上直接打過孔（Via-in-pad）卻沒通知板廠做樹脂塞孔蓋帽，SMT 回流焊時會發生什麼災難？'
  },

  // Group 6: 高速介面與儲存
  L31: {
    visual: 'eye_diagram',
    analogy: 'USB Type-C 就像一個「通用標準插座外型」，但牆壁後面到底接了普通電線（USB 2.0）、光纖（USB4）還是快充變壓器（USB PD），全看裡面的晶片實作；而 CC1/CC2 就是插上去第一秒先握手談條件的翻譯官。',
    keyTakeaway: 'Type-C 除錯先查 CC 電壓、VBUS、Reset 與時鐘；高速差分線務必選超低容值（<0.5 pF）ESD 元件。',
    channel: 'TI / Phil\'s Lab / Altium',
    videoQuery: 'USB Type-C CC pin hardware design 90 ohm differential PCB layout',
    socraticHint: '為什麼 Type-C 裝置插正面能開機、反面插卻完全沒反應？你會立刻先查 CC1/CC2 還是高速 Mux？'
  },
  L32: {
    visual: 'pcie_ltssm',
    analogy: 'PCIe 連線（LTSSM）就像兩個飛行員建立高速通訊：先確認對方在線上（Detect）、互打招呼對齊節拍（Polling）、確認開幾條跑道（Config），進 L0 後如果覺得聽不清楚就切進 Recovery 重新調整等化器降速保穩。',
    keyTakeaway: 'PCIe 降速查 LTSSM 狀態、RefClk、PERST#、TX AC 耦合電容焊盤挖空與晶片內建 Rx Eye Margining。',
    channel: 'Robert Feranec / Keysight / MindShare',
    videoQuery: 'PCIe LTSSM link training equalization PCB layout AC coupling',
    socraticHint: '如果 PCIe 卡一直停在 Detect 狀態根本偵測不到對方，最該檢查發射端的哪一顆被動元件與接腳？'
  },
  L33: {
    visual: 'timing_cdc',
    analogy: 'DDR 高速跑起來如果只靠遠方的統一大時鐘，延遲早就亂套了！所以它改讓每一組 8-bit 資料（DQ）自己帶一位貼身隨行鼓手（DQS）一起出發（源同步），開機時再自動跑一次熱身校準（Training）抓出最準的取樣中心。',
    keyTakeaway: 'DDR 不是全板等長！DQ/DM 相對同 Byte DQS 嚴格組內等長，CA/CLK 採 Fly-by 並靠 Write Leveling 補償。',
    channel: 'Robert Feranec / Altium Academy / Micron',
    videoQuery: 'DDR4 PCB layout routing fly-by DQ DQS write leveling training',
    socraticHint: '為什麼 DDR4 的命令位址線改用菊花鏈（Fly-by）而不是傳統 T 型分支？這對每顆記憶體收到訊號的時間有什麼影響？'
  },
  L34: {
    visual: 'emi_cm_dm',
    analogy: '乙太網路變壓器（Magnetics）就像兩棟大樓之間的「懸空防雷隔離橋」：資料透過磁場跳過空隙傳過去，但兩邊的電位與雷擊高壓被徹底切斷（1.5 kV 隔離），所以變壓器正下方嚴禁鋪銅把隔離橋短路了！',
    keyTakeaway: 'Ethernet Link Down 由底往上查：供電/25MHz/Reset → MDIO 讀 PHY ID → Strap → Magnetics 與 100 Ω MDI。',
    channel: 'Phil\'s Lab / Robert Feranec / TI',
    videoQuery: 'Ethernet PHY magnetics PCB layout RGMII MDIO Bob Smith termination',
    socraticHint: '如果千兆乙太網路永遠只能連上 100M、上不了 1000M，實體層最常見要檢查哪兩件事？'
  },
  L35: {
    visual: 'serial_bus',
    analogy: 'Raw NAND Flash 就像一本只能「整章撕掉重寫（Erase by Block）」、但可以「逐頁寫字（Program by Page）」的筆記本，寫久了偶爾會字跡模糊，必須靠主控幫它配錯字校正（ECC）與標記壞掉的章節。',
    keyTakeaway: '區分 ECC 顆粒老化與介面 SI 錯位：降頻比對、讀 ECC Status 暫存器並做已知良品交叉驗證。',
    channel: 'Micron / Kioxia / EEVblog',
    videoQuery: 'NAND Flash block page ECC bad block ONFI SPI NAND explained',
    socraticHint: '為什麼對 NAND Flash 只修改 1 個 byte 的檔案，底層常常被迫要搬移整個 Block 才能完成擦寫？'
  },

  // Group 7: EMI / EMC
  L36: {
    visual: 'emi_cm_dm',
    analogy: '任何 EMI 干擾都像「噪音三要素」：吵鬧的喇叭（Source，如時鐘/SW Node）→ 傳聲筒（Path，寄生電容/線纜）→ 怕吵的鄰居（Victim/天線）。修 EMI 最有效永遠是關小喇叭或切斷傳聲筒，不是最後才瘋狂貼隔音棉！',
    keyTakeaway: '高 dv/dt 走寄生電容耦合，高 di/dt 走互感磁場耦合；先找干擾源頻點與主導耦合路徑再動手。',
    channel: 'Eric Bogatin / Kenneth Wyatt / Rohde & Schwarz',
    videoQuery: 'EMI EMC basics source coupling path near field probe debugging',
    socraticHint: '在暗室看到 250 MHz、300 MHz、350 MHz 等間距出現整排超標尖峰，最可能是什麼類型的干擾源？'
  },
  L37: {
    visual: 'emi_cm_dm',
    analogy: '差模電流像兩人緊靠著反向跑步，氣流互相抵消很安靜；共模電流像兩人同方向沿著長長的 USB 線往外跑，再繞空氣回到大地——整條線瞬間變成一根超強發射天線，只要幾十微安（µA）就足以讓法規測試爆表！',
    keyTakeaway: '輻射超標 80% 禍首是外接線纜上的共模電流！用電流探棒夾整束線纜定位，並做好差分對稱與連接器 360° 搭接。',
    channel: 'Eric Bogatin / Rohde & Schwarz / Rick Hartley',
    videoQuery: 'common mode vs differential mode EMI current probe cable radiation',
    socraticHint: '為什麼拔掉板上那一條長長的 USB 線之後，暗室輻射瞬間掉了 15 dB，即便真正產生雜訊的晶片還在主板上運作？'
  },
  L38: {
    visual: 'rlc_srf',
    analogy: 'Ferrite Bead（磁珠）不是單純把雜訊擋回去的電感，它在高頻目標區其實像一塊「高頻吸音海綿（電阻 R）」，直接把高頻雜訊吸收轉成微小熱量！但若直流電流太大把磁芯吸飽了，海綿就會失效變回普通銅線。',
    keyTakeaway: '選磁珠必看 DC Bias 電流下的阻抗曲線；DC/DC 輸入加 LC 濾波務必做阻尼避免違反 Middlebrook 準則震盪。',
    channel: 'TI / Murata / Eric Bogatin',
    videoQuery: 'ferrite bead DC bias saturation EMI LC filter Middlebrook damping',
    socraticHint: '為什麼把一顆「100 MHz 600 Ω」磁珠串在大電流電源線上，實測 100 MHz 雜訊卻完全沒衰減？'
  },
  L39: {
    visual: 'pcb_return',
    analogy: '靜電 ESD 像一道 1 奈秒劈下的閃電：TVS 就是門口的避雷針！如果避雷針離門口太遠，或接地線拉得彎彎曲曲（寄生電感大），閃電還沒走到避雷針就產生上百伏特 L·di/dt 尖峰，直接把屋裡的 IC 打爆。',
    keyTakeaway: 'TVS 必須緊貼連接器採直通走線（零 Stub）、多過孔直接下地，並核對 Vclamp 與超低電容規格。',
    channel: 'TI / Littelfuse / Rohde & Schwarz',
    videoQuery: 'ESD protection TVS diode PCB layout Vclamp parasitic inductance',
    socraticHint: '一顆 TVS 的 Vclamp 只有 12V，但 PCB 接地引線電感有 5 nH，當 30 A / 1 ns 的 ESD 脈衝打進來時，光引線就會多出幾伏特尖峰？'
  },
  L40: {
    visual: 'bringup_flow',
    analogy: 'EMC 暗室除錯就像科學辦案：每次只改一個變數，改完有效還要拆掉看它會不會復發（A/B/A 驗證），才不會像同時吃五種藥病好了卻不知道哪一顆有效，量產多花冤枉錢。',
    keyTakeaway: '鎖定最壞模式與線纜擺位、堅持單變因 A/B/A 驗證、目標留 ≥6 dB 裕度並回測 SI 與功能副作用。',
    channel: 'Kenneth Wyatt / Rohde & Schwarz / EEVblog',
    videoQuery: 'EMC pre-compliance testing debugging workflow A/B/A margin',
    socraticHint: '為什麼實務上不會把過關目標設在「低於限值 0.5 dB」，而常要求至少留 6 dB 裕度？'
  },

  // Group 8: 量測、驗證與 Debug
  L41: {
    visual: 'scope_probe',
    analogy: '示波器探棒那條長長的鱷魚夾地線，在高頻下根本是一根「150 nH 的天線線圈」！你以為板子電源震盪得超慘，其實換成 1 公分短地彈簧一量，波形立刻變乾淨——永遠先確認自己沒被探棒騙了。',
    keyTakeaway: '量高速/紋波必用短地彈簧、選 3–5 倍頻寬（tr ≈ 0.35/BW）、禁剪示波器地腳浮接量高壓（改用差動探棒）。',
    channel: 'Keysight Labs / Tektronix / EEVblog',
    videoQuery: 'oscilloscope probe ground spring bandwidth rise time loading explained',
    socraticHint: '把 10X 探棒切到 1X 檔位去量 20 MHz 時鐘，為什麼振幅會掉一大半、波形變成圓滾滾的正弦波？'
  },
  L42: {
    visual: 'reflection_bounce',
    analogy: 'TDR 就像對山谷大喊一聲聽回音：回音多久回來除以二，乘上波速就知道障礙物在幾公分處；VNA 則是從低音到高音掃描整段頻率，精準畫出通道每一點損耗多少（S21）與反射多少（S11）。',
    keyTakeaway: 'TDR 距離 = vp·Δt / 2；VNA 量測前必做 SOLT/TRL 校正至參考平面，並妥善驗證去嵌入結果。',
    channel: 'Keysight / Rohde & Schwarz / w2aew',
    videoQuery: 'TDR VNA S-parameters SOLT calibration de-embedding explained',
    socraticHint: 'TDR 脈衝上升時間越快（例如 20 ps vs 200 ps），對我們辨識兩個緊鄰過孔的能力有什麼幫助？'
  },
  L43: {
    visual: 'bringup_flow',
    analogy: '新板首次上電就像幫剛出廠的新引擎發動：絕不是直接踩滿油門！一定先目視檢查有沒有裝反螺絲、量機油通路有沒有卡死（無電量阻值），再設低速限流慢慢點火，確認所有儀表電壓跟溫度正常才跑韌體。',
    keyTakeaway: '嚴守 Bring-up 五步 SOP：無電目視短路 → 限流上電 → 各 Rail 時序 → Clock/Reset/Strap → 韌體週邊，全程寫 Log。',
    channel: 'Phil\'s Lab / Robert Feranec / EEVblog',
    videoQuery: 'PCB board bring up procedure current limit power rails debugging',
    socraticHint: '首次限流上電發現 3.3V 電源軌被拉到 0.2V 且直接撞上限流，你的下一個動作應該是調高電流還是斷電做什麼？'
  },
  L44: {
    visual: 'bringup_flow',
    analogy: '高手 Debug 就像醫生診斷：先穩定重現症狀，再做「二分法排除」（換板、換電源、換韌體的 A-B-A 交叉比對），把範圍一次砍一半。亂換一堆零件剛好修好叫「運氣（Workaround）」，能自由開關故障才叫找到 Root Cause！',
    keyTakeaway: '建立可重現步驟 → 列出互斥假設 → 單變因反證實驗 → 驗證修正後的長期裕度與回歸。',
    channel: 'EEVblog / Robert Feranec / Ben Eater',
    videoQuery: 'hardware debugging root cause analysis A-B-A swap methodology',
    socraticHint: '當問題「跑 10 小時才偶發一次」很難抓，工程上你可以如何調整溫度、電壓或負載來加速重現？'
  },
  L45: {
    visual: 'bringup_flow',
    analogy: '一份好驗證報告就像航空黑盒子：不只寫「PASS」，而是把測試條件、儀器設定、原始截圖、規格紅線與安全裕度交代得清清楚楚，讓任何同事或外商主管 90 秒就能完全信任你的結論。',
    keyTakeaway: '報告必含可追溯規格與裕度；英文口述嚴守 Symptom → Isolation/Evidence → Root Cause → Regression。',
    channel: 'TI / Keysight',
    videoQuery: 'hardware DVT EVT PVT validation test plan engineering report',
    socraticHint: '試著不看稿，用 4 句英文講出你過去遇過最難忘的一個硬體除錯案例（現象、證據、根因、結果）。'
  },

  // Group 9: IC Design / ASIC
  L46: {
    visual: 'asic_flow',
    analogy: 'CMOS 動態功耗 αCV²f 就像不停幫無數個小氣球充氣放氣：電壓 V 是氣壓，氣壓減半，耗能直接變四分之一！但氣壓太低充氣變慢（Delay 變長），所以 ASIC 流程要在各個 PVT 極端角落反覆驗證速度與功耗平衡。',
    keyTakeaway: '動態功耗 ∝ V²；掌握 RTL → Synthesis → STA → APR → Signoff 全流程與 FPGA/ASIC 的 PPA 取捨。',
    channel: 'Asianometry / Nandland / Onur Mutlu',
    videoQuery: 'ASIC design flow RTL to GDSII CMOS dynamic power PVT corners',
    socraticHint: '為什麼晶片驗證時，檢查最慢速度（Setup）要看 SS/低壓/高溫角落，而檢查最快穿透（Hold）要看 FF/高壓/低溫角落？'
  },
  L47: {
    visual: 'fsm_clock',
    analogy: '寫 Verilog 不是寫軟體腳本，你是在「用文字畫電路圖」！組合區塊如果漏寫 else，工具只好放一顆 Latch 幫你記住舊值；時序區塊用 `<=`（非阻塞），就像全體士兵聽到哨聲同時看舊位置、一起跨出下一步不會互撞。',
    keyTakeaway: '組合邏輯用 always_comb / = 並補齊預設值防 Latch；時序邏輯一律用 always_ff / <=。',
    channel: 'Nandland / DigiKey',
    videoQuery: 'Verilog blocking vs nonblocking latch inference synthesizable RTL',
    socraticHint: '在 `always @(posedge clk)` 裡寫 `b = a; c = b;` 跟寫 `b <= a; c <= b;`，最後合成出來的 Flip-Flop 數量差了幾顆？'
  },
  L48: {
    visual: 'sta_path',
    analogy: 'STA（靜態時序分析）就像接力賽裁判拿碼表算每一棒：Setup 檢查「下一棒來不來得及在哨聲前接到棒子（Slack ≥ 0）」；Hold 檢查「上一棒有沒有太快把棒子抽走讓這棒滑手」。絕不能偷改裁判規則（亂設 false path）作弊！',
    keyTakeaway: 'Setup Slack = Required − Arrival；負值靠拆 Pipeline / 減組合深度解，Hold 靠插 Delay 解。',
    channel: 'VLSI Academy / Intel FPGA / AMD',
    videoQuery: 'Static Timing Analysis STA setup hold slack SDC constraints explained',
    socraticHint: '如果某條關鍵路徑 Setup Slack = −0.4 ns，為什麼在中間切一刀多加一級 Flip-Flop（Pipeline）常常立刻變正？代價是什麼？'
  },
  L49: {
    visual: 'asic_flow',
    analogy: 'Verification 就像幫晶片請一群超嚴格的自動化魔鬼測試員：Scoreboard 負責拿標準答案逐筆對帳，Assertion 負責在介面旁邊盯哨抓違規，光看 Code Coverage 100% 並不夠，因為規格漏寫的功能根本不會出現在程式碼裡！',
    keyTakeaway: '結合 Self-checking Testbench、Scoreboard、Assertion 與 Functional Coverage；DFT 測製造缺陷不取代功能驗證。',
    channel: 'Verification Academy / Nandland',
    videoQuery: 'digital verification testbench scoreboard assertions code vs functional coverage',
    socraticHint: '假設你的 UART 程式碼忘了實作錯誤停止位偵測，但寫出來的每一行都被測過（Code Coverage 100%），為什麼還是會有漏網 Bug？'
  },
  L50: {
    visual: 'asic_flow',
    analogy: 'APR 實體設計就像晶片城市規劃：畫分區（Floorplan）、蓋大樓（Placement）、鋪設讓全城同時聽到鐘聲的精準時鐘網（CTS）、拉立體道路（Routing），回片後再由 Post-Silicon 驗證工程師帶上示波器幫晶片做實車路測！',
    keyTakeaway: '硬體 RD 跨 IC Design House 的最強跳板：把板級 SI/PI、Bring-up、RCA 與系統觀點結合晶片驗證/RTL 能力。',
    channel: 'VLSI Academy / Asianometry',
    videoQuery: 'VLSI physical design APR CTS signoff post silicon validation explained',
    socraticHint: '矽後驗證發現新晶片在測試板上偶發當機，你如何設計步驟快速證明是「測試板電源/SI 問題」還是「晶片本身 Bug」？'
  },

  // Group 10: FPGA 與工程程式
  F01: {
    visual: 'asic_flow',
    analogy: 'FPGA 就像一塊裝滿超多微型樂高查表（LUT）、記憶積木（FF）與可程式立體高架橋的魔法矽片：不用花上千萬開光罩就能即時燒錄成任何客製數位電路，但腳位設定（XDC）一定要照官方地圖核對清楚。',
    keyTakeaway: 'LUT 實現組合邏輯，FF 儲存時序狀態；Vivado 走 RTL → Synth → Impl (Place & Route) → Bitstream。',
    channel: 'Nandland / Digilent / DigiKey',
    videoQuery: 'FPGA architecture LUT flip flop Vivado Basys 3 workflow tutorial',
    socraticHint: '為什麼寫完 Verilog 按下 Generate Bitstream，Vivado 要花比較多時間在 Implementation（擺位繞線）階段？'
  },
  F02: {
    visual: 'digital_logic',
    analogy: 'Verilog 的位寬就像水桶容量：兩個 8-bit 數相加如果忘記留第 9 個 bit 裝進位，溢出來的水就會憑空消失；而且只要運算式混進一個無號數，工具會偷偷把負數當超大無號數來算！',
    keyTakeaway: '永遠明確對齊位寬與 signed/unsigned；組合 always 必賦預設值避免推導 Latch。',
    channel: 'Nandland / FPGA4student',
    videoQuery: 'Verilog wire reg signed unsigned ALU latch inference tutorial',
    socraticHint: '8-bit 有號數 `8\'sd100 + 8\'sd50` 的結果如果還是存進 8-bit 有號數，為什麼會突然變成負數？'
  },
  F03: {
    visual: 'fsm_clock',
    analogy: '在 FPGA 裡產生慢速動作，要讓大家聽同一個 100 MHz 主指揮棒，只在數到第 5000 萬拍時舉一次牌（Clock Enable），絕不要自己拿計數器亂敲一個副指揮棒當新 Clock！',
    keyTakeaway: '優先單一時鐘域＋Clock Enable；100 MHz 週期 = 10 ns，計數 0 到 N−1 共 N 拍防 off-by-one。',
    channel: 'Nandland / ZipCPU',
    videoQuery: 'FPGA clock enable vs divided clock Verilog counter tutorial',
    socraticHint: '如果要用 100 MHz 時鐘精準產生 1 Hz（每秒 1 次）的單週期脈衝，計數器應該從 0 數到多少歸零？'
  },
  F04: {
    visual: 'fsm_clock',
    analogy: '機械按鍵按下時金屬片會在幾毫秒內彈跳數十次，如果直接送進狀態機就像狂按電梯按鈕讓系統發瘋！必須先「2-FF 同步＋計時除彈跳」再進三段式安全 FSM。',
    keyTakeaway: '先畫狀態圖再寫碼；外部按鍵必經同步與除彈跳，並為 FSM 保留安全 default 恢復狀態。',
    channel: 'Nandland / DigiKey',
    videoQuery: 'FPGA finite state machine Verilog button debounce synchronizer',
    socraticHint: '如果交通號誌 FSM 同時用 One-Hot 編碼，遭遇干擾跳進 0000 非法狀態且沒寫 default，接下來會發生什麼事？'
  },
  F05: {
    visual: 'uart_wave',
    analogy: 'PWM 就像快速開關電燈泡來調亮度：開關快到眼睛看不出閃爍，只感受到平均亮度（佔空比 Duty）。調整亮度時要等這一輪數完歸零再換新數值（雙緩衝），燈才不會突然閃一下毛刺。',
    keyTakeaway: 'fPWM = fclk / Period_Count，頻率與解析度互為取捨；更新 Duty 採 Shadow Register 在週期邊界生效。',
    channel: 'Nandland / Phil\'s Lab',
    videoQuery: 'FPGA PWM Verilog counter comparator LED dimming tutorial',
    socraticHint: '100 MHz 時鐘搭配 10-bit（1024 階）計數器，PWM 頻率大約是多少 kHz？如果想降到 1 kHz 怎麼做？'
  },
  F06: {
    visual: 'uart_wave',
    analogy: 'UART 接收端像接發球機：看到起始球（Start Bit 下降緣）立刻等半拍站到正中央，之後每整整一拍接一顆球（共 8 顆資料＋1 顆結束球），站在中心點才能容忍發球機快一點或慢一點！',
    keyTakeaway: '8N1 一幀佔 10 bit time；RX 必先 2-FF 同步再以中心取樣（如 16x Oversampling 第 8 拍）提升容錯。',
    channel: 'Nandland / Ben Eater',
    videoQuery: 'FPGA UART TX RX Verilog implementation oversampling tutorial',
    socraticHint: '100 MHz 時鐘跑 115200 baud，每 bit 約 868 個時鐘；RX 偵測到 Start Bit 下降緣後應該等幾個時鐘取樣 Start Bit 中心？'
  },
  F07: {
    visual: 'serial_bus',
    analogy: '在 FPGA 實作 SPI Master 時，千萬別拿 SCLK 去驅動內部邏輯！把主時鐘當作高速攝影機，SCLK 只是由計數器畫出來的一根普通輸出腳，這樣整個設計乾淨好收斂。',
    keyTakeaway: '全部維持在主時鐘域生成 SCLK 並依 CPOL/CPHA 決定推出與取樣邊緣；先 Loopback 再讀 Flash JEDEC ID。',
    channel: 'Nandland / Digilent',
    videoQuery: 'FPGA SPI master Verilog CPOL CPHA Flash JEDEC ID tutorial',
    socraticHint: 'Mode 0（CPOL=0, CPHA=0）在 CS 拉低後的第一個 SCLK 上升緣，應該做「取樣 MISO」還是「推出新 MOSI」？'
  },
  F08: {
    visual: 'serial_bus',
    analogy: 'FPGA 做 I²C 就像「只能拉繩子、不能推繩子」的拔河比賽：想送 0 就用力拉低（1\'b0），想送 1 必須立刻鬆手放高阻（1\'bz）讓外部上拉電阻彈回高電位，否則跟 Slave 打架會燒腳位！',
    keyTakeaway: '三態驅動 `sda = oe_low ? 1\'b0 : 1\'bz`；實作 START/STOP/ACK/NACK 並加 Clock Stretching 超時保護。',
    channel: 'DigiKey / Nandland',
    videoQuery: 'FPGA I2C master Verilog tri-state open drain pullup testbench',
    socraticHint: '在 Verilog Testbench 模擬 I²C 時，為什麼要在測試平台加上 `pullup(sda);` 才能正確看到邏輯 1？'
  },
  F09: {
    visual: 'rc_transient',
    analogy: 'ADC 就像拿一把刻度固定的尺去量類比身高：12-bit 代表有 4096 格刻度。多量幾次取平均能消除手抖（隨機雜訊），但不能修好「尺本身刻度歪掉或起點偏移（Offset/Gain Error）」！',
    keyTakeaway: 'Artix-7 XADC 輸入限 0–1V（切防超壓燒毀）；平均只降 1/√N 隨機噪聲，不消系統性 Offset/線性度誤差。',
    channel: 'Digilent / TI Precision Labs (ADC)',
    videoQuery: 'Xilinx Artix-7 XADC Vivado tutorial ADC quantization averaging',
    socraticHint: '如果 XADC 滿量程是 1.0 V、12-bit 解析度，1 個 LSB 大約代表幾毫伏（mV）？'
  },
  F10: {
    visual: 'scope_probe',
    analogy: 'ILA 就像把一台迷你邏輯分析儀直接「裝進 FPGA 肚子裡」偷看內部訊號，用內建記憶體錄影再傳回電腦。但它只看得到 0 和 1，看不到晶片外面真實的類比振鈴與電源壓降！',
    keyTakeaway: '觀測時間 = Sample Depth / f_capture；用 mark_debug 保留訊號，並與外部示波器互補除錯。',
    channel: 'AMD Xilinx / Digilent',
    videoQuery: 'Vivado ILA integrated logic analyzer mark_debug FPGA debugging',
    socraticHint: '如果 ILA 捕捉深度設 1024 筆、捕捉時鐘 100 MHz，單次觸發最多能看到多長的時間區間？'
  },
  F11: {
    visual: 'uart_wave',
    analogy: 'VGA 畫面掃描像老式打字機逐行打字：每打完一行可視畫面（640 像素），還得花時間把打字頭推回最左邊（Horizontal Blanking 共 160 拍），這段折返時間一樣要耗掉 Pixel Clock 且 RGB 必須歸零！',
    keyTakeaway: 'Pixel Clock = H_total × V_total × FPS（640×480@60Hz 約 25.175 MHz）；Blanking 期間 RGB 必須輸出黑。',
    channel: 'Ben Eater / Nandland',
    videoQuery: 'FPGA VGA timing controller 640x480 Verilog color bars tutorial',
    socraticHint: '如果在水平或垂直消隱區（Blanking）忘了把 RGB 輸出歸零，實接螢幕時畫面會出現什麼怪現象？'
  },
  F12: {
    visual: 'async_fifo',
    analogy: 'Async FIFO 像餐廳雙向出餐口：廚房（寫時鐘）跟外場（讀時鐘）步調不同，為了避免跨窗口報數字時多根手指同時比劃看錯（亞穩態），雙方約定改用每次只動一根手指的「格雷碼（Gray Code）」溝通位置！',
    keyTakeaway: 'Async FIFO 用 Gray Code 指標＋2-FF 同步防跨時鐘指標撕裂；確認 Full/Empty 與同時讀寫邊界。',
    channel: 'ZipCPU / Nandland / Clifford Cummings',
    videoQuery: 'asynchronous FIFO Gray code pointer CDC Verilog explained',
    socraticHint: '二進位從 0111（7）加一變 1000（8）同時翻轉 4 個 bit；換成 4-bit Gray Code 時，相鄰兩數有幾個 bit 改變？'
  },
  F13: {
    visual: 'bringup_flow',
    analogy: '用 Python 做量測分析就像建一座「全自動實驗室流水線」：把原始 CSV 當作神聖不可修改的證物，讓腳本一鍵算出統計、標記超限並附帶版本號，三個月後重跑結果分毫不差。',
    keyTakeaway: '永不覆蓋 Raw Data！所有自動化腳本必帶單位、規格上限/下限、缺值防護與可重現的單元測試。',
    channel: 'Corey Schafer / Rohde & Schwarz',
    videoQuery: 'Python engineering data analysis CSV hardware test automation',
    socraticHint: '為什麼不建議在 Excel 手動刪除異常列再畫圖，而主張用版本控管的 Python 腳本讀取唯讀 Raw CSV？'
  },
  F14: {
    visual: 'bringup_flow',
    analogy: '自動化測試治具就像半夜幫你值班的機器人：一定要幫它設「鬧鐘（Timeout）」和「緊急斷電開關（try/finally）」，才不會待測板半夜當機就把整台電腦卡死或讓大電流一路燒到天亮。',
    keyTakeaway: 'pyserial / SCPI 自動化必設有限 Timeout、有限 Retry、結構化 Timestamp Log 與異常安全斷電。',
    channel: 'Keysight / Rohde & Schwarz',
    videoQuery: 'Python pyserial PyVISA SCPI instrument automation hardware testing',
    socraticHint: '當半夜燒機測試跑了 800 次在第 801 次失敗，你的 Log 必須存下哪 4 項資訊才不用重燒 800 次？'
  },
  F15: {
    visual: 'sta_path',
    analogy: 'SystemVerilog 是 Verilog 的安全升級版：`always_comb` 與 `always_ff` 像編譯器內建的即時糾察隊，少寫分支立刻報錯；SVA Assertion 則像全天候巡邏警衛，一抓到協定違規當場按警鈴！',
    keyTakeaway: '善用 logic、always_comb、always_ff 避開傳統陷阱；Assertion 抓局部時序違規，Scoreboard 核端到端資料。',
    channel: 'Verification Academy / Nandland',
    videoQuery: 'SystemVerilog always_ff always_comb SVA assertions tutorial',
    socraticHint: '同樣寫一段組合邏輯漏掉 else 分支，`always @(*)` 與 `always_comb` 在工具編譯檢查上有什麼差別？'
  },
  F16: {
    visual: 'digital_logic',
    analogy: 'MMIO 暫存器就像硬體暴露給 C 語言的「實體按鈕面板」：加上 `volatile` 是告訴編譯器「每次都要親自走到面板前看，不准偷懶記舊值」；遇到 W1C 狀態燈號，想熄哪顆就只對那顆寫 1，千萬別用 `|=` 把別人的燈全按熄！',
    keyTakeaway: '硬體暫存器必加 volatile（但不保證多執行緒原子性）；W1C 直接寫遮罩 `REG = MASK` 切忌 `|=`。',
    channel: 'Jacob Sorber / Low Level Learning / Phil\'s Lab',
    videoQuery: 'embedded C volatile MMIO register bitmask W1C explained',
    socraticHint: '假設中斷暫存器目前同時亮著 Bit 0 和 Bit 2（值 0x05），如果你寫 `REG |= (1<<0)` 想只清 Bit 0，實際寫回去的值是多少？會發生什麼事？'
  },
  F17: {
    visual: 'asic_flow',
    analogy: '用 Tcl 腳本建置 Vivado 就像用「精準食譜」做菜而不是每次憑手感點 GUI：不管換哪台電腦、哪位同事，跑同一份 Tcl + Git 版本就能做出 100% 一模一樣的 Bitstream 與時序報表。',
    keyTakeaway: 'Tcl Non-Project/Project 批次建置搭配 Git 版控，實現可重現建置與自動 Timing 稽核。',
    channel: 'AMD Xilinx / ZipCPU',
    videoQuery: 'Vivado Tcl scripting non-project mode reproducible FPGA build',
    socraticHint: '如果只把原始碼（RTL）、約束（XDC）與 `build.tcl` 放進 Git，跟把整個 Vivado 工程資料夾放進去相比，優點是什麼？'
  },
  F18: {
    visual: 'digital_logic',
    analogy: 'VHDL 像一位極度講究規矩的德國工程師：介面（Entity）跟實作（Architecture）分開寫，型別對不上絕不放行；`variable`（:=）在房間內立刻生效，`signal`（<=）要等這一拍結束才統一翻牌。',
    keyTakeaway: '能無痛閱讀原廠 VHDL IP 與對照移植 Verilog；分清 signal（<=）與 variable（:=）更新語意。',
    channel: 'VHDLwhiz / Nandland',
    videoQuery: 'VHDL entity architecture signal vs variable explained',
    socraticHint: '如果一段 VHDL process 中先對一個 variable 賦值再立刻讀取它，讀到的是剛寫的新值還是上一拍的舊值？'
  },
  F19: {
    visual: 'asic_flow',
    analogy: 'RISC-V（ISA）就像「通用汽車駕照與交通規則」，而 Microarchitecture 是你用這套規則造出來的車——可以是省油小車（單週期），也可以是超跑（多級管線亂序執行），軟體不用重寫就能開！',
    keyTakeaway: '分清 ISA（軟體可見契約）與 Microarchitecture（硬體實作）；理解 Datapath、Memory Map、Bus 與中斷。',
    channel: 'Ben Eater / Computerphile / Onur Mutlu',
    videoQuery: 'RISC-V ISA vs microarchitecture SoC datapath pipeline explained',
    socraticHint: '為什麼兩顆同樣跑 RV32I 指令集的處理器，在相同時脈下執行同一支 C 程式，效能和面積卻可能差 5 倍？'
  },
  F20: {
    visual: 'sta_path',
    analogy: '把各個獨立模組整合成系統，就像讓吉他、鼓手、主唱同台演出：每個人單獨練得再好，上台還要對節拍（Clock/CDC）、留緩衝（FIFO）、確認完全沒搶拍（WNS/WHS ≥ 0），再拿出完整錄音與檢驗報告才算過關！',
    keyTakeaway: 'Timing Closure 必同時滿足 WNS ≥ 0、WHS ≥ 0、完整約束與 CDC 零違規；用數據與 RCA 證明作品水準。',
    channel: 'Nandland / ZipCPU / AMD Xilinx',
    videoQuery: 'FPGA timing closure WNS WHS CDC system integration portfolio',
    socraticHint: '面試官問「你的 FPGA 作品怎麼證明高溫高壓下不會偶發掉資料」，除了實板跑通，你還能拿出哪 3 份工程證據？'
  }
};
