import { CourseModuleMeta } from '../types/course';

export const OS_MODULES: CourseModuleMeta[] = [
  {
    id: 'os_proc',
    subjectId: 'os',
    code: 'OS01',
    title: '进程五状态与 CPU 调度',
    shortTitle: '进程与调度',
    weightLabel: '约 6-8 分 · 核心',
    accent: '#7c3aed',
    cameraPos: [0, 9.2, 18.8],
    cameraTarget: [0, 0.4, 0],
    tagline: '看懂 PCB 如何在五状态台间跃迁 + 5 大调度算法 3D 甘特对比',
    summary:
      '本模块用 5 座立体状态平台直击「阻塞→运行 ❌」铁律，并内置 FCFS / SJF / SRTF / RR 时间片轮转 / HRRN 高响应比 5 大调度算法的实时 3D 甘特图与周转时间核算器。',
    sections: [
      {
        title: '进程五状态与状态切换铁律',
        points: [
          '只有「就绪态」和「运行态」之间可以双向转换（时间片用完或被抢占：运行→就绪）',
          '运行态 → 阻塞态是进程「主动行为」（等待 I/O 或资源）；阻塞态 → 就绪态是「被动唤醒」',
          '铁律：阻塞态绝不可能直接跳到运行态！必须先被唤醒进入就绪队列等待调度',
        ],
      },
      {
        title: '五大调度算法与饥饿问题',
        points: [
          'FCFS（非抢占）：公平但对短作业极不友好，平均周转时间高，无饥饿',
          'SJF / SRTF：平均等待与平均周转时间理论最优，但长作业可能产生「饥饿」',
          'RR（时间片轮转，抢占）：分时系统标配，响应快、无饥饿，但时间片过小会导致切换开销剧增',
          'HRRN（高响应比优先，非抢占）：响应比 R = (等待+服务)/服务，兼顾短作业与防饥饿！',
        ],
      },
    ],
    formulas: [
      { label: '周转时间 T', expr: 'T = 完成时间 - 到达时间', note: '衡量整体耗时' },
      { label: '带权周转时间 W', expr: 'W = T / 实际服务时间', note: '恒 ≥ 1' },
      { label: '高响应比 HRRN', expr: 'R = (等待 + 服务) / 服务 = 1 + 等待/服务', note: '动态提升等待老作业' },
    ],
    pitfalls: [
      {
        title: '用户态 vs 内核态（特权指令）',
        detail: '开关中断、修改页表基址 PTBR、I/O 指令只能在内核态执行；系统调用/中断/异常是进入内核态的唯一途径（TRAP）。',
        level: 'high',
      },
      {
        title: '进程是「资源分配」基本单位，线程是「独立调度」基本单位',
        detail: '同进程内线程共享地址空间与打开文件，但各自独享栈、PC 与寄存器上下文！',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'os_sync', label: '进入 PV 信号量同步', reason: '看阻塞态如何由 P(S) 引发、又如何由 V(S) 唤醒' },
      { target: 'os_story', label: '★ 运行 ./408lab 一生', reason: '追踪进程从 fork 到 exit 走完整个内核' },
    ],
    defaultLabHint: '在「五状态」点击“阻塞→运行 ❌”看内核拦截；切「CPU 调度甘特」一键对比 5 大算法周转时间！',
  },
  {
    id: 'os_sync',
    subjectId: 'os',
    code: 'OS02',
    title: '进程同步与 PV 信号量',
    shortTitle: 'PV 同步互斥',
    weightLabel: '约 7-9 分 · 45题压轴',
    accent: '#e11d48',
    cameraPos: [0, 8.8, 19.6],
    cameraTarget: [0, 0.7, 0],
    tagline: '亲手颠倒一次 P(mutex) 亲眼看爆死锁！吃透三大经典同步模型',
    summary:
      '408 第 45 题几乎年年必考 PV 操作！本场景把 empty/full/mutex 信号量变成三根发光闸门柱，直观展示 P/V 阻塞与唤醒，更支持一键切换「颠倒 P(mutex) 顺序」实时引爆经典死锁！',
    sections: [
      {
        title: 'P / V 原语物理含义（记录型信号量）',
        points: [
          'P(S)：S.value--；若 S.value < 0，进程主动阻塞并挂入 S 等待队列',
          'V(S)：S.value++；若 S.value ≤ 0，从 S 等待队列唤醒 1 个进程放入就绪队列',
          'S < 0 时，|S| 恰好等于阻塞在该信号量等待队列上的进程总数！',
        ],
      },
      {
        title: '三大经典同步问题黄金法则',
        points: [
          '生产者-消费者：必先做同步 P(empty/full)，再做互斥 P(mutex)！否则必死锁',
          '读者-写者：经典读优先会导致写者饥饿；加公平信号量 w 实现读写公平防饿死',
          '哲学家进餐：同时限 4 人进餐 / 奇偶号反序拿筷 / 拿两筷加互斥锁，破坏循环等待！',
        ],
      },
    ],
    formulas: [
      { label: '临界区四原则', expr: '空闲让进 · 忙则等待 · 有限等待 · 让权等待', note: '选择必背' },
      { label: '防死锁口诀', expr: '同步 P 在前，互斥 P 在后（先资源，后加锁）', note: 'V 操作顺序无所谓' },
    ],
    pitfalls: [
      {
        title: '先 P(mutex) 再 P(empty) 在缓冲区满时必定死锁！',
        detail: '生产者抱着互斥锁睡死在 empty 上，消费者拿不到 mutex 无法腾空槽，形成永久相互等待！',
        level: 'high',
      },
      {
        title: '用普通软件变量做锁不满足「让权等待」',
        detail: '单标志/双标志忙等 while 持续空耗 CPU，无法主动让出处理器。',
        level: 'medium',
      },
    ],
    bridges: [
      { target: 'os_deadlock', label: '进入死锁与银行家算法', reason: '系统学习死锁四条件与避免策略' },
    ],
    defaultLabHint: '点击「颠倒 P(mutex) 触发死锁」开关，一步步见证三根信号量柱同时变红卡死！',
  },
  {
    id: 'os_deadlock',
    subjectId: 'os',
    code: 'OS03',
    title: '死锁与银行家算法',
    shortTitle: '死锁银行家',
    weightLabel: '约 3-5 分 · 经典计算',
    accent: '#d97706',
    cameraPos: [0, 8.8, 19.8],
    cameraTarget: [0, 0.5, 0],
    tagline: '立体资源池 + 5 进程需求塔，实时演算安全序列与请求试分配回滚',
    summary:
      '本模块复刻 408 经典的 5×3 银行家矩阵：顶部 3 座 A/B/C 资源塔动态变化 Work，底部 5 座进程塔展示 Alloc/Need 并在找到安全路径时依次亮起翡翠 SAFE 皇冠。',
    sections: [
      {
        title: '死锁四大必要条件（缺一不可）',
        points: [
          '互斥条件、不剥夺条件、请求和保持条件、循环等待条件',
          '死锁状态 ⊂ 不安全状态（安全状态一定无死锁；不安全状态不一定立刻死锁，但可能发生死锁！）',
        ],
      },
      {
        title: '银行家算法请求校验四步走',
        points: [
          '① Request ≤ Need[i]（否则报错：超最大需求）',
          '② Request ≤ Available（否则阻塞等待）',
          '③ 试分配：Avail -= Req, Alloc += Req, Need -= Req',
          '④ 执行安全性算法：找到全部 5 进程的安全序列则正式提交，否则拒绝并回滚！',
        ],
      },
    ],
    formulas: [
      { label: '最小无死锁资源数', expr: 'R ≥ ∑(Maxᵢ - 1) + 1', note: 'n 进程各需 k 个：n(k-1)+1' },
      { label: '需求矩阵', expr: 'Need = Max - Allocation', note: '第一眼必先算出来！' },
    ],
    pitfalls: [
      {
        title: '不安全状态 ≠ 已经发生死锁！',
        detail: '不安全状态只是“无法保证不发生死锁”，若进程提前释放资源仍可能顺利结束。',
        level: 'high',
      },
      {
        title: '忘记在安全性算法里把 Allocation[i] 加回 Work！',
        detail: '选中进程 Pᵢ 假定它完成后，它之前持有的全部 Allocation 资源会归还系统池！',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'os_sync', label: '回到 PV 同步死锁', reason: '对照生产者-消费者错序引发的循环等待' },
    ],
    defaultLabHint: '试试让 P0 请求 (3,3,0) vs P1 请求 (1,0,2)，亲眼看银行家如何拦截不安全请求！',
  },
  {
    id: 'os_mem',
    subjectId: 'os',
    code: 'OS04',
    title: '虚拟内存与页面置换',
    shortTitle: '虚存与置换',
    weightLabel: '约 8-10 分 · 重中之重',
    accent: '#2563eb',
    cameraPos: [0, 8.8, 19.6],
    cameraTarget: [0, 0.7, 0],
    tagline: '亲眼目睹 Belady 异常：FIFO 页框 3→4 缺页反增 9→10！+ 3D 时钟指针',
    summary:
      '虚拟内存与页面置换是 OS 最高分板块！本场景提供 OPT / FIFO / LRU / CLOCK 3D 物理页框与旋转时钟指针，内置一键「Belady 异常对比」，并附带动态分区分配（首次/最佳/最坏/邻近适应）。',
    sections: [
      {
        title: '四大页面置换算法对比',
        points: [
          'OPT（最佳）：淘汰未来最久不被访问的页，理论缺页率最低（仅用于评估）',
          'FIFO（先进先出）：实现简单但性能差，唯一会产生「Belady 异常」（分配更多页框缺页数反而增加！）',
          'LRU（最近最久未使用）：堆栈类算法，性能接近 OPT，无 Belady 异常，但硬件开销大',
          'CLOCK（时钟/NRU）：LRU 的实用低成本近似，利用访问位 useBit 与循环扫描指针',
        ],
      },
      {
        title: '抖动（颠簸）与工作集',
        points: [
          '抖动根源：分配给进程的物理页框数 < 维持正常运行的「工作集」大小，导致刚换出又立刻缺页',
          '内部碎片（固定分区/分页） vs 外部碎片（动态分区/分段）；请求分页消除外部碎片！',
        ],
      },
    ],
    formulas: [
      { label: '缺页率', expr: 'f = 缺页次数 / 访问总次数', note: '首次装入冷缺页也算缺页！' },
      { label: 'Belady 经典序列', expr: '1,2,3,4,1,2,5,1,2,3,4,5 (FIFO)', note: '3框缺9次 → 4框缺10次！' },
      { label: '两级页表地址', expr: '页目录号 | 页号 | 页内偏移', note: '每级页表 ≤ 1 页大小' },
    ],
    pitfalls: [
      {
        title: 'LRU 绝不会出现 Belady 异常，只有 FIFO 会！',
        detail: 'OPT 与 LRU 属于堆栈类算法，具有包含性（页框数增加时命中集合严格包含原集合）。',
        level: 'high',
      },
      {
        title: '页式存储只有「内部碎片」，没有「外部碎片」',
        detail: '因为页框等大；段式存储则是只有「外部碎片」，没有「内部碎片」。',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'memory', label: '★ 跨科联动：计组 TLB/Cache', reason: '虚拟地址 → TLB → 页表 → 物理地址 → Cache！' },
    ],
    defaultLabHint: '在「页面置换」点「Belady 异常演示」，切换 3 框 vs 4 框亲眼确认 FIFO 从 9 飙到 10！',
  },
  {
    id: 'os_file',
    subjectId: 'os',
    code: 'OS05',
    title: '文件系统 i-node 与磁盘调度',
    shortTitle: '文件与磁盘',
    weightLabel: '约 6-8 分 · 核心',
    accent: '#059669',
    cameraPos: [0, 8.8, 19.6],
    cameraTarget: [0, 0.7, 0],
    tagline: 'UNIX 混合索引 i-node 立体扩容塔 + 5 大磁盘调度寻道折线标尺',
    summary:
      '本模块覆盖 408 文件与磁盘大题核心：① UNIX 混合索引（10 直接 + 一级/二级/三级间接）实时核算最大文件长度与读盘次数；② FCFS / SSTF / SCAN / C-SCAN / LOOK 磁头寻道 3D 轨迹尺。',
    sections: [
      {
        title: 'UNIX 混合索引与硬/软链接',
        points: [
          '设盘块 B、地址项 A，则每个索引块存放索引项数 k = ⌊B / A⌋（如 4KB / 4B = 1024）',
          '直接 10 块、一级间接 k 块、二级间接 k² 块、三级间接 k³ 块；假设 i-node 已在内存，直接读 1 次盘，一级读 2 次，二级读 3 次',
          '硬链接共享同一个 i-node（引用计数 +1，删原文件仍可访问）；软链接(符号链接)是存路径名的新文件（删原文件则悬空失效）',
        ],
      },
      {
        title: '五大磁盘调度算法',
        points: [
          'FCFS：按到达顺序，公平但寻道总长最长',
          'SSTF（最短寻道优先）：贪心最近，总长度短但远端磁道易「饥饿」',
          'SCAN（电梯）：必须移动到磁盘边界（0 或 199）再折返；LOOK：只走到最远请求即折返！',
          'C-SCAN：单向服务，回程直接跳回另一端不服务',
        ],
      },
    ],
    formulas: [
      { label: '索引块容量', expr: 'k = ⌊盘块大小 B / 地址项 A⌋', note: '例：4096/4 = 1024' },
      { label: '最大文件长度', expr: '(10 + k + k² + k³) × B', note: '三级轻松达 TB 级！' },
      { label: '平均寻道长度', expr: '总移动磁道数 / 请求总数 n', note: '分母不含空边界折返！' },
    ],
    pitfalls: [
      {
        title: '区分题目问的是 SCAN 还是 LOOK！',
        detail: '传统教材里有时把 LOOK 也叫电梯算法，必须看清题干是否要求「磁头必须到达边界 0/199」！',
        level: 'high',
      },
      {
        title: '读文件盘块次数算不算「读 i-node 本身」？',
        detail: '若题干说「FCB / i-node 已读入内存」，直接寻址仅需 1 次访盘；否则还要 +1 次读 i-node！',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'os_io_boot', label: '进入双缓冲与 SPOOLing', reason: '看磁盘数据读入后如何高效流向用户进程' },
    ],
    defaultLabHint: '拖动「目标文件偏移」观察直接/一级/二级/三级索引高亮路径；切「磁盘调度」对比 SCAN 331 vs LOOK 299！',
  },
  {
    id: 'os_io_boot',
    subjectId: 'os',
    code: 'OS06',
    title: '设备管理、双缓冲与 SPOOLing',
    shortTitle: '缓冲与假脱机',
    weightLabel: '约 3-4 分 · 选择高频',
    accent: '#0891b2',
    cameraPos: [0, 8.6, 19.2],
    cameraTarget: [0, 0.5, 0],
    tagline: '直观看懂磁盘 T、拷贝 M、CPU 计算 C 的并行重叠 + SPOOLing 虚拟打印机',
    summary:
      '本模块用旋转 3D 磁盘 + 双透明玻璃缓冲槽直观解释「单缓冲 max(C,T)+M」vs「双缓冲 max(T,C+M)」的精确推导，并用 4 步演示 SPOOLing 假脱机如何把独占打印机虚拟成共享设备。',
    sections: [
      {
        title: '单缓冲 vs 双缓冲每块耗时公式（必考！）',
        points: [
          '设磁盘→缓冲区耗时 T，缓冲区→用户区耗时 M，CPU 处理耗时 C',
          '单缓冲稳态每块平均耗时 = max(C, T) + M（因为拷贝 M 时磁盘不能覆盖同一缓冲区！）',
          '双缓冲稳态每块平均耗时 = max(T, C + M)（两槽交替收发，当 T ≥ C+M 时吞吐直接打满磁盘上限！）',
        ],
      },
      {
        title: 'SPOOLing（假脱机技术）',
        points: [
          '在磁盘上开辟「输入井」与「输出井」，用预输入/缓输出进程把独占低速设备改造成多用户共享的虚拟设备',
          '特征：提高了 I/O 速度、将独占设备改造为共享设备、实现了虚拟设备功能',
        ],
      },
    ],
    formulas: [
      { label: '单缓冲每块', expr: 'max(C, T) + M', note: '首块+尾块注意边界' },
      { label: '双缓冲每块', expr: 'max(T, C + M)', note: 'T 与 (C+M) 完全重叠' },
    ],
    pitfalls: [
      {
        title: '把单缓冲公式错写成 max(C, T, M)！',
        detail: '在单缓冲里，数据从缓冲区拷入用户区(M)期间缓冲区正被占用，必须串行等待 M 结束，故是 max(C, T) + M！',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'io', label: '★ 跨科联动：计组 DMA', reason: '磁盘→缓冲区的数据搬运正是靠 DMA 周期挪用完成！' },
    ],
    defaultLabHint: '把 T 调为 10、M 调为 5、C 调为 5，对比单缓冲 15 vs 双缓冲 10 的吞吐飞跃！',
  },
  {
    id: 'os_story',
    subjectId: 'os',
    code: 'LINK',
    title: '★ 运行 ./408lab 到打印结果的一生',
    shortTitle: '操作系统串联',
    weightLabel: '融会贯通',
    accent: '#7c3aed',
    cameraPos: [13.5, 10.2, 16.5],
    cameraTarget: [0, 0.4, 0],
    tagline: '从敲下回车执行 ./408lab 到 SPOOLing 打印完成，9 步打通全部内核模块',
    summary:
      'OS 考点分散但本质都是围绕「一个进程如何安全高效地享用 CPU、内存、文件与 I/O」展开。本全景串联带你跟着 ./408lab 进程穿越全部 6 大内核子系统，把 35 分知识织成一张网！',
    sections: [
      {
        title: '四科终极大满贯闭环',
        points: [
          '计组(硬件底座) + 操作系统(资源管家) + 数据结构(算法骨架) + 计网(跨机通信)',
          '你现在已完整拥有 408 全部 4 门科目的 30 个 3D 交互实验室！',
        ],
      },
    ],
    formulas: [
      { label: '内核主线', expr: 'fork/PCB → 调度 → 缺页置换 → i-node → 磁盘寻道 → 双缓冲 → PV → 银行家 → SPOOLing', note: '覆盖 95% OS 综合考点' },
    ],
    pitfalls: [
      {
        title: '用户态切内核态必须经由硬件中断/异常/陷阱指令(TRAP)',
        detail: '普通程序绝对不能自己修改 PSW 中的特权级标志位！',
        level: 'high',
      },
    ],
    bridges: [
      { target: 'os_sync', label: '专项冲刺 PV 同步', reason: '重温 45 题必考信号量模板' },
      { target: 'os_mem', label: '专项冲刺虚拟内存', reason: '重温 Belady / Clock 与多级页表' },
    ],
    defaultLabHint: '点击「自动漫游内核」或手动切换 1~9 步，串起整本 408 操作系统！',
  },
];
