import {
  CacheMapping,
  CacheReplace,
  CacheWritePolicy,
} from '../store/useAppStore';

export interface CacheConfig {
  mapping: CacheMapping;
  replacePolicy: CacheReplace;
  writePolicy: CacheWritePolicy;
  totalLines: number; // e.g. 8 or 16
  blockBytes: number; // e.g. 16, 32, 64
  memAddrBits: number; // e.g. 16 or 32
}

export interface CacheLineSnapshot {
  setIndex: number;
  wayIndex: number;
  valid: boolean;
  dirty: boolean;
  tag: number;
  tagHex: string;
  blockId: number;
  lruAge: number;
  fifoOrder: number;
  justAccessed: boolean;
  justHit: boolean;
  justEvicted: boolean;
}

export interface CacheStepResult {
  step: number;
  rawInput: string;
  isWrite: boolean;
  blockId: number;
  byteAddr: number;
  tag: number;
  tagBin: string;
  index: number;
  indexBin: string;
  offsetBin: string;
  hit: boolean;
  hitWay: number | null;
  evictedBlock: number | null;
  writeBackOccurred: boolean;
  targetSet: number;
  targetWay: number;
  lines: CacheLineSnapshot[];
  note: string;
}

export interface CacheCapacityBreakdown {
  ways: number;
  numSets: number;
  offsetBits: number;
  indexBits: number;
  tagBits: number;
  validBitsPerLine: number;
  dirtyBitsPerLine: number;
  replaceBitsPerLine: number;
  dataBitsPerLine: number;
  totalBitsPerLine: number;
  totalBits: number;
  totalBytes: number;
  dataOnlyBytes: number;
  overheadBits: number;
  formulaStr: string;
}

export interface CacheSimOutput {
  config: CacheConfig;
  breakdown: CacheCapacityBreakdown;
  steps: CacheStepResult[];
  hitCount: number;
  missCount: number;
  hitRate: number;
  amatCycles: number;
}

export function calcCacheBreakdown(config: CacheConfig): CacheCapacityBreakdown {
  const ways =
    config.mapping === 'direct'
      ? 1
      : config.mapping === 'set2'
        ? 2
        : config.mapping === 'set4'
          ? 4
          : config.totalLines;
  const numSets = Math.max(1, Math.floor(config.totalLines / ways));
  const offsetBits = Math.round(Math.log2(config.blockBytes));
  const indexBits = Math.round(Math.log2(numSets));
  const tagBits = Math.max(1, config.memAddrBits - indexBits - offsetBits);

  const validBitsPerLine = 1;
  const dirtyBitsPerLine = config.writePolicy === 'wb' ? 1 : 0;
  // 408 classic rule: direct-mapped has 0 replacement bits; k-way uses log2(k) bits for LRU/FIFO
  const replaceBitsPerLine = ways <= 1 ? 0 : Math.ceil(Math.log2(ways));
  const dataBitsPerLine = config.blockBytes * 8;
  const totalBitsPerLine =
    validBitsPerLine + dirtyBitsPerLine + replaceBitsPerLine + tagBits + dataBitsPerLine;
  const totalBits = totalBitsPerLine * config.totalLines;
  const overheadBits = totalBits - dataBitsPerLine * config.totalLines;

  const parts = [
    `有效位 ${validBitsPerLine}`,
    ...(dirtyBitsPerLine ? [`脏位 ${dirtyBitsPerLine}`] : []),
    ...(replaceBitsPerLine ? [`替换位 ${replaceBitsPerLine}`] : []),
    `Tag ${tagBits}`,
    `数据 ${dataBitsPerLine}`,
  ];

  return {
    ways,
    numSets,
    offsetBits,
    indexBits,
    tagBits,
    validBitsPerLine,
    dirtyBitsPerLine,
    replaceBitsPerLine,
    dataBitsPerLine,
    totalBitsPerLine,
    totalBits,
    totalBytes: totalBits / 8,
    dataOnlyBytes: (dataBitsPerLine * config.totalLines) / 8,
    overheadBits,
    formulaStr: `${config.totalLines} 行 × (${parts.join(' + ')}) = ${totalBits.toLocaleString()} bits`,
  };
}

export function parseTrace(input: string): { raw: string; blockId: number; isWrite: boolean }[] {
  const tokens = input
    .split(/[\s,;，；]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  const out: { raw: string; blockId: number; isWrite: boolean }[] = [];
  for (const tok of tokens) {
    const isWrite = /^w[:\-]?/i.test(tok);
    const cleaned = tok.replace(/^[rw][:\-]?/i, '');
    const num = cleaned.startsWith('0x') || cleaned.startsWith('0X')
      ? parseInt(cleaned, 16)
      : parseInt(cleaned, 10);
    if (!Number.isNaN(num) && num >= 0) {
      out.push({ raw: tok, blockId: num, isWrite });
    }
  }
  return out.length > 0 ? out : [{ raw: '0', blockId: 0, isWrite: false }];
}

export function simulateCache(config: CacheConfig, traceInput: string): CacheSimOutput {
  const breakdown = calcCacheBreakdown(config);
  const accesses = parseTrace(traceInput);

  interface InternalLine {
    valid: boolean;
    dirty: boolean;
    tag: number;
    blockId: number;
    lastUsed: number;
    insertedAt: number;
  }

  const state: InternalLine[][] = Array.from({ length: breakdown.numSets }, () =>
    Array.from({ length: breakdown.ways }, () => ({
      valid: false,
      dirty: false,
      tag: 0,
      blockId: -1,
      lastUsed: -1,
      insertedAt: -1,
    })),
  );

  const steps: CacheStepResult[] = [];
  let hitCount = 0;

  accesses.forEach((acc, idx) => {
    const setIndex = breakdown.numSets === 1 ? 0 : acc.blockId % breakdown.numSets;
    const tag = Math.floor(acc.blockId / breakdown.numSets);
    const setLines = state[setIndex];

    let hitWay: number | null = null;
    for (let w = 0; w < breakdown.ways; w++) {
      if (setLines[w].valid && setLines[w].tag === tag) {
        hitWay = w;
        break;
      }
    }

    let hit = false;
    let targetWay = 0;
    let evictedBlock: number | null = null;
    let writeBackOccurred = false;
    let note = '';

    if (hitWay !== null) {
      hit = true;
      hitCount++;
      targetWay = hitWay;
      setLines[hitWay].lastUsed = idx;
      if (acc.isWrite && config.writePolicy === 'wb') {
        setLines[hitWay].dirty = true;
        note = `写命中 组${setIndex} 路${hitWay}（置脏位 Dirty=1，写回策略暂不写主存）`;
      } else if (acc.isWrite) {
        note = `写命中 组${setIndex} 路${hitWay}（写直达同步更新主存）`;
      } else {
        note = `读命中 组${setIndex} 路${hitWay}（Tag=${tag} 匹配）`;
      }
    } else if (acc.isWrite && config.writePolicy === 'wt') {
      // 408 classic pairing: Write-Through + No-Write-Allocate
      targetWay = -1;
      note = `写缺失（写直达 + 非写分配）：直接写入主存块 ${acc.blockId}，不调入 Cache`;
    } else {
      // Find empty line first (Read miss, or Write miss under Write-Back + Write-Allocate)
      const emptyWay = setLines.findIndex((l) => !l.valid);
      if (emptyWay !== -1) {
        targetWay = emptyWay;
        note = `缺失（冷启动）：装入 组${setIndex} 路${targetWay}`;
      } else {
        // Choose victim by LRU or FIFO
        let victim = 0;
        for (let w = 1; w < breakdown.ways; w++) {
          if (config.replacePolicy === 'lru') {
            if (setLines[w].lastUsed < setLines[victim].lastUsed) victim = w;
          } else {
            if (setLines[w].insertedAt < setLines[victim].insertedAt) victim = w;
          }
        }
        targetWay = victim;
        evictedBlock = setLines[victim].blockId;
        if (config.writePolicy === 'wb' && setLines[victim].dirty) {
          writeBackOccurred = true;
        }
        note = `缺失（${config.replacePolicy.toUpperCase()} 替换）：淘汰块 ${evictedBlock}${
          writeBackOccurred ? '（脏块写回主存）' : ''
        }，装入块 ${acc.blockId} 至 组${setIndex} 路${targetWay}`;
      }

      setLines[targetWay] = {
        valid: true,
        dirty: acc.isWrite && config.writePolicy === 'wb',
        tag,
        blockId: acc.blockId,
        lastUsed: idx,
        insertedAt: idx,
      };
    }

    // Build snapshot
    const snapshot: CacheLineSnapshot[] = [];
    for (let s = 0; s < breakdown.numSets; s++) {
      for (let w = 0; w < breakdown.ways; w++) {
        const l = state[s][w];
        const isTarget = targetWay >= 0 && s === setIndex && w === targetWay;
        snapshot.push({
          setIndex: s,
          wayIndex: w,
          valid: l.valid,
          dirty: l.dirty,
          tag: l.tag,
          tagHex: l.valid ? `0x${l.tag.toString(16).toUpperCase()}` : '--',
          blockId: l.blockId,
          lruAge: l.lastUsed >= 0 ? idx - l.lastUsed : -1,
          fifoOrder: l.insertedAt,
          justAccessed: isTarget,
          justHit: isTarget && hit,
          justEvicted: isTarget && evictedBlock !== null,
        });
      }
    }

    const tagBin = tag.toString(2).padStart(Math.min(breakdown.tagBits, 8), '0');
    const indexBin =
      breakdown.indexBits > 0
        ? setIndex.toString(2).padStart(breakdown.indexBits, '0')
        : '';
    const offsetBin = '0'.repeat(Math.min(breakdown.offsetBits, 6));

    steps.push({
      step: idx,
      rawInput: acc.raw,
      isWrite: acc.isWrite,
      blockId: acc.blockId,
      byteAddr: acc.blockId * config.blockBytes,
      tag,
      tagBin,
      index: setIndex,
      indexBin,
      offsetBin,
      hit,
      hitWay,
      evictedBlock,
      writeBackOccurred,
      targetSet: setIndex,
      targetWay,
      lines: snapshot,
      note,
    });
  });

  const total = steps.length;
  const missCount = total - hitCount;
  const hitRate = total > 0 ? hitCount / total : 0;
  // Assume Hit Time = 1 cycle, Miss Penalty = 20 cycles
  const amatCycles = 1 + (1 - hitRate) * 20;

  return {
    config,
    breakdown,
    steps,
    hitCount,
    missCount,
    hitRate,
    amatCycles,
  };
}
