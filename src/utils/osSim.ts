// 408 Operating Systems Pure-TypeScript Exact Simulation Engine
// Zero React/Three imports so it bundles cleanly into Node unit verification.

// ============================================================================
// 1. CPU SCHEDULING (FCFS / SJF / SRTF / RR / HRRN)
// ============================================================================

export type CpuSchedAlgo = 'fcfs' | 'sjf' | 'srtf' | 'rr' | 'hrrn';

export interface SchedProcess {
  id: string;
  arrive: number;
  burst: number;
}

export interface GanttSegment {
  pid: string;
  start: number;
  end: number;
}

export interface ProcessMetric {
  pid: string;
  arrive: number;
  burst: number;
  finish: number;
  turnaround: number;
  weightedTurnaround: number;
  wait: number;
}

export const DEFAULT_PROCESSES: SchedProcess[] = [
  { id: 'P1', arrive: 0, burst: 5 },
  { id: 'P2', arrive: 1, burst: 3 },
  { id: 'P3', arrive: 2, burst: 1 },
  { id: 'P4', arrive: 3, burst: 2 },
];

export function simulateCpuSchedule(
  algo: CpuSchedAlgo,
  processes: SchedProcess[] = DEFAULT_PROCESSES,
  quantum = 2,
) {
  const procs = processes.map((p) => ({ ...p }));
  const n = procs.length;
  const rem = procs.map((p) => p.burst);
  const finish = new Array<number>(n).fill(0);
  const segments: GanttSegment[] = [];

  const pushSeg = (pid: string, start: number, end: number) => {
    if (end <= start) return;
    const last = segments[segments.length - 1];
    if (last && last.pid === pid && last.end === start) {
      last.end = end;
    } else {
      segments.push({ pid, start, end });
    }
  };

  let t = 0;
  let done = 0;

  if (algo === 'fcfs' || algo === 'sjf' || algo === 'hrrn') {
    const completed = new Array<boolean>(n).fill(false);
    while (done < n) {
      const avail: number[] = [];
      for (let i = 0; i < n; i++) {
        if (!completed[i] && procs[i].arrive <= t) avail.push(i);
      }
      if (avail.length === 0) {
        t = Math.min(...procs.filter((_, i) => !completed[i]).map((p) => p.arrive));
        continue;
      }
      let pick = avail[0];
      if (algo === 'fcfs') {
        avail.sort((a, b) => procs[a].arrive - procs[b].arrive || a - b);
        pick = avail[0];
      } else if (algo === 'sjf') {
        avail.sort((a, b) => procs[a].burst - procs[b].burst || procs[a].arrive - procs[b].arrive);
        pick = avail[0];
      } else {
        // HRRN: R = (wait + burst) / burst = 1 + (t - arrive) / burst
        const ratio = (i: number) => (t - procs[i].arrive + procs[i].burst) / procs[i].burst;
        avail.sort((a, b) => ratio(b) - ratio(a) || procs[a].arrive - procs[b].arrive);
        pick = avail[0];
      }
      pushSeg(procs[pick].id, t, t + procs[pick].burst);
      t += procs[pick].burst;
      finish[pick] = t;
      completed[pick] = true;
      done++;
    }
  } else if (algo === 'srtf') {
    while (done < n) {
      const avail: number[] = [];
      for (let i = 0; i < n; i++) {
        if (rem[i] > 0 && procs[i].arrive <= t) avail.push(i);
      }
      if (avail.length === 0) {
        t++;
        continue;
      }
      avail.sort((a, b) => rem[a] - rem[b] || procs[a].arrive - procs[b].arrive);
      const pick = avail[0];
      pushSeg(procs[pick].id, t, t + 1);
      rem[pick]--;
      t++;
      if (rem[pick] === 0) {
        finish[pick] = t;
        done++;
      }
    }
  } else {
    // Round Robin (standard 408 queue order: newly arrived <= t enqueued before re-enqueueing preempted)
    const q = Math.max(1, Math.round(quantum));
    const ready: number[] = [];
    const added = new Array<boolean>(n).fill(false);
    const enqueueArrivals = (time: number) => {
      for (let i = 0; i < n; i++) {
        if (!added[i] && procs[i].arrive <= time) {
          ready.push(i);
          added[i] = true;
        }
      }
    };
    enqueueArrivals(0);
    while (done < n) {
      if (ready.length === 0) {
        t++;
        enqueueArrivals(t);
        continue;
      }
      const pick = ready.shift()!;
      const run = Math.min(q, rem[pick]);
      pushSeg(procs[pick].id, t, t + run);
      t += run;
      rem[pick] -= run;
      enqueueArrivals(t);
      if (rem[pick] > 0) {
        ready.push(pick);
      } else {
        finish[pick] = t;
        done++;
      }
    }
  }

  const metrics: ProcessMetric[] = procs.map((p, i) => {
    const turnaround = finish[i] - p.arrive;
    return {
      pid: p.id,
      arrive: p.arrive,
      burst: p.burst,
      finish: finish[i],
      turnaround,
      weightedTurnaround: turnaround / p.burst,
      wait: turnaround - p.burst,
    };
  });

  return {
    algo,
    segments,
    metrics,
    avgTurnaround: metrics.reduce((s, m) => s + m.turnaround, 0) / n,
    avgWeightedTurnaround: metrics.reduce((s, m) => s + m.weightedTurnaround, 0) / n,
    avgWait: metrics.reduce((s, m) => s + m.wait, 0) / n,
    totalTime: t,
  };
}

// ============================================================================
// 2. PROCESS SYNCHRONIZATION (PV Producer-Consumer / Reader-Writer / Philosophers)
// ============================================================================

export interface ProdConsStep {
  empty: number;
  full: number;
  mutex: number;
  buffer: (string | null)[];
  blockedProducers: number;
  blockedConsumers: number;
  deadlock: boolean;
  note: string;
  activeCodeLine: number;
}

export function simulateProdCons(bufferSize = 4, badOrder = false) {
  const N = Math.max(2, Math.min(6, bufferSize));
  const codeLines = badOrder
    ? [
        '// ⚠ 错误顺序：先 P(mutex) 再 P(empty/full) 必死锁！',
        'Producer() { P(mutex); P(empty); put(); V(mutex); V(full); }',
        'Consumer() { P(mutex); P(full);  get(); V(mutex); V(empty); }',
      ]
    : [
        `semaphore empty = ${N}, full = 0, mutex = 1;`,
        'Producer() { P(empty); P(mutex); put(); V(mutex); V(full); }',
        'Consumer() { P(full);  P(mutex); get(); V(mutex); V(empty); }',
      ];

  if (badOrder) {
    return {
      codeLines,
      steps: [
        {
          empty: 0,
          full: N,
          mutex: 1,
          buffer: Array.from({ length: N }, (_, i) => `D${i + 1}`),
          blockedProducers: 0,
          blockedConsumers: 0,
          deadlock: false,
          note: `缓冲区已满（empty=0, full=${N}, mutex=1），准备演示错误 PV 顺序引发的经典死锁！`,
          activeCodeLine: 1,
        },
        {
          empty: 0,
          full: N,
          mutex: 0,
          buffer: Array.from({ length: N }, (_, i) => `D${i + 1}`),
          blockedProducers: 0,
          blockedConsumers: 0,
          deadlock: false,
          note: '生产者错误地先执行 P(mutex)：成功拿走唯一互斥锁（mutex: 1→0）！',
          activeCodeLine: 2,
        },
        {
          empty: -1,
          full: N,
          mutex: 0,
          buffer: Array.from({ length: N }, (_, i) => `D${i + 1}`),
          blockedProducers: 1,
          blockedConsumers: 0,
          deadlock: false,
          note: '生产者再执行 P(empty)：empty=0 不足，被迫阻塞（empty→-1），但它还死死抱着 mutex=0！',
          activeCodeLine: 2,
        },
        {
          empty: -1,
          full: N - 1,
          mutex: -1,
          buffer: Array.from({ length: N }, (_, i) => `D${i + 1}`),
          blockedProducers: 1,
          blockedConsumers: 1,
          deadlock: true,
          note: '💥 死锁爆发！消费者试图执行 P(mutex) 也阻塞（mutex→-1），双方互相等待对方释放，系统彻底卡死！',
          activeCodeLine: 3,
        },
      ] as ProdConsStep[],
    };
  }

  return {
    codeLines,
    steps: [
      { empty: N, full: 0, mutex: 1, buffer: new Array<string | null>(N).fill(null), blockedProducers: 0, blockedConsumers: 0, deadlock: false, note: `初始状态：empty=${N}（空槽），full=0（数据），mutex=1（互斥锁）。`, activeCodeLine: 1 },
      { empty: N - 1, full: 0, mutex: 1, buffer: new Array<string | null>(N).fill(null), blockedProducers: 0, blockedConsumers: 0, deadlock: false, note: '生产者先执行同步操作 P(empty)：申请空槽（empty→3），此时尚未锁 mutex！', activeCodeLine: 2 },
      { empty: N - 1, full: 0, mutex: 0, buffer: new Array<string | null>(N).fill(null), blockedProducers: 0, blockedConsumers: 0, deadlock: false, note: '生产者再执行互斥操作 P(mutex)：进入临界区（mutex→0）。', activeCodeLine: 2 },
      { empty: N - 1, full: 1, mutex: 1, buffer: ['D1', ...new Array<string | null>(N - 1).fill(null)], blockedProducers: 0, blockedConsumers: 0, deadlock: false, note: '写入 D1 后执行 V(mutex) 解锁（→1），再执行 V(full) 唤醒消费者（full→1）。', activeCodeLine: 2 },
      { empty: N - 1, full: 0, mutex: 0, buffer: ['D1', ...new Array<string | null>(N - 1).fill(null)], blockedProducers: 0, blockedConsumers: 0, deadlock: false, note: '消费者先 P(full) 申请数据（full→0），再 P(mutex) 加锁准备读取。', activeCodeLine: 3 },
      { empty: N, full: 0, mutex: 1, buffer: new Array<string | null>(N).fill(null), blockedProducers: 0, blockedConsumers: 0, deadlock: false, note: '消费者取走 D1 后执行 V(mutex)、V(empty)，恢复初始无死锁安全循环！', activeCodeLine: 3 },
    ] as ProdConsStep[],
  };
}

export function simulateReaderWriter(fairMode = true) {
  const codeLines = fairMode
    ? [
        'semaphore rw = 1, mutex = 1, w = 1; int count = 0;',
        'Reader() { P(w); P(mutex); if(count++==0) P(rw); V(mutex); V(w); read(); ... }',
        'Writer() { P(w); P(rw); write(); V(rw); V(w); } // 读写公平防饿死！',
      ]
    : [
        'semaphore rw = 1, mutex = 1; int count = 0;',
        'Reader() { P(mutex); if(count++==0) P(rw); V(mutex); read(); ... }',
        'Writer() { P(rw); write(); V(rw); } // 读优先：写者易饥饿！',
      ];
  return {
    codeLines,
    steps: [
      { rw: 1, mutex: 1, w: 1, readCount: 0, writerWaiting: false, activeReaders: 0, note: '初始状态：共享文件空闲，rw=1, mutex=1, w=1。', activeCodeLine: 1 },
      { rw: 0, mutex: 1, w: 1, readCount: 1, writerWaiting: false, activeReaders: 1, note: '第 1 位读者进入：count 0→1，执行 P(rw) 锁住文件防止写者写入。', activeCodeLine: 2 },
      { rw: 0, mutex: 1, w: fairMode ? 0 : 1, readCount: 1, writerWaiting: true, activeReaders: 1, note: fairMode ? '写者到达执行 P(w) 占住公平闸门（w→0），阻塞后续新读者插队！' : '写者到达但被 P(rw) 阻塞；由于无公平闸 w，后续读者可继续源源不断插队！', activeCodeLine: 3 },
      { rw: 0, mutex: 1, w: fairMode ? 0 : 1, readCount: fairMode ? 1 : 2, writerWaiting: true, activeReaders: fairMode ? 1 : 2, note: fairMode ? '第 2 位读者到达但被 w=0 拦在门外排队，写者不会饿死！' : '第 2 位读者无视等待中的写者直接进入读区（readCount=2），写者陷入饥饿！', activeCodeLine: 2 },
      { rw: 1, mutex: 1, w: 1, readCount: 0, writerWaiting: false, activeReaders: 0, note: fairMode ? '第 1 位读者退出 V(rw)，等待的写者立刻获得写权限！' : '必须等所有读者全部离开后写者才可能执行。', activeCodeLine: 3 },
    ],
  };
}

export function simulatePhilosophers(strategy: 'naive_deadlock' | 'odd_even' | 'limit_4') {
  const codeLines =
    strategy === 'naive_deadlock'
      ? ['// ⚠ 每人都先拿左手筷子再拿右手筷子', 'P(chop[i]); P(chop[(i+1)%5]); // 循环等待死锁！', 'eat(); V(chop[i]); V(chop[(i+1)%5]);']
      : strategy === 'odd_even'
        ? ['// 奇数号先左后右，偶数号先右后左（破坏环路等待）', 'if (i%2==1) { P(left); P(right); }', 'else        { P(right); P(left); }']
        : ['semaphore count = 4; // 最多允许 4 人同时拿筷', 'P(count); P(left); P(right);', 'eat(); V(left); V(right); V(count);'];

  const steps =
    strategy === 'naive_deadlock'
      ? [
          { heldLeft: [false, false, false, false, false], eating: [false, false, false, false, false], deadlock: false, note: '初始状态：5 位哲学家都在思考，5 根筷子全部空闲。', activeCodeLine: 1 },
          { heldLeft: [true, true, true, true, true], eating: [false, false, false, false, false], deadlock: true, note: '💥 5 位哲学家同时拿起左手筷子，全部阻塞等待右手筷子，构成循环等待死锁！', activeCodeLine: 2 },
        ]
      : strategy === 'odd_even'
        ? [
            { heldLeft: [false, false, false, false, false], eating: [false, false, false, false, false], deadlock: false, note: '奇偶策略：破坏死锁“循环等待”条件。', activeCodeLine: 1 },
            { heldLeft: [false, true, false, true, false], eating: [false, true, false, true, false], deadlock: false, note: 'P1 与 P3 成功拿起一双筷子就餐！其余哲学家等待后依次完成，绝无死锁！', activeCodeLine: 2 },
          ]
        : [
            { heldLeft: [false, false, false, false, false], eating: [false, false, false, false, false], deadlock: false, note: '限流信号量 count=4：最多允许 4 人同时竞争 5 根筷子。', activeCodeLine: 1 },
            { heldLeft: [true, true, true, true, false], eating: [true, false, true, false, false], deadlock: false, note: '抽屉原理：至少有 1~2 位哲学家必能凑齐两根筷子就餐并释放，绝无死锁！', activeCodeLine: 2 },
          ];
  return { codeLines, steps };
}

// ============================================================================
// 3. DEADLOCK & BANKER'S ALGORITHM (408 Classic 5x3 Matrix)
// ============================================================================

export const DEFAULT_BANKER = {
  available: [3, 3, 2],
  max: [
    [7, 5, 3],
    [3, 2, 2],
    [9, 0, 2],
    [2, 2, 2],
    [4, 3, 3],
  ],
  allocation: [
    [0, 1, 0],
    [2, 0, 0],
    [3, 0, 2],
    [2, 1, 1],
    [0, 0, 2],
  ],
};

export function computeNeedMatrix(max: number[][], allocation: number[][]) {
  return max.map((row, i) => row.map((v, j) => v - allocation[i][j]));
}

export interface BankerStep {
  pickedP: number | null;
  workBefore: number[];
  workAfter: number[];
  finishMask: boolean[];
  safeSeqSoFar: number[];
  note: string;
  activeCodeLine: number;
}

export function runBankerSafety(
  available: number[],
  allocation: number[][],
  need: number[][],
) {
  const n = allocation.length;
  const m = available.length;
  const work = [...available];
  const finish = new Array<boolean>(n).fill(false);
  const safeSequence: number[] = [];
  const steps: BankerStep[] = [];

  const codeLines = [
    'Work = Available; Finish[0..n-1] = false;',
    'while (存在未完成进程 i 满足 Need[i] <= Work) {',
    '  Work += Allocation[i]; // 模拟回收其已占资源！',
    '  Finish[i] = true; safeSeq.push(i);',
    '}',
    'return all(Finish) ? SAFE : UNSAFE;',
  ];

  steps.push({
    pickedP: null,
    workBefore: [...work],
    workAfter: [...work],
    finishMask: [...finish],
    safeSeqSoFar: [],
    note: `安全性检查启动：初始可用资源 Work = [${work.join(', ')}]。`,
    activeCodeLine: 1,
  });

  let progress = true;
  while (progress) {
    progress = false;
    for (let i = 0; i < n; i++) {
      if (finish[i]) continue;
      const canRun = need[i].every((req, j) => req <= work[j]);
      if (canRun) {
        const before = [...work];
        for (let j = 0; j < m; j++) work[j] += allocation[i][j];
        finish[i] = true;
        safeSequence.push(i);
        progress = true;
        steps.push({
          pickedP: i,
          workBefore: before,
          workAfter: [...work],
          finishMask: [...finish],
          safeSeqSoFar: [...safeSequence],
          note: `选中 P${i}（Need [${need[i].join(',')}] ≤ Work [${before.join(',')}]）！完成并释放 Allocation [${allocation[i].join(',')}] → 新 Work = [${work.join(', ')}]。`,
          activeCodeLine: 3,
        });
      }
    }
  }

  const isSafe = finish.every(Boolean);
  steps.push({
    pickedP: null,
    workBefore: [...work],
    workAfter: [...work],
    finishMask: [...finish],
    safeSeqSoFar: [...safeSequence],
    note: isSafe
      ? `✅ 系统安全！存在安全序列：${safeSequence.map((p) => `P${p}`).join(' → ')}。`
      : `❌ 系统进入不安全状态（可能发生死锁），必须拒绝该请求并回滚！`,
    activeCodeLine: 6,
  });

  return { isSafe, safeSequence, steps, codeLines };
}

export function testBankerRequest(
  available: number[],
  allocation: number[][],
  need: number[][],
  pid: number,
  req: number[],
) {
  if (req.some((r, j) => r > need[pid][j])) {
    return { approved: false, reason: `拒绝：P${pid} 请求 [${req.join(',')}] 超过其剩余需求 Need [${need[pid].join(',')}]！`, safety: null };
  }
  if (req.some((r, j) => r > available[j])) {
    return { approved: false, reason: `阻塞等待：请求 [${req.join(',')}] 超过当前空闲资源 Available [${available.join(',')}]！`, safety: null };
  }
  const newAvail = available.map((v, j) => v - req[j]);
  const newAlloc = allocation.map((row, i) => (i === pid ? row.map((v, j) => v + req[j]) : [...row]));
  const newNeed = need.map((row, i) => (i === pid ? row.map((v, j) => v - req[j]) : [...row]));
  const safety = runBankerSafety(newAvail, newAlloc, newNeed);
  return {
    approved: safety.isSafe,
    reason: safety.isSafe
      ? `✅ 允许分配！试分配后找到安全序列：${safety.safeSequence.map((p) => `P${p}`).join(' → ')}。`
      : `❌ 拒绝并回滚！试分配后系统进入不安全状态，找不到安全序列！`,
    safety,
  };
}

// ============================================================================
// 4. VIRTUAL MEMORY PAGE REPLACEMENT (OPT / FIFO / LRU / CLOCK) & PARTITION ALLOC
// ============================================================================

export type PageAlgoId = 'opt' | 'fifo' | 'lru' | 'clock';

export interface PageStep {
  idx: number;
  page: number;
  frames: (number | null)[];
  useBits: number[];
  clockHand: number;
  hit: boolean;
  evicted: number | null;
  note: string;
  activeCodeLine: number;
}

export function simulatePageReplace(
  algo: PageAlgoId,
  refString: number[],
  frameCount: number,
) {
  const refs = refString.length > 0 ? refString.slice(0, 16) : [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
  const fCount = Math.max(2, Math.min(5, Math.round(frameCount)));
  const frames: (number | null)[] = new Array(fCount).fill(null);
  const useBits: number[] = new Array(fCount).fill(0);
  const loadTime: number[] = new Array(fCount).fill(-1);
  const lastUsed: number[] = new Array(fCount).fill(-1);
  let clockHand = 0;
  let faults = 0;
  let hits = 0;

  const codeLines =
    algo === 'opt'
      ? ['// OPT 最佳置换（理论下界，不可实际实现）', 'if (hit) continue;', 'if (hasEmpty) load(page);', 'else evict(未来最久不被访问的页面);']
      : algo === 'fifo'
        ? ['// FIFO 先进先出（⚠ 唯一会出现 Belady 异常！）', 'if (hit) continue;', 'if (hasEmpty) load(page);', 'else evict(最早装入内存的页面);']
        : algo === 'lru'
          ? ['// LRU 最近最久未使用（堆栈类算法，无 Belady 异常）', 'if (hit) updateLastUsed(page);', 'if (hasEmpty) load(page);', 'else evict(lastUsed 最小的页面);']
          : ['// CLOCK 时钟置换（LRU 低成本近似，使用位 useBit）', 'if (hit) { useBit[slot] = 1; continue; }', 'while (useBit[hand] == 1) { useBit[hand]=0; hand=(hand+1)%M; }', 'evict(hand); load(page); useBit[hand]=1; hand=(hand+1)%M;'];

  const steps: PageStep[] = [];

  refs.forEach((page, i) => {
    const hitIdx = frames.indexOf(page);
    if (hitIdx !== -1) {
      hits++;
      lastUsed[hitIdx] = i;
      useBits[hitIdx] = 1;
      steps.push({
        idx: i,
        page,
        frames: [...frames],
        useBits: [...useBits],
        clockHand,
        hit: true,
        evicted: null,
        note: `访问页 ${page}：✅ 命中物理页框 #${hitIdx}！${algo === 'clock' ? '将 useBit 置 1。' : ''}`,
        activeCodeLine: 2,
      });
      return;
    }

    faults++;
    const emptyIdx = frames.indexOf(null);
    if (emptyIdx !== -1) {
      frames[emptyIdx] = page;
      loadTime[emptyIdx] = i;
      lastUsed[emptyIdx] = i;
      useBits[emptyIdx] = 1;
      if (algo === 'clock') clockHand = (emptyIdx + 1) % fCount;
      steps.push({
        idx: i,
        page,
        frames: [...frames],
        useBits: [...useBits],
        clockHand,
        hit: false,
        evicted: null,
        note: `访问页 ${page}：缺页！直接装入空闲页框 #${emptyIdx}。`,
        activeCodeLine: 3,
      });
      return;
    }

    // Eviction needed
    let victim = 0;
    if (algo === 'fifo') {
      for (let f = 1; f < fCount; f++) if (loadTime[f] < loadTime[victim]) victim = f;
    } else if (algo === 'lru') {
      for (let f = 1; f < fCount; f++) if (lastUsed[f] < lastUsed[victim]) victim = f;
    } else if (algo === 'opt') {
      let farthest = -1;
      for (let f = 0; f < fCount; f++) {
        let nextUse = Infinity;
        for (let k = i + 1; k < refs.length; k++) {
          if (refs[k] === frames[f]) {
            nextUse = k;
            break;
          }
        }
        if (nextUse > farthest) {
          farthest = nextUse;
          victim = f;
        }
      }
    } else {
      // Clock algorithm
      while (useBits[clockHand] === 1) {
        useBits[clockHand] = 0;
        clockHand = (clockHand + 1) % fCount;
      }
      victim = clockHand;
    }

    const evicted = frames[victim];
    frames[victim] = page;
    loadTime[victim] = i;
    lastUsed[victim] = i;
    useBits[victim] = 1;
    if (algo === 'clock') clockHand = (victim + 1) % fCount;

    steps.push({
      idx: i,
      page,
      frames: [...frames],
      useBits: [...useBits],
      clockHand,
      hit: false,
      evicted,
      note: `访问页 ${page}：缺页！淘汰页框 #${victim} 中的页 ${evicted}，换入页 ${page}。`,
      activeCodeLine: 4,
    });
  });

  return {
    algo,
    refs,
    frameCount: fCount,
    steps,
    faults,
    hits,
    faultRate: faults / refs.length,
    codeLines,
  };
}

export interface RamPartition {
  id: number;
  sizeKB: number;
  free: boolean;
  startKB: number;
}

export const DEFAULT_PARTITIONS: RamPartition[] = [
  { id: 0, sizeKB: 100, free: true, startKB: 0 },
  { id: 1, sizeKB: 60, free: false, startKB: 100 },
  { id: 2, sizeKB: 40, free: true, startKB: 160 },
  { id: 3, sizeKB: 80, free: false, startKB: 200 },
  { id: 4, sizeKB: 180, free: true, startKB: 280 },
  { id: 5, sizeKB: 50, free: false, startKB: 460 },
  { id: 6, sizeKB: 70, free: true, startKB: 510 },
];

export function simulatePartitionAlloc(
  algo: 'first' | 'best' | 'worst' | 'next',
  requestKB: number,
  lastPos = 2,
) {
  const freeHoles = DEFAULT_PARTITIONS.filter((p) => p.free && p.sizeKB >= requestKB);
  if (freeHoles.length === 0) {
    return { chosenId: -1, remainKB: 0, note: `分配失败：没有任何连续空闲分区 ≥ ${requestKB} KB（外部碎片！）。` };
  }
  let chosen = freeHoles[0];
  if (algo === 'best') {
    chosen = [...freeHoles].sort((a, b) => a.sizeKB - b.sizeKB)[0];
  } else if (algo === 'worst') {
    chosen = [...freeHoles].sort((a, b) => b.sizeKB - a.sizeKB)[0];
  } else if (algo === 'next') {
    const after = freeHoles.find((p) => p.id >= lastPos);
    chosen = after ?? freeHoles[0];
  }
  return {
    chosenId: chosen.id,
    remainKB: chosen.sizeKB - requestKB,
    note: `选中空闲区 #${chosen.id}（${chosen.sizeKB}KB，起址 ${chosen.startKB}KB），分配 ${requestKB}KB 后剩余 ${chosen.sizeKB - requestKB}KB。`,
  };
}

// ============================================================================
// 5. UNIX HYBRID INDEX i-node & DISK SCHEDULING (FCFS / SSTF / SCAN / CSCAN / LOOK)
// ============================================================================

export function calcUnixInode(
  blockBytes: number,
  addrBytes: number,
  directCount = 10,
  singleCount = 1,
  doubleCount = 1,
  tripleCount = 1,
  targetOffsetKB = 64,
) {
  const entriesPerBlock = Math.floor(blockBytes / addrBytes);
  const directBlocks = directCount;
  const singleBlocks = singleCount * entriesPerBlock;
  const doubleBlocks = doubleCount * entriesPerBlock * entriesPerBlock;
  const tripleBlocks = tripleCount * entriesPerBlock * entriesPerBlock * entriesPerBlock;
  const totalBlocks = directBlocks + singleBlocks + doubleBlocks + tripleBlocks;

  const targetBlockIdx = Math.floor((targetOffsetKB * 1024) / blockBytes);
  let hitTier: 'direct' | 'single' | 'double' | 'triple' | 'overflow' = 'direct';
  let diskReads = 1;
  if (targetBlockIdx < directBlocks) {
    hitTier = 'direct';
    diskReads = 1;
  } else if (targetBlockIdx < directBlocks + singleBlocks) {
    hitTier = 'single';
    diskReads = 2;
  } else if (targetBlockIdx < directBlocks + singleBlocks + doubleBlocks) {
    hitTier = 'double';
    diskReads = 3;
  } else if (targetBlockIdx < totalBlocks) {
    hitTier = 'triple';
    diskReads = 4;
  } else {
    hitTier = 'overflow';
    diskReads = 0;
  }

  return {
    blockBytes,
    addrBytes,
    entriesPerBlock,
    directBlocks,
    singleBlocks,
    doubleBlocks,
    tripleBlocks,
    directBytes: directBlocks * blockBytes,
    singleBytes: singleBlocks * blockBytes,
    doubleBytes: doubleBlocks * blockBytes,
    tripleBytes: tripleBlocks * blockBytes,
    totalBytes: totalBlocks * blockBytes,
    targetBlockIdx,
    hitTier,
    diskReads, // assuming i-node is already loaded in memory!
  };
}

export type DiskAlgoId = 'fcfs' | 'sstf' | 'scan' | 'cscan' | 'look';

export const DEFAULT_DISK_REQUESTS = [98, 183, 37, 122, 14, 124, 65, 67];

export function simulateDiskSchedule(
  algo: DiskAlgoId,
  startCyl = 53,
  requests: number[] = DEFAULT_DISK_REQUESTS,
  direction: 'up' | 'down' = 'up',
  maxCyl = 199,
) {
  const reqs = [...requests];
  const sequence: { cyl: number; delta: number; isBoundary?: boolean }[] = [];
  let cur = startCyl;
  const push = (cyl: number, isBoundary = false) => {
    sequence.push({ cyl, delta: Math.abs(cyl - cur), isBoundary });
    cur = cyl;
  };

  let codeLines: string[] = [];

  if (algo === 'fcfs') {
    codeLines = ['// FCFS 先来先服务：按请求到达顺序移动磁头', 'for (cyl : requests) seek(cyl); // 公平但寻道长'];
    for (const c of reqs) push(c);
  } else if (algo === 'sstf') {
    codeLines = ['// SSTF 最短寻道优先：贪心选距当前最近的磁道（可能饥饿）', 'while (rem.size() > 0) seek(closest(cur, rem));'];
    const rem = [...reqs];
    while (rem.length > 0) {
      let best = 0;
      for (let i = 1; i < rem.length; i++) {
        if (Math.abs(rem[i] - cur) < Math.abs(rem[best] - cur)) best = i;
      }
      push(rem.splice(best, 1)[0]);
    }
  } else if (algo === 'scan' || algo === 'look') {
    codeLines =
      algo === 'scan'
        ? [`// SCAN 电梯算法：必须摸到磁盘边界 (${direction === 'up' ? maxCyl : 0}) 再折返`, '沿方向服务 → 触边界 → 反向服务剩余请求;']
        : ['// LOOK 算法：只需到达最远请求处即折返（不摸空边界！）', '沿方向服务 → 至最远请求 → 反向服务剩余请求;'];
    const high = reqs.filter((c) => c >= startCyl).sort((a, b) => a - b);
    const low = reqs.filter((c) => c < startCyl).sort((a, b) => b - a);
    if (direction === 'up') {
      high.forEach((c) => push(c));
      if (algo === 'scan' && low.length > 0 && cur !== maxCyl) push(maxCyl, true);
      low.forEach((c) => push(c));
    } else {
      low.forEach((c) => push(c));
      if (algo === 'scan' && high.length > 0 && cur !== 0) push(0, true);
      high.forEach((c) => push(c));
    }
  } else {
    // C-SCAN circular elevator
    codeLines = ['// C-SCAN 循环扫描：单向服务，回程直接返回另一端不服务', '沿方向服务 → 触端 → 跳回另一端继续同向服务;'];
    const high = reqs.filter((c) => c >= startCyl).sort((a, b) => a - b);
    const low = reqs.filter((c) => c < startCyl).sort((a, b) => a - b);
    if (direction === 'up') {
      high.forEach((c) => push(c));
      if (low.length > 0) {
        push(maxCyl, true);
        push(0, true);
        low.forEach((c) => push(c));
      }
    } else {
      low.reverse().forEach((c) => push(c));
      if (high.length > 0) {
        push(0, true);
        push(maxCyl, true);
        high.reverse().forEach((c) => push(c));
      }
    }
  }

  const totalSeek = sequence.reduce((s, item) => s + item.delta, 0);
  return {
    algo,
    startCyl,
    maxCyl,
    sequence,
    totalSeek,
    avgSeek: reqs.length > 0 ? totalSeek / reqs.length : 0,
    codeLines,
  };
}

// ============================================================================
// 6. I/O SINGLE / DOUBLE BUFFERING
// ============================================================================

export function calcBufferTime(T: number, M: number, C: number, blocks = 10) {
  const n = Math.max(1, Math.round(blocks));
  const singlePerBlock = Math.max(C, T) + M;
  const doublePerBlock = Math.max(T, C + M);
  const singleTotal = T + M + (n - 1) * singlePerBlock + C;
  const doubleTotal = T + (n - 1) * doublePerBlock + M + C;
  return {
    T,
    M,
    C,
    blocks: n,
    singlePerBlock,
    doublePerBlock,
    singleTotal,
    doubleTotal,
    speedup: singleTotal / Math.max(1, doubleTotal),
  };
}
