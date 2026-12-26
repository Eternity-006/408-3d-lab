import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { LinearMode, simulateLinkedList } from '../../../utils/dsSim';
import { CodeStepperBox } from './CodeStepperBox';

export const Ds1LinearLab: React.FC = () => {
  const lin = useAppStore((s) => s.dsLinearState);
  const update = useAppStore((s) => s.updateDsLinear);

  const sim = useMemo(
    () => simulateLinkedList(lin.mode, lin.values, lin.insertPos, lin.insertVal),
    [lin.mode, lin.values, lin.insertPos, lin.insertVal],
  );
  const safeStep = Math.min(lin.step, sim.steps.length - 1);
  const cur = sim.steps[safeStep];

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        {[
          { id: 'reverse', label: '原地逆置' },
          { id: 'midpoint', label: '快慢指针' },
          { id: 'seq_insert', label: '顺序表插入' },
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => update({ mode: m.id as LinearMode, step: 0 })}
            className={`py-1.5 rounded-md font-medium transition ${
              lin.mode === m.id
                ? 'bg-white dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 shadow-sm border border-slate-200 dark:border-emerald-400/40'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {lin.mode === 'seq_insert' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2">
          <label className="block space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-300">插入位序 k (1-based)</span>
              <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                k={lin.insertPos}（移 {lin.values.length - lin.insertPos + 1} 次）
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={lin.values.length + 1}
              value={lin.insertPos}
              onChange={(e) => update({ insertPos: Number(e.target.value), step: 0 })}
              className="w-full"
            />
          </label>
        </div>
      )}

      <CodeStepperBox
        step={safeStep}
        totalSteps={sim.steps.length}
        onChangeStep={(next) => update({ step: next })}
        note={cur.note}
        codeLines={sim.codeLines}
        activeCodeLine={cur.activeCodeLine}
      />
    </div>
  );
};
