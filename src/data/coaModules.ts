import { CoaModuleMeta } from '../types/course';

export const COA_MODULES: CoaModuleMeta[] = [
  {
    id: 'overview',
    code: 'CH01',
    title: '计算机系统概述',
    shortTitle: '系统全景',
    weightLabel: '约 2-4 分',
    accent: '#38bdf8',
    cameraPos: [13.5, 10.5, 16.5],
    cameraTarget: [0, 0.2, 0],
    tagline: '建立整机空间直觉：五大部件如何协同跑通一条程序',
    summary:
      '复习计组最怕“只见树木不见森林”。本章以一台可爆炸拆解的 3D 冯·诺依曼主板建立全局坐标：CPU（运算器 + 控制器）、主存/Cache、I/O 与三色系统总线，并把主频、CPI、IPC、MIPS 与执行时间连成动态公式。',
    sections: [
      {
        title: '冯·诺依曼机五大核心特征',
        points: [
          '存储程序：指令与数据以同等地位存于主存，按地址访问',
          '由运算器、控制器、存储器、输入设备、输出设备五大部件组成',
          '指令与数据均用二进制表示；指令由操作码(OP)和地址码(A)构成',
          '早期以运算器为中心；现代计算机以存储器为中心（DMA 可绕过 CPU 直连主存）',
        ],
      },
      {
        title: '机器字长 vs 指令字长 vs 存储字长',
        points: [
          '机器字长：CPU 一次能处理的整数二进制位数（通常等于 ALU/通用寄存器宽度）',
          '存储字长：一个存储单元（存储字）的二进制位数（MAR 位数决定寻址个数，MDR 位数 = 存储字长）',
          '指令字长：一条指令包含的二进制位数，可等于或为存储字长的整数倍',
        ],
      },
      {
        title: 'CPU 性能评估核心链路',
        points: [
          '提升主频不一定等比加快程序，若访存瓶颈严重导致 CPI 飙升，实际耗时可能不降反升',
          'CPI = 执行一条指令平均需要的时钟周期数（不同指令加权平均）',
          '基准程序（Benchmark）与 Amdahl 定律：优化比例越小，加速上限越低',
        ],
      },
    ],
    formulas: [
      { label: 'CPU 执行时间', expr: 'T = (IC × CPI) / f = IC × CPI × T_clk', note: 'IC=指令条数，f=主频' },
      { label: 'MIPS', expr: 'MIPS = f / (CPI × 10⁶)', note: '单位：每秒百万条指令' },
      { label: 'MFLOPS', expr: '浮点操作次数 / (执行时间 × 10⁶)', note: '衡量科学计算性能' },
    ],
    pitfalls: [
      {
        title: '主频单位与存储容量单位混淆',
        detail: '速率/频率用十进制（1GHz = 10⁹ Hz，1MIPS = 10⁶ IPS），存储容量通常用二进制（1GB = 2³⁰ B）。',
        level: 'high',
      },
      {
        title: 'MAR 位数 ≠ 主存字节数直接取 log',
        detail: '若按字编址（如 4B/字），MAR 位数取决于存储字个数而非字节数！',
        level: 'high',
      },
      {
        title: 'CPI 必须按指令占比加权平均',
        detail: '不可直接对各类指令 CPI 求算术平均，正确做法：∑(占比_i × CPI_i)。',
        level: 'medium',
      },
    ],
    bridges: [
      { target: 'cpu', label: '深入 CPU 内部', reason: '看看 CU/ALU/寄存器如何实现取指与执行' },
      { target: 'memory', label: '查看存储层次', reason: '理解为什么 CPU 越快越依赖 Cache' },
      { target: 'story', label: '★ 一条语句的一生', reason: '直接用整机串联全部 7 章' },
    ],
    defaultLabHint: '拖动主频与 CPI 滑块，观察 3D 主板时钟脉冲速度与执行时间实时联动。',
  },
  {
    id: 'alu',
    code: 'CH02',
    title: '数据的表示与运算',
    shortTitle: '运算与编码',
    weightLabel: '约 6-10 分',
    accent: '#34d399',
    cameraPos: [0, 8.8, 22.0],
    cameraTarget: [0, 0.4, 0],
    tagline: '看懂 0 和 1 的物理灵魂：补码加减、溢出灯与 IEEE 754 位域',
    summary:
      '408 计算与选择题的高频失分重灾区。本模块把 8 位补码全加器进位链、标志位灯 (OF/SF/ZF/CF)、IEEE 754 32 位悬浮比特积木以及 Booth 一位乘法全部 3D 化，所见即所得。',
    sections: [
      {
        title: '补码加减与四大标志位（重中之重）',
        points: [
          '加减统一用加法器实现：[A - B]补 = [A]补 + [-B]补（将 B 各位取反末位加 1）',
          'OF（有符号溢出）：OF = C_n ⊕ C_{n-1}；双符号位下 01 正溢、10 负溢',
          'CF（无符号进位/借位）：加法 CF = C_out；减法 CF = C_out ⊕ 1（无符号 A<B 时为 1）',
          'SF 取结果最高位（仅对有符号数有意义）；ZF 在结果全 0 时为 1',
        ],
      },
      {
        title: 'IEEE 754 单精度浮点数（32 位）',
        points: [
          '结构：1 位符号 S | 8 位移码阶码 E (偏置 127) | 23 位尾数 M (隐藏整数位 1)',
          'E ∈ [1, 254] 为规格化数：(-1)^S × (1.M) × 2^(E - 127)',
          'E = 0, M ≠ 0 为非规格化数：指数固定为 -126（不是 -127！），无隐藏位 1',
          'E = 255, M = 0 为 ±∞；E = 255, M ≠ 0 为 NaN',
        ],
      },
      {
        title: '定点数乘法与类型转换坑点',
        points: [
          'Booth 补码一位乘：看 (最低位 Q₀, 附加位 Q₋₁)，01 加 [X]补，10 加 [-X]补，00/11 不变，随后算术右移',
          '无符号与有符号运算共享同一个 ALU 加法器，硬件只置标志位，由指令/程序员解释',
          'int(32位) → float(32位)：不会溢出但可能损失低位精度（尾数仅 24 位含隐藏位）',
        ],
      },
    ],
    formulas: [
      { label: '8位补码范围', expr: '-128 ~ +127 (即 -2⁷ ~ 2⁷-1)', note: '1000 0000 表示 -128' },
      { label: 'OF 溢出判据', expr: 'OF = C_n ⊕ C_{n-1}', note: '等同于双符号位 S1⊕S2' },
      { label: 'CF 减法借位', expr: 'CF = C_out ⊕ Sub', note: 'Sub=0加，Sub=1减' },
      { label: 'IEEE 754 值', expr: '(-1)^S × 1.M × 2^(E-127)', note: '规格化单精度' },
    ],
    pitfalls: [
      {
        title: '非规格化数真指数是 -126 而不是 -127！',
        detail: '最小正规格化数是 2^-126，最大非规格化数是 (1-2^-23)×2^-126，两者平滑衔接。',
        level: 'high',
      },
      {
        title: 'C 语言 short/int 转 unsigned 补码位不变',
        detail: '短→长：有符号做符号扩展，无符号做零扩展；同字长强转只改解释方式不改位模式。',
        level: 'high',
      },
      {
        title: '浮点数加减对阶原则：小阶向大阶看齐',
        detail: '右规会丢精度需舍入（就近舍入偶数优先）；左规不溢出但可能下溢变非规格化或 0。',
        level: 'medium',
      },
      {
        title: '补码右移是算术右移（补符号位）',
        detail: '负数补码右移 1 位是向下取整（如 -3 >> 1 = -2），并非直接向零截断！',
        level: 'medium',
      },
    ],
    bridges: [
      { target: 'cpu', label: '在数据通路中使用 ALU', reason: '看 Y/ALU/Z 与 PSW 标志位如何在指令中联动' },
      { target: 'instruction', label: '大小端与字节序', reason: '看 32 位整数如何按字节落入主存' },
    ],
    defaultLabHint: '切换「补码加减」「IEEE 754」「Booth 乘」，尝试点击 3D 比特积木翻转位值！',
  },
  {
    id: 'memory',
    code: 'CH03',
    title: '存储系统',
    shortTitle: '存储系统',
    weightLabel: '约 12-16 分 · 核心',
    accent: '#a78bfa',
    cameraPos: [0.2, 9.6, 20.5],
    cameraTarget: [0, 0.2, 0],
    tagline: '408 分值最高板块：Cache 容量位数 + TLB/页表联动 + 多体交叉',
    summary:
      '得存储者得计组半壁江山！本场景把 SRAM Cache 组相联矩阵、TLB+页表+Cache 全链路光束以及低位交叉多体流水浪潮搬进 3D 空间，自动核算包括有效位、脏位、替换位在内的真实 Cache 总容量。',
    sections: [
      {
        title: 'Cache 三种地址映射与切分',
        points: [
          '直接映射：Tag | 行号 | 块内地址（硬件最简，冲突率高，无需替换位）',
          'k 路组相联：Tag | 组号 | 块内地址（折中方案，组数 = 总行数 / k）',
          '全相联：Tag | 块内地址（冲突率最低，但需并行比较所有 Tag，成本高）',
        ],
      },
      {
        title: '写策略与一致性（408 大题常考）',
        points: [
          '写直达（Write-Through）：同时写 Cache 与主存（常配写缓冲 + 非写分配），无脏位',
          '写回（Write-Back）：仅写 Cache 并置 Dirty=1，块被替换时才写回主存（常配写分配），每行需多 1 位脏位',
          '写不命中：写分配（调入 Cache，配合写回）vs 非写分配（直接写主存不调入，配合写直达）',
        ],
      },
      {
        title: 'TLB + 页表 + Cache 联查（串联 OS）',
        points: [
          'CPU 发出虚拟地址：先查 TLB（快表，SRAM/相联），命中直接得物理页框号 PFN',
          'TLB 缺失查主存页表：若有效位=0 则触发缺页中断（OS 调页，代价极大）',
          '得到物理地址后再查 Cache：可能发生「TLB 命但 Cache 缺」或「TLB 缺但页表命且 Cache 命」',
        ],
      },
      {
        title: '低位交叉多体并行存储器',
        points: [
          '低位地址作体号：连续地址分散在相邻存储体 M0,M1,M2,M3 中，便于流水读取',
          '若存取周期为 T，总线传输周期为 r，体数 m ≥ T/r 才能实现无停顿流水',
        ],
      },
    ],
    formulas: [
      { label: 'Cache 总位数', expr: '行数 × (1有效 + 脏位 + 替换位 + Tag + 块B×8)', note: '极易漏算控制位！' },
      { label: '平均访存时间', expr: '先查后访: t_c + (1-H)·t_m | 同时: H·t_c + (1-H)·t_m', note: '看清题干是否先查 Cache' },
      { label: '低位交叉耗时', expr: 'T + (n-1) × r', note: '连续读 n 个字（m ≥ T/r）' },
    ],
    pitfalls: [
      {
        title: '算 Cache 总容量漏掉 Valid / Dirty / LRU 位！',
        detail: '直接映射无替换位；写直达无脏位；写回有 1 位脏位；k 路组相联一般有 ⌈log₂k⌉ 位替换位。',
        level: 'high',
      },
      {
        title: '组相联的替换位算在「每行」还是「每组」',
        detail: '408 真题常按“每行 ⌈log₂k⌉ 位”给分，但 2 路组相联也可能按“每组 1 位 LRU”实现，务必看清题干表述！',
        level: 'high',
      },
      {
        title: 'TLB 命中一定说明页面在主存，但不一定在 Cache',
        detail: '缺页必然 TLB 缺失且 Cache 缺失；但 Cache 缺失完全可能是 TLB 命中的！',
        level: 'high',
      },
      {
        title: 'DRAM 需要刷新，SRAM 不需要',
        detail: 'DRAM 破坏性读出需再生、按行刷新（集中/分散/异步）；SRAM 常用于 Cache 和寄存器。',
        level: 'medium',
      },
    ],
    bridges: [
      { target: 'bus', label: '总线突发传输', reason: 'Cache 缺失调块时如何高效搬运一整块数据' },
      { target: 'cpu', label: '流水线 Load 指令', reason: '理解 MEM 阶段命中/缺失如何影响流水线' },
    ],
    defaultLabHint: '输入自定义访存地址序列（如 w:4 表示写块 4），单步观看 3D Cache 命中与淘汰飞线。',
  },
  {
    id: 'instruction',
    code: 'CH04',
    title: '指令系统',
    shortTitle: '指令与寻址',
    weightLabel: '约 6-10 分',
    accent: '#f59e0b',
    cameraPos: [0, 8.8, 18.8],
    cameraTarget: [0, 0.2, 0],
    tagline: '看清每一条指令的跳跃轨迹：寻址访存次数、大小端与扩展操作码',
    summary:
      '本模块用 3D 光球沿弧线在 IR、PC、寄存器堆与主存之间真实跳跃，一眼区分立即、直接、间接、基址、变址、相对等 8 种寻址方式的访存次数；同时支持 3D 字节立方体一键切换大端/小端与边界对齐。',
    sections: [
      {
        title: '8 大寻址方式访存次数速查（不含取指）',
        points: [
          '立即寻址、寄存器寻址：0 次访存（操作数就在指令中或寄存器内）',
          '直接、寄存器间接、基址、变址、相对寻址：1 次访存',
          '一次间接寻址：2 次访存（先读有效地址 EA，再读操作数）',
          '基址(BR 面向 OS 多道重定位) vs 变址(IX 面向用户遍历数组)',
        ],
      },
      {
        title: '相对寻址 PC 坑点（必考）',
        points: [
          'EA = (PC) + A，这里的 (PC) 是「取出当前指令并自动加指令字长后」的新 PC 值！',
          'A 通常为有符号补码偏移量，常按字节或按指令字计数（一定要看题干说明）',
        ],
      },
      {
        title: '大小端存储与边界对齐',
        points: [
          '小端（x86 常用）：低字节放低地址（LSB 在前），如 0x12345678 低→高存 78 56 34 12',
          '大端（网络字节序）：高字节放低地址（MSB 在前），低→高存 12 34 56 78',
          '边界对齐：以空间换时间，保证一个字只需 1 次访存即可完整读出',
        ],
      },
      {
        title: 'CISC vs RISC 核心差异',
        points: [
          'RISC：定长指令、Load/Store 架构（只有访存指令能访问内存）、通用寄存器多、硬布线控制、易流水线',
          'CISC：变长指令、微程序控制为主、指令功能复杂（如 x86）',
        ],
      },
    ],
    formulas: [
      { label: '相对寻址', expr: 'EA = (PC + L) + A', note: 'L 为当前指令字节长度' },
      { label: '变址寻址', expr: 'EA = (IX) + A', note: 'A 作数组基址，IX 可变' },
      { label: '条件码标志', expr: 'OF/SF/ZF/CF → 分支跳转', note: '无符号比较看 CF/ZF' },
    ],
    pitfalls: [
      {
        title: '算转移目标地址忘记给 PC 先加指令长度！',
        detail: '取指阶段 PC 已自动指向下一条指令，因此跳转偏移永远以「下一条指令地址」为基准。',
        level: 'high',
      },
      {
        title: '扩展操作码留空原则',
        detail: '短操作码不能是长操作码的前缀（哈夫曼前缀编码思想），否则译码会产生二义性。',
        level: 'high',
      },
      {
        title: '大端/小端只影响多字节数据的字节顺序',
        detail: '单个字节内的 8 个比特顺序不受大端/小端影响，数组元素按地址递增顺序不变。',
        level: 'medium',
      },
    ],
    bridges: [
      { target: 'cpu', label: '进入 5 级流水线', reason: '看看定长 RISC 指令如何顺畅跑满流水线' },
      { target: 'memory', label: '查看主存按字节编址', reason: '理解边界对齐为什么影响访存周期' },
    ],
    defaultLabHint: '切换不同寻址方式观看 3D 跳步轨迹，或切到「大小端」看字节立方体互换位置。',
  },
  {
    id: 'cpu',
    code: 'CH05',
    title: '中央处理器 CPU',
    shortTitle: 'CPU 与流水线',
    weightLabel: '约 12-16 分 · 核心',
    accent: '#fb7185',
    cameraPos: [0, 8.6, 21.2],
    cameraTarget: [0, 0.4, 0],
    tagline: '双视角核心引擎：单总线数据通路 + 5 级指令流水线传送带',
    summary:
      '本章将计组最抽象的两座大山彻底立体化：① 单总线数据通路单步演示微操作控制信号（硬布线 vs 微程序）；② 5 级流水线 3D 传送带，直观触发 ALU-ALU、Load-Use 数据冒险与分支控制冒险，实时开关旁路转发弧线！',
    sections: [
      {
        title: '指令周期与数据通路控制',
        points: [
          '完整指令周期：取指(FE) → 间址(IND) → 执行(EX) → 中断(INT)，由触发器区分状态',
          '内部单总线同一拍只能有一个部件向总线输出（如 PCout 与 MDRout 不能同时为 1）',
          '硬布线控制器：纯组合逻辑，速度快但难扩展（RISC）；微程序控制器：控制存储器(CM)存微指令，规整易扩展（CISC）',
        ],
      },
      {
        title: '5 级流水线（IF / ID / EX / MEM / WB）',
        points: [
          '段间寄存器（锁存器）保存上一段结果及控制信号，决定流水线最长时钟周期 τ = max(各段延迟) + 锁存延迟',
          '结构冒险：硬件冲突（如指令和数据争用同一存储器 → 哈佛结构分设 I-Cache/D-Cache 解决）',
          '数据冒险：RAW（写后读）最常见，可通过「转发旁路」消除 ALU-ALU 停顿，但 Load-Use 仍需插 1 拍气泡',
          '控制冒险：分支指令改变 PC，通过分支预测、延迟槽或冲刷（Flush）处理',
        ],
      },
      {
        title: '寄存器可见性速查（408 高频）',
        points: [
          '用户可见：通用寄存器、PC（部分可改）、PSW 状态字、SP 栈指针、基址/变址寄存器',
          '用户透明（不可见）：MAR、MDR、IR、暂存寄存器 Y/Z、微地址寄存器 CMAR',
          '水平型微指令并行性强、字长长；垂直型类似机器指令、字长短、并行性弱',
        ],
      },
    ],
    formulas: [
      { label: '吞吐率 TP', expr: 'TP = n / [(k + n - 1) × Δt]', note: 'k=级数，n=指令数' },
      { label: '加速比 S', expr: 'S = (k·n) / (k + n - 1)', note: '无停顿理想上限接近 k' },
      { label: '微程序控制位', expr: '直接/分段/字段间直接编码', note: '互斥微命令可编入同一字段' },
    ],
    pitfalls: [
      {
        title: 'Load-Use 即使开了旁路转发也要停顿 1 拍！',
        detail: '因为 LW 直到 MEM 阶段结束才从 D-Cache 拿到数据，而紧跟指令在 EX 开始时就需要它，无法“时空倒流”。',
        level: 'high',
      },
      {
        title: '内部单总线必须配暂存器 Y/Z',
        detail: 'ALU 有两个输入端，若没有 Y 暂存器，总线上同一时刻只能送一个操作数导致无法做二元运算。',
        level: 'high',
      },
      {
        title: '寄存器堆通常前半拍写、后半拍读',
        detail: '因此若 I1 在 WB 与 I4 在 ID 处于同一时钟周期，默认不会产生 RAW 停顿（不计冲突）。',
        level: 'medium',
      },
    ],
    bridges: [
      { target: 'alu', label: '回到 ALU 运算', reason: 'EX 阶段内部进位链与标志位生成' },
      { target: 'io', label: '查看中断周期', reason: 'INT 周期如何由中断隐指令接管' },
    ],
    defaultLabHint: '在「5 级流水线」中切换 LOAD-USE 与分支冒险，尝试开关转发旁路与预测，看 3D 飞线与气泡变化！',
  },
  {
    id: 'bus',
    code: 'CH06',
    title: '总线系统',
    shortTitle: '总线与仲裁',
    weightLabel: '约 3-5 分',
    accent: '#06b6d4',
    cameraPos: [0, 8.6, 19.2],
    cameraTarget: [0, 0.2, 0],
    tagline: '连接整台计算机的高速公路：三线分工、总线仲裁与突发带宽',
    summary:
      '数据总线双向、地址总线单向、控制总线有入有出。本模块通过 3D 平行总线轨与 4 个主设备动态对比链式查询、计数器定时、独立请求三种集中式仲裁方式，并实时核算突发/非突发总线带宽。',
    sections: [
      {
        title: '三大总线与核心指标',
        points: [
          '地址总线（单向）：位数决定最大直接寻址空间',
          '数据总线（双向）：宽度决定一次并行传输的数据位数（不一定等于机器字长）',
          '控制总线（每根单向，整体双向）：传输读/写、时钟、中断请求、总线请求/授权等',
        ],
      },
      {
        title: '三种集中式总线仲裁对比（必背）',
        points: [
          '链式查询：控制线仅 3 根(BR/BG/BS)，BG 串行下传，离控制器越近优先级越高，对故障敏感',
          '计数器定时查询：控制线约 2+⌈log₂n⌉ 根，可通过改变计数值实现循环公平优先级',
          '独立请求：控制线 2n 根（若含总线忙 BS 共 2n+1 根），响应速度最快，优先级编程最灵活，硬件最复杂',
        ],
      },
      {
        title: '总线定时与突发传输',
        points: [
          '同步定时：统一时钟节拍，速度快，适合各设备速度接近的短距离总线',
          '异步定时：握手协议（不互锁 / 半互锁 / 全互锁），可靠性最高',
          '猝发（Burst）传输：只发一次首地址，后续连续多个数据占每拍传出，极大提升 Cache 装填效率',
        ],
      },
    ],
    formulas: [
      { label: '总线宽度 (B)', expr: 'W = 数据线位数 / 8', note: '例：64 bit = 8 Byte' },
      { label: '总线工作频率', expr: 'f_bus = 时钟频率 / 每传输周期时钟数', note: 'DDR 双沿 ×2' },
      { label: '总线带宽', expr: 'BW = W × f_bus', note: '单位：MB/s 或 GB/s' },
    ],
    pitfalls: [
      {
        title: '混淆「时钟频率」与「总线工作频率」',
        detail: '若一次总线传输需要 2 个时钟周期，则工作频率是时钟频率的一半（注意 DDR 上下沿例外）。',
        level: 'high',
      },
      {
        title: '地址/数据复用总线带宽计算',
        detail: '若前 1 拍发地址、后 k 拍突发传数据，则实际有效数据带宽需乘以 k/(k+1)。',
        level: 'medium',
      },
      {
        title: '异步全互锁最可靠但最慢',
        detail: '请求与回答双方均需确认对方信号撤销后才撤回自身信号。',
        level: 'medium',
      },
    ],
    bridges: [
      { target: 'io', label: '总线周期挪用', reason: '看看 DMA 如何向 CPU 申请并接管系统总线' },
      { target: 'memory', label: 'Cache 突发装填', reason: '理解块大小与突发传输的配合关系' },
    ],
    defaultLabHint: '切换链式/计数器/独立请求并勾选设备发起请求，观看 3D 授权脉冲传递差异！',
  },
  {
    id: 'io',
    code: 'CH07',
    title: '输入/输出系统',
    shortTitle: 'I/O 与中断',
    weightLabel: '约 6-10 分',
    accent: '#c084fc',
    cameraPos: [0.3, 8.8, 19.5],
    cameraTarget: [0, 0.3, 0],
    tagline: '打通 CPU 与外设的桥梁：查询/中断/DMA 三模式与多重中断屏蔽字',
    summary:
      '本模块让旋转的 3D 磁盘、PIC 中断控制器、DMA 控制器、主存和 CPU 同台演戏：一键对比程序查询忙等、中断驱动与 DMA 周期挪用的效率天差地别，并提供可交互 4×4 屏蔽字矩阵实时生成多重中断执行时间轴！',
    sections: [
      {
        title: '三种 I/O 方式核心对比（高频大题）',
        points: [
          '程序查询：CPU 反复轮询状态寄存器，独占式忙等，与外设完全串行',
          '程序中断：外设就绪发 IRQ，CPU 在每条指令结束时响应，硬件执行「中断隐指令」（关中断、保存断点 PC、引出向量地址）',
          'DMA 方式：硬件控制器直接接管总线在主存与外设间批量搬运，仅在传输开始前初始化与完成后发中断通知 CPU',
        ],
      },
      {
        title: '中断响应与多重中断屏蔽字',
        points: [
          '硬件排队器决定「同时请求时的响应优先级」；软件屏蔽字决定「动态的处理优先级」',
          '屏蔽字规则：处理 i 时对应位为 1 表示屏蔽 j，为 0 表示允许 j 抢占嵌套（一般自身位置 1）',
          '响应中断前必须满足：开中断、当前指令执行完毕、无更紧急的 DMA/异常请求',
        ],
      },
      {
        title: 'DMA 三种主存访问策略',
        points: [
          '停止 CPU 访问主存：成组连续独占总线传送完毕再交回 CPU，适合极高速块设备',
          '周期挪用（最常用）：仅在数据准备好时向 CPU 借 1 个存取周期（注意区别于 CPU 时钟周期）',
          'DMA 与 CPU 交替访存：按分时时段各自访存，无需总线请求/授权过程，硬件成本较高',
        ],
      },
    ],
    formulas: [
      { label: '中断 CPU 占比', expr: '(响应周期 + 服务周期) × 中断频率 / f', note: '高频外设不适用中断' },
      { label: 'DMA 挪用占比', expr: '外设速率(B/s) / 每次传送字节 × 挪用周期耗时', note: '比中断低 1-2 个数量级' },
      { label: '磁盘平均存取时间', expr: 'T_寻道 + T_旋转延迟(半圈) + T_传输', note: '记住旋转延迟取半圈！' },
    ],
    pitfalls: [
      {
        title: '区分「硬件保护」与「软件保护」',
        detail: '中断隐指令（硬件）：关中断、保存断点(PC)、引出服务程序入口地址。保存通用寄存器(现场)与恢复现场由中断服务程序（软件）完成！',
        level: 'high',
      },
      {
        title: 'CPU 响应中断在「指令周期」末尾；响应 DMA 在「总线/存取周期」末尾',
        detail: '因此 DMA 请求优先级高于普通 I/O 中断请求！',
        level: 'high',
      },
      {
        title: '外部中断 vs 内部异常',
        detail: '外部中断（I/O）随机异步、在指令后响应；缺页/除零等内部异常同步于当前指令，缺页返回后需重新执行原指令。',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'cpu', label: '回到 CPU 中断周期', reason: '对照第 5 章看微操作如何执行中断隐指令' },
      { target: 'story', label: '★ 终极全书大串联', reason: '见证一条 C 语句如何走完 7 章全部环节' },
    ],
    defaultLabHint: '切换查询/中断/DMA 对比 3D 数据流，并在中断矩阵中点击 0/1 自定义屏蔽字观察抢占变化！',
  },
  {
    id: 'story',
    code: 'LINK',
    title: '★ 一条 C 语句的一生',
    shortTitle: '全书大串联',
    weightLabel: '融会贯通',
    accent: '#fbbf24',
    cameraPos: [13.5, 10.5, 16.5],
    cameraTarget: [0, 0.2, 0],
    tagline: '用 a[i] = b[i] + c 把 408 计组 7 章知识彻底焊死成一张立体网',
    summary:
      '考研后期最大的痛点不是“没背过”，而是“遇到综合大题反应不过来该用哪章”。这个终极串联模式带你沿着同一块 3D 主板，追踪一行 C 代码如何从汇编变址寻址、查 TLB/页表、过 Cache、乘总线、跑 5 级流水线、经 ALU 运算、最后落盘与 DMA 中断收尾。',
    sections: [
      {
        title: '为什么要走这一遍全链路？',
        points: [
          '408 综合大题（43/44 题）最喜欢把「虚拟地址→TLB→Cache→流水线→指令寻址」揉在同一道题里',
          '记住这一条 9 步主线，脑子里就永远装着一台正在运行的 3D 计算机',
          '任意一步卡壳，可以直接点击「跳转对应章节」进入专项 3D 实验室深挖',
        ],
      },
    ],
    formulas: [
      { label: '全链路主线', expr: 'C → ASM → TLB/页表 → Cache → 总线 → 流水线 → ALU → DMA', note: '覆盖 95% 408 综合考点' },
    ],
    pitfalls: [
      {
        title: '虚拟地址高位切页号，物理地址高位切 Tag',
        detail: '页内偏移在虚实地址转换前后保持不变，直接透传用于合成物理地址。',
        level: 'high',
      },
      {
        title: 'CPU 写数组触发的是 Write-Back 脏位，而非立即写磁盘',
        detail: '写磁盘属于操作系统文件系统 + 磁盘驱动 + DMA 协作完成的异步 I/O 过程。',
        level: 'medium',
      },
    ],
    bridges: [
      { target: 'memory', label: '复盘存储系统', reason: '重温 TLB + 页表 + Cache 三联查' },
      { target: 'cpu', label: '复盘流水线', reason: '重温 Load-Use 停顿与转发旁路' },
    ],
    defaultLabHint: '点击「播放全流程」或手动切换 1~9 步，跟随 3D 镜头漫游整台计算机！',
  },
];
