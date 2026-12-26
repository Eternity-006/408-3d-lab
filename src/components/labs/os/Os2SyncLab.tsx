import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { simulatePhilosophers, simulateProdCons, simulateReaderWriter } from '../../../utils/osSim';
import { CodeStepperBox } from '../ds/CodeStepperBox';

export const Os2SyncLab: React.FC = () => {
  const s = useAppStore((st) => st.osSyncState);
  const update = useAppStore((st) => st.updateOsSync);

  const pcSim = useMemo(() => simulateProdCons(4, s.badOrder), [s.badOrder]);
  const rwSim = useMemo(() => simulateReaderWriter(s.rwFair), [s.rwFair]);
  const phSim = useMemo(() => simulatePhilosophers(s.philStrategy), [s.philStrategy]);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        {[
          { id: 'prod_cons', label: '生产-消费' },
          { id: 'reader_writer', label: '读者-写者' },
          { id: 'philosophers', label: '哲学家' },
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => update({ mode: m.id as typeof s.mode })}
            className={`py-1.5 rounded-md font-medium ${s.mode === m.id ? 'bg-white dark:bg-rose-500/20 text-rose-700 dark:text-rose-200 shadow-sm border border-slate-200 dark:border-rose-400/40' : 'text-slate-600 dark:text-slate-400'}`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {s.mode === 'prod_cons' && (
        <div className="space-y-3">
          <button
            onClick={() => update({ badOrder: !s.badOrder, pcStep: 0 })}
            className={`w-full py-2 rounded-lg border font-semibold transition ${
              s.badOrder
                ? 'bg-rose-600 border-rose-600 text-white'
                : 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700'
            }`}
          >
            {s.badOrder ? '⚠ 正在演示错误顺序 (点击恢复正常)' : '点我颠倒 P(mutex) 顺序 → 触发经典死锁！'}
          </button>
          <CodeStepperBox
            step={Math.min(s.pcStep, pcSim.steps.length - 1)}
            totalSteps={pcSim.steps.length}
            onChangeStep={(next) => update({ pcStep: next })}
            note={pcSim.steps[Math.min(s.pcStep, pcSim.steps.length - 1)].note}
            codeLines={pcSim.codeLines}
            activeCodeLine={pcSim.steps[Math.min(s.pcStep, pcSim.steps.length - 1)].activeCodeLine}
            title="408 PV 信号量伪代码"
          />
        </div>
      )}

      {s.mode === 'reader_writer' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-1.5">
            <button onClick={() => update({ rwFair: true, rwStep: 0 })} className={`py-1.5 rounded border font-medium ${s.rwFair ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>读写公平 (防饿死)</button>
            <button onClick={() => update({ rwFair: false, rwStep: 0 })} className={`py-1.5 rounded border font-medium ${!s.rwFair ? 'bg-amber-600 border-amber-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>读优先 (写易饥饿)</button>
          </div>
          <CodeStepperBox
            step={Math.min(s.rwStep, rwSim.steps.length - 1)}
            totalSteps={rwSim.steps.length}
            onChangeStep={(next) => update({ rwStep: next })}
            note={rwSim.steps[Math.min(s.rwStep, rwSim.steps.length - 1)].note}
            codeLines={rwSim.codeLines}
            activeCodeLine={rwSim.steps[Math.min(s.rwStep, rwSim.steps.length - 1)].activeCodeLine}
          />
        </div>
      )}

      {s.mode === 'philosophers' && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-1">
            {[
              { id: 'naive_deadlock', label: '死锁反例' },
              { id: 'odd_even', label: '奇偶反序' },
              { id: 'limit_4', label: '限流4人' },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => update({ philStrategy: st.id as typeof s.philStrategy, philStep: 1 })}
                className={`py-1.5 rounded border text-[11px] font-medium ${
                  s.philStrategy === st.id ? 'bg-rose-600 border-rose-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
          <CodeStepperBox
            step={Math.min(s.philStep, phSim.steps.length - 1)}
            totalSteps={phSim.steps.length}
            onChangeStep={(next) => update({ philStep: next })}
            note={phSim.steps[Math.min(s.philStep, phSim.steps.length - 1)].note}
            codeLines={phSim.codeLines}
            activeCodeLine={phSim.steps[Math.min(s.philStep, phSim.steps.length - 1)].activeCodeLine}
          />
        </div>
      )}
    </div>
  );
};
