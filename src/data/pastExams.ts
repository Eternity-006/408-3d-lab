import { ModuleId } from '../types/course';
import { useAppStore } from '../store/useAppStore';

export interface ExamSubQuestion {
  q: string;
  a: string;
}

export interface ExamAction {
  label: string;
  accent?: 'sky' | 'emerald' | 'amber' | 'rose' | 'purple';
  run: () => void;
}

export interface PastExamPreset {
  id: string;
  year: number;
  qNum: string;
  title: string;
  targetModule: ModuleId;
  accent: string;
  tags: string[];
  setup: string;
  codeSnippet?: string;
  subQuestions: ExamSubQuestion[];
  actions: ExamAction[];
}

function launchExam(examId: string, moduleId: ModuleId, setupFn: () => void) {
  const s = useAppStore.getState();
  setupFn();
  s.setActiveExamId(examId);
  s.setPastExamsModalOpen(false);
  s.setActiveModule(moduleId, 'lab');
}

export const PAST_EXAMS: PastExamPreset[] = [
  {
    id: 'exam-2025-43',
    year: 2025,
    qNum: '第 43 题',
    title: 'Cache 组相联 + 虚拟内存跨块缺失与缺页综合',
    targetModule: 'memory',
    accent: '#a78bfa',
    tags: ['Cache 64B', '虚拟地址', '非对齐跨块', '缺页次数'],
    setup:
      '考查多路组相联数据 Cache（块大小 64B，6 位块内偏移）与分页虚拟存储的联合分析：给定数组访问与未对齐首地址，要求拆分虚拟/物理地址、判断组号与跨块额外缺失，并统计跨页缺页异常次数。',
    subQuestions: [
      {
        q: '① 64B 主存块对应的块内偏移位数与组索引如何切分？',
        a: '64B = 2⁶ B ⇒ 块内地址占低 6 位；组数 S = Cache总块数 / 相联度 k ⇒ 组索引占 log₂S 位；余下高位为标记 Tag（物理标记 VIPT 设计中若组索引+块内偏移 ≤ 页内偏移，可实现查 TLB 与查 Cache 并行）。',
      },
      {
        q: '② 数组首地址未按 64B 块边界对齐会带来什么影响？',
        a: '首元素落在某主存块中后部，导致整个数组多跨越 1 个主存块边界，进而增加 1 次额外的 Cache 冷启动缺失！',
      },
      {
        q: '③ 缺页次数如何快速准确核算？',
        a: '先算数组总字节数 = 元素个数 × sizeof(type)，结合起始虚拟地址的页内偏移判断是否跨页边界，总计占据几个虚拟页面即发生几次首次调页缺页异常。',
      },
    ],
    actions: [
      {
        label: '载入 3D Cache (64B · 4路)',
        accent: 'purple',
        run: () =>
          launchExam('exam-2025-43', 'memory', () => {
            useAppStore.getState().updateMemory({
              mode: 'cache',
              mapping: 'set4',
              replacePolicy: 'lru',
              writePolicy: 'wb',
              totalLines: 16,
              blockBytes: 64,
              memAddrBits: 32,
              traceInput: '0, 0, 1, 1, 2, 2, 3, 3, 4, 4',
              stepIndex: 0,
            });
          }),
      },
      {
        label: '载入 3D TLB+页表联查',
        accent: 'sky',
        run: () =>
          launchExam('exam-2025-43', 'memory', () => {
            useAppStore.getState().updateMemory({
              mode: 'tlb',
              tlbHit: false,
              pageHit: false,
              cacheHit: false,
              tlbStage: 4,
            });
          }),
      },
    ],
  },
  {
    id: 'exam-2024-44',
    year: 2024,
    qNum: '第 44 题',
    title: 'RISC 汇编 sum += a[i] · 流水线 Load-Use、小端与跨页',
    targetModule: 'cpu',
    accent: '#fb7185',
    tags: ['RISC-V 风格', 'Load-Use', '小端存储', '跨页分析'],
    setup:
      '32 位按字节编址计算机 M（32 位定长指令、小端存储、页面大小 4KB），给出数组求和 sum += a[i] 编译后的 4 条真实 RISC 汇编指令，串联考查寄存器分工、移位位数、小端字节序、页号跨页与流水线数据冒险。',
    codeSnippet: `slli r4, r2, 2    ; R[r4] <- i * 4 (int 占 4B)
add  r4, r3, r4   ; R[r4] <- &a[0] + i*4
lw   r5, 0(r4)    ; R[r5] <- a[i]
add  r1, r1, r5   ; sum += a[i]`,
    subQuestions: [
      {
        q: '① 寄存器 r1 / r2 / r3 分别存放什么？shamt 为何占 5 位？',
        a: 'r1 存累加和 sum，r2 存下标 i，r3 存数组首地址 &a[0]。因机器字长 32 位，最大有效移位 0~31 共 32 种，故 shamt 占 5 位；若改为 short(2B)，slli 移位量改为 1。',
      },
      {
        q: '② 该 4 条指令进入 5 级流水线会发生哪些数据冒险？',
        a: 'I0→I1 与 I1→I2 均存在 R4 的 RAW 相关，开旁路转发可由 EX→EX 0 停顿化解；I2(lw)→I3(add) 存在 R5 的 Load-Use 冒险，即便开旁路也必插 1 拍 BUBBLE！',
      },
      {
        q: '③ 已知 4KB 页面（1000H），如何判断元素是否跨页？',
        a: '32 位虚拟地址低 12 位为页内偏移、高 20 位为虚页号；若 &a[i] 起始地址加 3 字节后高 20 位变化，说明该 4B int 跨越 2 个页面。',
      },
    ],
    actions: [
      {
        label: '载入 2024 真题 3D 流水线',
        accent: 'rose',
        run: () =>
          launchExam('exam-2024-44', 'cpu', () => {
            useAppStore.getState().updateCpu({
              mode: 'pipeline',
              pipelinePreset: 'exam2024',
              forwarding: true,
              cycle: 5,
            });
          }),
      },
      {
        label: '查看 3D 小端与边界对齐',
        accent: 'amber',
        run: () =>
          launchExam('exam-2024-44', 'instruction', () => {
            useAppStore.getState().updateInst({
              subMode: 'endian',
              endian: 'little',
              aligned: false,
            });
          }),
      },
    ],
  },
  {
    id: 'exam-2023-43',
    year: 2023,
    qNum: '第 43 题',
    title: '二维数组 a[24][64] · 4路 32B Cache 行/列优先命中率与缺页',
    targetModule: 'memory',
    accent: '#34d399',
    tags: ['4路组相联', '行优先 87.5%', '列优先 0%', '2次缺页'],
    setup:
      'VA 32 位，页大小 4KB；数据 Cache 8KB、4 路组相联、块大小 32B（共 256 块 / 64 组）。int a[24][64] 行优先存储，首地址 0042 2000H，初始不在内存。对比按行遍历与交换循环按列遍历的命中率。',
    codeSnippet: `for (i = 0; i < 24; i++)
  for (j = 0; j < 64; j++)
    a[i][j] = 10;`,
    subQuestions: [
      {
        q: '① 数组占几页？缺页几次？页故障地址是什么？时间局部性如何？',
        a: '总大小 24×64×4B = 6144B = 6KB，跨 2 页，缺页 2 次，故障地址 0042 2000H 和 0042 3000H。每个元素仅写 1 次，无时间局部性！',
      },
      {
        q: '② 块内地址与组号各占几位？a[1][0] 的虚拟地址和 Cache 组号是？',
        a: '32B ⇒ 块内 5 位；64 组 ⇒ 组号 6 位（A10~A5）。a[1][0] 偏移 64×4=256B=100H ⇒ 地址 0042 2100H，取 A10~A5 得 001000₂ = 组 8。',
      },
      {
        q: '③ 行优先 vs 列优先的 Cache 命中率对比？',
        a: '每块 32B 装 8 个 int：行优先每 8 个元素缺 1 命 7 ⇒ 命中率 7/8 = 87.5%；列优先相邻元素间隔 256B 远超 32B 且全落入同组产生严重冲突 ⇒ 命中率 0%！',
      },
    ],
    actions: [
      {
        label: '载入行优先 (87.5% 命中)',
        accent: 'emerald',
        run: () =>
          launchExam('exam-2023-43', 'memory', () => {
            useAppStore.getState().updateMemory({
              mode: 'cache',
              mapping: 'set4',
              replacePolicy: 'lru',
              writePolicy: 'wb',
              totalLines: 16,
              blockBytes: 32,
              memAddrBits: 32,
              traceInput: 'w:0, w:0, w:0, w:0, w:0, w:0, w:0, w:0, w:1, w:1, w:1, w:1, w:1, w:1, w:1, w:1',
              stepIndex: 7,
            });
          }),
      },
      {
        label: '载入列优先 (0% 冲突缺失)',
        accent: 'rose',
        run: () =>
          launchExam('exam-2023-43', 'memory', () => {
            useAppStore.getState().updateMemory({
              mode: 'cache',
              mapping: 'set4',
              replacePolicy: 'lru',
              writePolicy: 'wb',
              totalLines: 16,
              blockBytes: 32,
              memAddrBits: 32,
              traceInput: 'w:0, w:8, w:16, w:24, w:32, w:40, w:48, w:56',
              stepIndex: 4,
            });
          }),
      },
    ],
  },
  {
    id: 'exam-2022-43',
    year: 2022,
    qNum: '第 43 题',
    title: '单总线 CPU 数据通路、Y/Z 暂存器、取指微操作与 OF/SF',
    targetModule: 'cpu',
    accent: '#fbbf24',
    tags: ['单总线数据通路', 'Y/Z 暂存器', '微操作序列', 'OF/SF 逻辑'],
    setup:
      '16 位单总线 CPU，考查 ALU 符号/溢出标志逻辑式、单总线必须设置暂存器 Y 与 Z 的原因、GPR 编号字段来源，以及主存读需 5 周期时完整取指阶段的控制信号序列与最少时钟周期数。',
    subQuestions: [
      {
        q: '① 为什么单总线 CPU 必须设置暂存器 Y 和 Z？',
        a: '内部单总线同一拍只能传 1 个数。ALU 是二元组合逻辑：Y 用于先锁存第 1 个操作数再由总线送第 2 个操作数；Z 用于锁存 ALU 输出避免直接回流污染总线。',
      },
      {
        q: '② 取指阶段控制信号序列及最少时钟周期数？',
        a: 'T1: PCout, MARin → T2~T6: Read, MDRin(访存5拍) → T7: MDRout, IRin。共至少 7 个时钟周期；所有控制信号由 CU 结合 IR、FR 和时钟产生。',
      },
      {
        q: '③ 有符号加/减法 SF 与 OF 标志逻辑表达式？',
        a: 'SF = F₁₅（结果最高位）；加法 OF = (~A₁₅·~B₁₅·F₁₅) + (A₁₅·B₁₅·~F₁₅)（等价于 C_n ⊕ C_{n-1}，同号相加得异号）。',
      },
    ],
    actions: [
      {
        label: '载入 3D 单总线数据通路',
        accent: 'amber',
        run: () =>
          launchExam('exam-2022-43', 'cpu', () => {
            useAppStore.getState().updateCpu({
              mode: 'datapath',
              instruction: 'ADD',
              controlType: 'hardwired',
              microStep: 2,
            });
          }),
      },
      {
        label: '载入 3D ALU OF/SF 灯塔',
        accent: 'emerald',
        run: () =>
          launchExam('exam-2022-43', 'alu', () => {
            useAppStore.getState().updateAlu({
              mode: 'complement',
              opA: 98,
              opB: 45,
              operation: 'add',
            });
          }),
      },
    ],
  },
  {
    id: 'exam-2021-44',
    year: 2021,
    qNum: '第 44 题',
    title: '30 位虚拟地址 + 组相联 TLB 快表切分与 LRU 替换',
    targetModule: 'memory',
    accent: '#38bdf8',
    tags: ['TLB 组相联', '30位 VA', '4KB 页', 'LRU 替换'],
    setup:
      '虚拟地址 30 位、页大小 4KB（12 位页内偏移 ⇒ 18 位虚页号）。TLB 采用组相联映射（如 8 组 ⇒ 组号 3 位、TLB Tag 15 位），考查虚拟地址到 TLB 查找、TLB 缺失查主存页表与 LRU 淘汰过程。',
    subQuestions: [
      {
        q: '① 30 位虚拟地址如何切分为 TLB Tag、TLB 组号和页内偏移？',
        a: '4KB = 2¹² B ⇒ 页内偏移 12 位；剩余 18 位为虚页号 VPN。若 TLB 共 8 组（2³），则 VPN 低 3 位作 TLB 组号，高 15 位作 TLB Tag！',
      },
      {
        q: '② TLB 缺失但页表命中时会发生什么？',
        a: '硬件/OS 访问主存页表读出物理页框号 PFN，并按 LRU 规则淘汰对应 TLB 组中最久未用的表项填入新映射，随后拼接物理地址访问 Cache（不发生缺页中断）。',
      },
    ],
    actions: [
      {
        label: '载入 3D TLB 缺失→页表命中',
        accent: 'sky',
        run: () =>
          launchExam('exam-2021-44', 'memory', () => {
            useAppStore.getState().updateMemory({
              mode: 'tlb',
              tlbHit: false,
              pageHit: true,
              cacheHit: true,
              tlbStage: 4,
            });
          }),
      },
      {
        label: '载入 3D LRU 组相联演练',
        accent: 'purple',
        run: () =>
          launchExam('exam-2021-44', 'memory', () => {
            useAppStore.getState().updateMemory({
              mode: 'cache',
              mapping: 'set2',
              replacePolicy: 'lru',
              writePolicy: 'wb',
              totalLines: 8,
              blockBytes: 32,
              memAddrBits: 16,
              traceInput: '0, 4, 8, 0, 12, 4',
              stepIndex: 4,
            });
          }),
      },
    ],
  },
  {
    id: 'exam-2020-43',
    year: 2020,
    qNum: '第 43 / 44 题',
    title: '写直达无脏位 Cache 缺失 + 32 位定点乘法截断溢出',
    targetModule: 'memory',
    accent: '#06b6d4',
    tags: ['写直达无脏位', '64B 块对齐', '乘法截断溢出', '阵列乘法器'],
    setup:
      '44 题考查 32KB、8 路组相联、64B 块、写直达（无 Dirty 位）数据 Cache，遍历首地址 0080 00C0H（刚好 64B 对齐）的 4KB int 数组共缺 64 次；43 题对比软件移位加/ALU移位器/阵列乘法器，以及 x=2³¹-1, y=2 截断后无符号不溢、有符号溢出。',
    subQuestions: [
      {
        q: '① 写直达（Write-Through）策略为何无需 Dirty 脏位？',
        a: '每次写命中同步写 Cache 与主存（写缺失采用非写分配直接写主存），Cache 与主存始终一致，替换时直接覆盖即可，无需修改位。',
      },
      {
        q: '② 4KB int 数组（1024 个元素，首址 0080 00C0H）遍历缺失几次？',
        a: '00C0H = 192 = 3×64B 刚好对齐块边界；每块 64B 装 16 个 int，共占 1024/16 = 64 个块，顺序遍历每块首访缺 1 次，共缺 64 次。',
      },
      {
        q: '③ 无符号乘法 2n 位积截断低 n 位如何判断溢出？',
        a: '高 n 位全 0 ⇒ 不溢出；高 n 位不全为 0 ⇒ 溢出！而带符号乘法不溢出需高 n+1 位全 0 或全 1（符号扩展一致）。',
      },
    ],
    actions: [
      {
        label: '载入 3D 写直达(非写分配)',
        accent: 'sky',
        run: () =>
          launchExam('exam-2020-43', 'memory', () => {
            useAppStore.getState().updateMemory({
              mode: 'cache',
              mapping: 'set4',
              replacePolicy: 'lru',
              writePolicy: 'wt',
              totalLines: 8,
              blockBytes: 64,
              memAddrBits: 32,
              traceInput: '0, 0, w:5, 1, 1, w:0, 2, 3',
              stepIndex: 2,
            });
          }),
      },
      {
        label: '载入 3D Booth 移位乘法',
        accent: 'emerald',
        run: () =>
          launchExam('exam-2020-43', 'alu', () => {
            useAppStore.getState().updateAlu({
              mode: 'booth',
              boothA: -6,
              boothB: 5,
              boothStep: 2,
            });
          }),
      },
    ],
  },
];
