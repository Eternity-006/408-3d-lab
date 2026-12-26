import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { PageAlgoId, simulatePageReplace, simulatePartitionAlloc } from '../../../utils/osSim';
import { CodeStepperBox } from '../ds/CodeStepperBox';

export const Os4MemLab: React.FC = () => {
  const s = useAppStore((st) => st.osMemState);
  const update = useAppStore((st) => st.updateOsMem);

  const refs = useMemo(
    () => s.refInput.split(/[,，\s]+/).map(Number).filter((x) => Number.isFinite(x)).slice(0, 16),
    [s.refInput],
  );
  const sim = useMemo(() => simulatePageReplace(s.pageAlgo, refs, s.frameCount), [s.pageAlgo, refs, s.frameCount]);
  const fifo3 = useMemo(() => simulatePageReplace('fifo', refs, 3).faults, [refs]);
  const fifo4 = useMemo(() => simulatePageReplace('fifo', refs, 4).faults, [refs]);
  const alloc = simulatePartitionAlloc(s.allocAlgo, s.allocReqKB);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        <button onClick={() => update({ mode: 'paging' })} className={`py-1.5 rounded-md font-medium ${s.mode === 'paging' ? 'bg-white dark:bg-blue-500/20 text-blue-700 dark:text-sky-200 shadow-sm border border-slate-200 dark:border-sky-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          页面置换
        </button>
        <button onClick={() => update({ mode: 'alloc' })} className={`py-1.5 rounded-md font-medium ${s.mode === 'alloc' ? 'bg-white dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 shadow-sm border border-slate-200 dark:border-emerald-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          动态分区分配
        </button>
      </div>

      {s.mode === 'paging' ? (
        <div className="space-y-3">
          <div className="grid grid-cols-4 gap-1">
            {(['opt', 'fifo', 'lru', 'clock'] as PageAlgoId[]).map((a) => (
              <button
                key={a}
                onClick={() => update({ pageAlgo: a })}
                className={`py-1.5 rounded border text-[10.5px] font-semibold uppercase ${
                  s.pageAlgo === a ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            {[3, 4].map((fc) => (
              <button
                key={fc}
                onClick={() => update({ frameCount: fc })}
                className={`px-3 py-1 rounded border font-mono text-[11px] font-semibold ${
                  s.frameCount === fc ? 'bg-rose-600 border-rose-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {fc} 页框
              </button>
            ))}
            <button
              onClick={() =>
                update({
                  pageAlgo: 'fifo',
                  refInput: '1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5',
                  frameCount: s.frameCount === 3 ? 4 : 3,
                })
              }
              className="flex-1 py-1 rounded bg-amber-50 border border-amber-300 text-amber-900 font-semibold text-[10.5px]"
            >
              Belady 异常演示 (3→4: {fifo3}→{fifo4})
            </button>
          </div>
          <input
            value={s.refInput}
            onChange={(e) => update({ refInput: e.target.value, pageStep: 0 })}
            className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
          />
          <CodeStepperBox
            step={Math.min(s.pageStep, sim.steps.length - 1)}
            totalSteps={sim.steps.length}
            onChangeStep={(next) => update({ pageStep: next })}
            note={sim.steps[Math.min(s.pageStep, sim.steps.length - 1)].note}
            codeLines={sim.codeLines}
            activeCodeLine={sim.steps[Math.min(s.pageStep, sim.steps.length - 1)].activeCodeLine}
          />
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
          <div className="grid grid-cols-4 gap-1">
            {[
              { id: 'first', label: '首次' },
              { id: 'best', label: '最佳' },
              { id: 'worst', label: '最坏' },
              { id: 'next', label: '邻近' },
            ].map((a) => (
              <button
                key={a.id}
                onClick={() => update({ allocAlgo: a.id as typeof s.allocAlgo })}
                className={`py-1.5 rounded border text-[11px] font-medium ${
                  s.allocAlgo === a.id ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
          <label className="block space-y-1">
            <div className="flex justify-between"><span>申请分区大小</span><span className="font-mono font-bold text-emerald-700">{s.allocReqKB} KB</span></div>
            <input type="range" min={10} max={200} step={10} value={s.allocReqKB} onChange={(e) => update({ allocReqKB: Number(e.target.value) })} className="w-full" />
          </label>
          <div className="rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 text-[11px]">
            {alloc.note}
          </div>
        </div>
      )}
    </div>
  );
};
