import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { SortAlgoId, calcOptimalMerge, simulateSort } from '../../../utils/dsSim';
import { CodeStepperBox } from './CodeStepperBox';

const SORT_BTNS: { id: SortAlgoId; label: string }[] = [
  { id: 'insertion', label: '直接插入' },
  { id: 'binary_insertion', label: '折半插入' },
  { id: 'shell', label: '希尔排序' },
  { id: 'bubble', label: '冒泡排序' },
  { id: 'quick', label: '快速排序' },
  { id: 'selection', label: '简单选择' },
  { id: 'heap', label: '堆排序 ★' },
  { id: 'merge', label: '二路归并' },
  { id: 'radix', label: '基数排序' },
];

export const Ds7SortLab: React.FC = () => {
  const s = useAppStore((st) => st.dsSortState);
  const update = useAppStore((st) => st.updateDsSort);

  const initArr = useMemo(
    () => s.arrayInput.split(/[,，\s]+/).map(Number).filter((x) => Number.isFinite(x)).slice(0, 10),
    [s.arrayInput],
  );
  const sim = useMemo(() => simulateSort(s.algo, initArr), [s.algo, initArr]);
  const safeStep = Math.min(s.step, sim.steps.length - 1);
  const cur = sim.steps[safeStep];

  const extRuns = useMemo(
    () => s.extRuns.split(/[,，\s]+/).map(Number).filter((x) => Number.isFinite(x) && x > 0),
    [s.extRuns],
  );
  const ext = useMemo(() => calcOptimalMerge(extRuns, s.extK), [extRuns, s.extK]);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-3 gap-1">
        {SORT_BTNS.map((b) => (
          <button
            key={b.id}
            onClick={() => update({ algo: b.id, step: 0, autoPlay: false })}
            className={`py-1.5 rounded-md border text-[10.5px] font-medium transition ${
              s.algo === b.id
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      {/* Complexity & Stability Card */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-2.5 flex flex-wrap items-center justify-between gap-1.5 text-[10.5px]">
        <span className="font-mono">平均 <b>{sim.meta.avgTime}</b> · 最坏 <b>{sim.meta.worstTime}</b></span>
        <span className="font-mono">空间 <b>{sim.meta.space}</b></span>
        <span className={`px-1.5 py-0.5 rounded font-semibold ${sim.meta.stable ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
          {sim.meta.stable ? '稳定 ✓' : '不稳定 ✗'}
        </span>
      </div>

      <input
        value={s.arrayInput}
        onChange={(e) => update({ arrayInput: e.target.value, step: 0, autoPlay: false })}
        className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
        placeholder="逗号分隔最多 10 个整数"
      />

      <CodeStepperBox
        step={safeStep}
        totalSteps={sim.steps.length}
        onChangeStep={(next) => update({ step: next, autoPlay: false })}
        note={cur.note}
        codeLines={sim.codeLines}
        activeCodeLine={cur.activeCodeLine}
        autoPlay={s.autoPlay}
        onToggleAutoPlay={() => update({ autoPlay: !s.autoPlay })}
      />

      {/* External Sorting Optimal k-Way Merge Dummy-Run Calculator */}
      <div className="rounded-xl border border-blue-200 dark:border-sky-500/30 bg-blue-50/60 dark:bg-sky-950/20 p-3 space-y-2">
        <div className="font-bold text-blue-900 dark:text-sky-300">外部排序 · 最佳 k 路归并虚段计算器</div>
        <div className="flex gap-2 items-center">
          <input
            value={s.extRuns}
            onChange={(e) => update({ extRuns: e.target.value })}
            className="flex-1 px-2 py-1 rounded border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-[11px]"
          />
          <select
            value={s.extK}
            onChange={(e) => update({ extK: Number(e.target.value) })}
            className="px-2 py-1 rounded border border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-[11px]"
          >
            {[2, 3, 4, 5].map((k) => (
              <option key={k} value={k}>{k} 路</option>
            ))}
          </select>
        </div>
        <div className="font-mono text-[10.5px] text-slate-700 dark:text-slate-200">
          需补 <b>{ext.dummyRunsNeeded}</b> 个虚段 · WPL = <b>{ext.wplReadsWrites}</b>（读写各 {ext.wplReadsWrites} 块）
        </div>
      </div>
    </div>
  );
};
