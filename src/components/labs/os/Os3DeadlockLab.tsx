import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { DEFAULT_BANKER, computeNeedMatrix, runBankerSafety, testBankerRequest } from '../../../utils/osSim';
import { CodeStepperBox } from '../ds/CodeStepperBox';

export const Os3DeadlockLab: React.FC = () => {
  const s = useAppStore((st) => st.osDeadlockState);
  const update = useAppStore((st) => st.updateOsDeadlock);

  const need = useMemo(() => computeNeedMatrix(DEFAULT_BANKER.max, DEFAULT_BANKER.allocation), []);
  const sim = useMemo(() => runBankerSafety(DEFAULT_BANKER.available, DEFAULT_BANKER.allocation, need), [need]);

  const handleTest = () => {
    const res = testBankerRequest(DEFAULT_BANKER.available, DEFAULT_BANKER.allocation, need, s.reqPid, [s.reqA, s.reqB, s.reqC]);
    update({ testResultMsg: res.reason });
  };

  return (
    <div className="space-y-3 text-xs">
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
        <div className="font-bold text-slate-900 dark:text-amber-300">银行家请求试分配校验器</div>
        <div className="flex gap-1">
          {[0, 1, 2, 3, 4].map((p) => (
            <button key={p} onClick={() => update({ reqPid: p, testResultMsg: null })} className={`flex-1 py-1 rounded border font-mono font-semibold ${s.reqPid === p ? 'bg-amber-600 border-amber-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
              P{p}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Req A', val: s.reqA, key: 'reqA' as const },
            { label: 'Req B', val: s.reqB, key: 'reqB' as const },
            { label: 'Req C', val: s.reqC, key: 'reqC' as const },
          ].map((item) => (
            <label key={item.key} className="space-y-0.5 text-[10px] font-mono">
              <div className="flex justify-between"><span>{item.label}</span><b>{item.val}</b></div>
              <input type="range" min={0} max={4} value={item.val} onChange={(e) => update({ [item.key]: Number(e.target.value), testResultMsg: null })} className="w-full" />
            </label>
          ))}
        </div>
        <div className="flex gap-1.5">
          <button onClick={() => update({ reqPid: 1, reqA: 1, reqB: 0, reqC: 2, testResultMsg: null })} className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px]">安全例 P1(1,0,2)</button>
          <button onClick={() => update({ reqPid: 0, reqA: 3, reqB: 3, reqC: 0, testResultMsg: null })} className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px]">危险例 P0(3,3,0)</button>
          <button onClick={handleTest} className="flex-1 py-1 rounded bg-amber-600 text-white font-semibold hover:bg-amber-700">验证安全性</button>
        </div>
        {s.testResultMsg && (
          <div className={`rounded-lg p-2 border text-[11px] leading-snug ${s.testResultMsg.startsWith('✅') ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-rose-50 border-rose-300 text-rose-900'}`}>
            {s.testResultMsg}
          </div>
        )}
      </div>

      <CodeStepperBox
        step={Math.min(s.step, sim.steps.length - 1)}
        totalSteps={sim.steps.length}
        onChangeStep={(next) => update({ step: next })}
        note={sim.steps[Math.min(s.step, sim.steps.length - 1)].note}
        codeLines={sim.codeLines}
        activeCodeLine={sim.steps[Math.min(s.step, sim.steps.length - 1)].activeCodeLine}
      />
    </div>
  );
};
