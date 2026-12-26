import React, { useEffect, useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { simulateSort } from '../../../utils/dsSim';
import { SIGNAL_COLORS } from '../../../types/course';
import { LabelBadge } from '../shared/HardwarePrimitives';
import { StudioBasePlate } from '../shared/NetworkPrimitives';
import { ArraySlot3D, DataNode3D, EdgeLink3D, PointerBeacon3D } from '../shared/DsPrimitives';

export const Ds7SortScene: React.FC = () => {
  const { algo, arrayInput, step, autoPlay } = useAppStore((s) => s.dsSortState);
  const updateDsSort = useAppStore((s) => s.updateDsSort);

  const initArr = useMemo(
    () => arrayInput.split(/[,，\s]+/).map(Number).filter((x) => Number.isFinite(x)).slice(0, 10),
    [arrayInput],
  );
  const sim = useMemo(() => simulateSort(algo, initArr), [algo, initArr]);
  const cur = sim.steps[Math.min(step, sim.steps.length - 1)];

  useEffect(() => {
    if (!autoPlay) return;
    const id = window.setInterval(() => {
      const s = useAppStore.getState().dsSortState;
      const next = (s.step + 1) % sim.steps.length;
      updateDsSort({ step: next, autoPlay: next === sim.steps.length - 1 ? false : true });
    }, 950);
    return () => window.clearInterval(id);
  }, [autoPlay, sim.steps.length, updateDsSort]);

  const n = cur.arr.length;
  const maxVal = Math.max(...cur.arr.map(Math.abs), 1);
  const isHeap = algo === 'heap';
  const gap = Math.min(1.26, 11.4 / Math.max(1, n));
  const startX = -((n - 1) * gap) / 2;

  // Compute elevated 3D Max-Heap Tree coordinates for Dual View!
  const heapNodes = useMemo(() => {
    if (!isHeap) return [];
    const len = cur.heapSize ?? n;
    const out: { idx: number; val: number; x: number; y: number; parent: number | null }[] = [];
    for (let i = 0; i < len; i++) {
      const level = Math.floor(Math.log2(i + 1));
      const posInLevel = i - ((1 << level) - 1);
      const countInLevel = 1 << level;
      const span = 9.4;
      const x = -span / 2 + ((posInLevel + 0.5) / countInLevel) * span;
      const y = 3.25 - level * 0.88;
      out.push({ idx: i, val: cur.arr[i], x, y, parent: i === 0 ? null : Math.floor((i - 1) / 2) });
    }
    return out;
  }, [isHeap, cur.arr, cur.heapSize, n]);

  return (
    <group>
      <StudioBasePlate
        size={[14.6, 0.22, 7.6]}
        title={isHeap ? 'DS07  //  HEAP SORT DUAL-VIEW (MAX-HEAP TREE + ARRAY BARS)' : `DS07  //  ${algo.toUpperCase()} SORT 3D ARENA (CLICK ANY BAR)`}
      />

      {/* Signature Dual-View: Live Elevated 3D Max-Heap Tree above array bars! */}
      {isHeap && heapNodes.length > 0 && (
        <group position={[0, 0, -1.65]}>
          {heapNodes.map((hn) => {
            if (hn.parent === null) return null;
            const p = heapNodes[hn.parent];
            if (!p) return null;
            return <EdgeLink3D key={`he-${hn.idx}`} from={[p.x, p.y, 0]} to={[hn.x, hn.y, 0]} color="#64748b" />;
          })}
          {heapNodes.map((hn) => {
            const isSwap = cur.swapping.includes(hn.idx);
            const isCmp = cur.comparing.includes(hn.idx);
            const accent = isSwap ? SIGNAL_COLORS.alert : isCmp ? SIGNAL_COLORS.ctrl : hn.idx === 0 ? SIGNAL_COLORS.cache : SIGNAL_COLORS.addr;
            return (
              <DataNode3D
                key={`hn-${hn.idx}`}
                position={[hn.x, hn.y, 0]}
                value={`${hn.val}`}
                subText={`[${hn.idx}]`}
                accent={accent}
                kind="puck"
                highlighted={isSwap || isCmp || hn.idx === 0}
                scale={0.76}
                inspect={{
                  id: `heap-node-${hn.idx}`,
                  title: `大根堆结点 A[${hn.idx}] = ${hn.val}`,
                  badge: hn.idx === 0 ? '当前堆顶最大值' : `父结点 [${Math.floor((hn.idx - 1) / 2)}]`,
                  accent,
                  summary: '完全二叉树采用顺序数组存储：下标 i 的左孩子在 2i+1、右孩子在 2i+2（0-based）。',
                  specs: [`当前堆大小：${cur.heapSize ?? n}`, '建堆时间 O(n)，总时间 O(n log n)，空间 O(1)'],
                  examTip: '408 必考：堆排序不稳定，适合从海量数据中筛选前 K 大/小元素 (Top-K)！',
                }}
              />
            );
          })}
        </group>
      )}

      {/* Extruded Aluminum Sorting Bar Array */}
      {cur.arr.map((val, idx) => {
        const x = startX + idx * gap;
        const maxBarH = isHeap ? 1.85 : 3.2;
        const h = Math.max(0.28, (Math.abs(val) / maxVal) * maxBarH);
        const isSwap = cur.swapping.includes(idx);
        const isCmp = cur.comparing.includes(idx);
        const isPivot = cur.pivot === idx;
        const isSorted = cur.sorted.includes(idx);
        const accent = isSorted
          ? SIGNAL_COLORS.data
          : isSwap
            ? SIGNAL_COLORS.alert
            : isPivot
              ? SIGNAL_COLORS.cache
              : isCmp
                ? SIGNAL_COLORS.ctrl
                : SIGNAL_COLORS.addr;

        return (
          <ArraySlot3D
            key={`bar-${idx}`}
            position={[x, 0.08, isHeap ? 1.35 : 0.0]}
            width={gap * 0.78}
            height={h}
            depth={0.86}
            value={`${val}`}
            indexLabel={`[${idx}]`}
            accent={accent}
            highlighted={isSwap || isCmp || isPivot || isSorted}
            inspect={{
              id: `sort-bar-${idx}`,
              title: `数组元素 A[${idx}] = ${val}`,
              badge: isSorted ? '已达最终有序位置' : isPivot ? '枢轴 pivot' : isSwap ? '正在交换/覆盖' : isCmp ? '正在比较' : '待排序',
              accent,
              summary: `${sim.meta.name}：${sim.meta.passGuarantee}`,
              specs: [
                `平均时间：${sim.meta.avgTime} · 最坏：${sim.meta.worstTime}`,
                `额外空间：${sim.meta.space} · 稳定性：${sim.meta.stable ? '稳定 ✓' : '不稳定 ✗'}`,
              ],
              examTip: '不稳定口诀：「快些选一堆朋友聊天吧」（快排/希尔/简单选择/堆排）！',
            }}
          />
        );
      })}

      {/* QuickSort / Binary Insertion Pointer Beacons */}
      {cur.low !== undefined && cur.low >= 0 && cur.low < n && (
        <PointerBeacon3D position={[startX + cur.low * gap, 1.5, isHeap ? 1.35 : 0.85]} label="low" color={SIGNAL_COLORS.addr} />
      )}
      {cur.high !== undefined && cur.high >= 0 && cur.high < n && (
        <PointerBeacon3D position={[startX + cur.high * gap, 1.5, isHeap ? 1.35 : -0.85]} label="high" color={SIGNAL_COLORS.alert} />
      )}

      <LabelBadge
        position={[0, isHeap ? 4.35 : 4.05, isHeap ? -1.4 : -0.8]}
        text={`${sim.meta.name} · 步骤 ${step + 1}/${sim.steps.length} · ${sim.meta.stable ? '稳定' : '不稳定'}`}
        subText={cur.note.slice(0, 28)}
        color={sim.meta.stable ? SIGNAL_COLORS.data : SIGNAL_COLORS.alert}
        alwaysShow
      />
    </group>
  );
};
