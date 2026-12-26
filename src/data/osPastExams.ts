import { PastExamPreset } from './pastExams';
import { useAppStore } from '../store/useAppStore';
import { OsModuleId } from '../types/course';

function launchOsExam(examId: string, moduleId: OsModuleId, setupFn: () => void) {
  const s = useAppStore.getState();
  s.setActiveSubject('os');
  setupFn();
  s.setActiveExamId(examId);
  s.setPastExamsModalOpen(false);
  s.setActiveModule(moduleId, 'lab');
}

export const OS_PAST_EXAMS: PastExamPreset[] = [
  {
    id: 'os-exam-2025-45',
    year: 2025,
    qNum: '第 45/46 题',
    title: 'PV 信号量复杂前驱/缓冲同步 + 多级页表与文件索引',
    targetModule: 'os_sync',
    accent: '#e11d48',
    tags: ['PV 信号量', '互斥/同步', '多级页表', 'i-node'],
    setup:
      '重点考查多并发线程间的前驱同步与临界区互斥（先同步 P 后互斥 P、初值设定），以及虚拟地址经页表转换、磁盘文件混合索引块数与访盘次数核算。',
    codeSnippet: `semaphore empty = N, full = 0, mutex = 1;
Producer() { P(empty); P(mutex); put(); V(mutex); V(full); }
Consumer() { P(full);  P(mutex); get(); V(mutex); V(empty); }`,
    subQuestions: [
      {
        q: '① 写 PV 大题最容易丢分的两个地方？',
        a: '一是忘记写信号量的初值与物理含义注释；二是把 P(mutex) 放在了 P(empty/full) 之前导致潜在死锁！',
      },
      {
        q: '② 已知 i-node 已在内存，访问二级间接索引块需读盘几次？',
        a: '读一级索引块(1) + 读二级索引块(1) + 读目标数据块(1) = 共 3 次访盘！',
      },
    ],
    actions: [
      {
        label: '载入 3D PV 死锁对比沙盘',
        accent: 'rose',
        run: () =>
          launchOsExam('os-exam-2025-45', 'os_sync', () => {
            useAppStore.getState().updateOsSync({ mode: 'prod_cons', badOrder: true, pcStep: 3 });
          }),
      },
      {
        label: '载入 3D i-node 混合索引塔',
        accent: 'emerald',
        run: () =>
          launchOsExam('os-exam-2025-45', 'os_file', () => {
            useAppStore.getState().updateOsFile({ mode: 'inode', blockBytes: 4096, addrBytes: 4, targetOffsetKB: 4200 });
          }),
      },
    ],
  },
  {
    id: 'os-exam-2024-45',
    year: 2024,
    qNum: '第 45 题',
    title: '多生产者多消费者 / 缓冲池 PV 同步与互斥建模',
    targetModule: 'os_sync',
    accent: '#7c3aed',
    tags: ['PV 同步', '容量限制', '防死锁'],
    setup:
      '给定共享缓冲区与多类读写/生产消费线程，要求合理定义互斥信号量与同步信号量初值，用规范 P/V 伪代码保证无数据覆盖且绝不发生死锁。',
    subQuestions: [
      {
        q: '① 多类进程同时争用单个缓冲区时，为何需要独立的 mutex=1？',
        a: 'empty/full 只限制总量，当 empty>1 时多个生产者可能同时写入同一槽位，必须用 mutex=1 保证任一时刻仅 1 个进程操作缓冲区指针！',
      },
    ],
    actions: [
      {
        label: '载入 3D 读者-写者公平闸',
        accent: 'purple',
        run: () =>
          launchOsExam('os-exam-2024-45', 'os_sync', () => {
            useAppStore.getState().updateOsSync({ mode: 'reader_writer', rwFair: true, rwStep: 2 });
          }),
      },
    ],
  },
  {
    id: 'os-exam-2023-46',
    year: 2023,
    qNum: '第 46 题',
    title: '请求分页虚拟内存、页面置换 (LRU / Clock) 与访存时间',
    targetModule: 'os_mem',
    accent: '#2563eb',
    tags: ['Belady 异常', 'Clock 置换', 'TLB + 页表'],
    setup:
      '结合虚实地址划分与物理页框数限制，分析连续访存序列下的缺页率、淘汰页面顺序（Clock 使用位扫描 / LRU 栈），以及缺页中断引发的磁盘换入开销。',
    subQuestions: [
      {
        q: '① 哪一种页面置换算法会出现「页框越多、缺页反而越多」的 Belady 异常？',
        a: '只有 FIFO（先进先出）！在序列 1,2,3,4,1,2,5,1,2,3,4,5 上，FIFO 3框缺页 9 次，4框反增至 10 次！',
      },
    ],
    actions: [
      {
        label: '载入 3D Belady 异常实景演示',
        accent: 'sky',
        run: () =>
          launchOsExam('os-exam-2023-46', 'os_mem', () => {
            useAppStore.getState().updateOsMem({
              mode: 'paging',
              pageAlgo: 'fifo',
              frameCount: 4,
              refInput: '1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5',
              pageStep: 6,
            });
          }),
      },
      {
        label: '载入 3D CLOCK 时钟表盘置换',
        accent: 'purple',
        run: () =>
          launchOsExam('os-exam-2023-46', 'os_mem', () => {
            useAppStore.getState().updateOsMem({ mode: 'paging', pageAlgo: 'clock', frameCount: 3, pageStep: 5 });
          }),
      },
    ],
  },
  {
    id: 'os-exam-2022-45',
    year: 2022,
    qNum: '第 45/46 题',
    title: '操作前驱图 PV 实现 + UNIX 索引节点与磁盘块读写',
    targetModule: 'os_file',
    accent: '#059669',
    tags: ['i-node 混合索引', '盘块寻址', '磁盘调度'],
    setup:
      '考查多道操作间严格的前驱依赖信号量（一条边一个信号量，初值 0），并要求按磁盘块大小与地址项字节数计算直接/一级/二级间接索引支持的最大文件长度。',
    subQuestions: [
      {
        q: '① 盘块 4KB、块地址 4B 时，单级间接索引能管理多少 MB？',
        a: '每块可存 4096/4 = 1024 个指针，故单级间接 = 1024 × 4KB = 4 MB；二级间接 = 1024² × 4KB = 4 GB！',
      },
    ],
    actions: [
      {
        label: '载入 3D SCAN / LOOK 磁盘调度尺',
        accent: 'emerald',
        run: () =>
          launchOsExam('os-exam-2022-45', 'os_file', () => {
            useAppStore.getState().updateOsFile({ mode: 'disk', diskAlgo: 'scan', diskDir: 'up', diskStep: 7 });
          }),
      },
    ],
  },
  {
    id: 'os-exam-2021-45',
    year: 2021,
    qNum: '第 45 题',
    title: '死锁避免与银行家算法安全性序列验证',
    targetModule: 'os_deadlock',
    accent: '#d97706',
    tags: ['银行家算法', '安全序列', 'Need = Max - Alloc'],
    setup:
      '给定系统当前可用资源 Available、最大需求 Max 与已分配 Allocation，要求计算 Need 矩阵、给出一条合法安全序列并判定某进程的新请求能否批准。',
    subQuestions: [
      {
        q: '① 为什么有时拒绝了“当前 Available 足够满足”的新请求？',
        a: '因为试分配后虽然眼前够给，但剩余 Work 无法让任何进程跑完释放资源，导致系统跌入不安全状态！',
      },
    ],
    actions: [
      {
        label: '载入 3D 银行家安全性校验台',
        accent: 'amber',
        run: () =>
          launchOsExam('os-exam-2021-45', 'os_deadlock', () => {
            useAppStore.getState().updateOsDeadlock({ reqPid: 1, reqA: 1, reqB: 0, reqC: 2, step: 5 });
          }),
      },
    ],
  },
  {
    id: 'os-exam-2020-45',
    year: 2020,
    qNum: '第 45 题',
    title: 'CPU 调度算法甘特图 + 平均周转时间与带权周转时间',
    targetModule: 'os_proc',
    accent: '#0891b2',
    tags: ['FCFS/SJF/RR', '周转时间', '带权周转'],
    setup:
      '比较抢占式与非抢占式调度（FCFS、SJF、SRTF、RR、HRRN）在相同到达与服务时间序列下的执行甘特图、平均周转时间与饥饿风险。',
    subQuestions: [
      {
        q: '① 哪一种算法在平均等待时间与平均周转时间上理论最优？',
        a: 'SJF（短作业优先）/ SRTF（抢占式最短剩余时间优先），缺点是长作业容易饿死。',
      },
    ],
    actions: [
      {
        label: '载入 3D CPU 调度甘特图',
        accent: 'sky',
        run: () =>
          launchOsExam('os-exam-2020-45', 'os_proc', () => {
            useAppStore.getState().updateOsProc({ mode: 'schedule', schedAlgo: 'srtf' });
          }),
      },
    ],
  },
];
