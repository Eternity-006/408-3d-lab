import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { HashMethod, buildBinarySearchTree, simulateHashTable } from '../../../utils/dsSim';

export const Ds6SearchLab: React.FC = () => {
  const s = useAppStore((st) => st.dsSearchState);
  const update = useAppStore((st) => st.updateDsSearch);

  const keys = useMemo(
    () => s.hashKeys.split(/[,，\s]+/).map(Number).filter((x) => Number.isFinite(x)),
    [s.hashKeys],
  );
  const hashSim = useMemo(() => simulateHashTable(keys, s.tableSize, s.modP, s.hashMethod), [keys, s.tableSize, s.modP, s.hashMethod]);
  const bstArr = useMemo(() => [7, 10, 13, 16, 19, 29, 32, 33, 37, 41, 43], []);
  const bst = useMemo(() => buildBinarySearchTree(bstArr, s.midMode), [bstArr, s.midMode]);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        <button
          onClick={() => update({ mode: 'hash' })}
          className={`py-1.5 rounded-md font-medium ${s.mode === 'hash' ? 'bg-white dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 shadow-sm border border-slate-200 dark:border-amber-400/40' : 'text-slate-600 dark:text-slate-400'}`}
        >
          散列表冲突与 ASL
        </button>
        <button
          onClick={() => update({ mode: 'bst_decision' })}
          className={`py-1.5 rounded-md font-medium ${s.mode === 'bst_decision' ? 'bg-white dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 shadow-sm border border-slate-200 dark:border-emerald-400/40' : 'text-slate-600 dark:text-slate-400'}`}
        >
          折半判定树
        </button>
      </div>

      {s.mode === 'hash' ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
            <div className="grid grid-cols-3 gap-1">
              {[
                { id: 'linear', label: '线性探测' },
                { id: 'quadratic', label: '平方探测' },
                { id: 'chaining', label: '拉链法' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => update({ hashMethod: m.id as HashMethod })}
                  className={`py-1 rounded border text-[11px] font-medium ${
                    s.hashMethod === m.id
                      ? 'bg-amber-600 border-amber-600 text-white'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <label className="block space-y-1">
              <span className="text-[10px] text-slate-500">关键字序列（逗号分隔）</span>
              <input
                value={s.hashKeys}
                onChange={(e) => update({ hashKeys: e.target.value })}
                className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>散列表长 m</span><span className="font-mono font-bold">{s.tableSize}</span></div>
              <input type="range" min={7} max={13} value={s.tableSize} onChange={(e) => update({ tableSize: Number(e.target.value), modP: Math.min(s.modP, Number(e.target.value)) })} className="w-full" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between"><span>散列模数 p（H(k)=k%p）</span><span className="font-mono font-bold text-blue-700 dark:text-sky-300">{s.modP}</span></div>
              <input type="range" min={5} max={s.tableSize} value={s.modP} onChange={(e) => update({ modP: Number(e.target.value) })} className="w-full" />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center font-mono">
            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/30 p-2">
              <div className="text-[10px] text-slate-500">ASL_成功</div>
              <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{hashSim.aslSuccess.toFixed(2)}</div>
            </div>
            <div className="rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30 p-2">
              <div className="text-[10px] text-slate-500">ASL_失败</div>
              <div className="text-sm font-bold text-rose-700 dark:text-rose-300">{hashSim.aslFail.toFixed(2)}</div>
            </div>
            <div className="rounded-lg bg-blue-50 dark:bg-sky-950/30 border border-blue-200 dark:border-sky-500/30 p-2">
              <div className="text-[10px] text-slate-500">装填因子 α</div>
              <div className="text-sm font-bold text-blue-700 dark:text-sky-300">{hashSim.loadFactor.toFixed(2)}</div>
            </div>
          </div>

          <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 p-2 text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
            ★ 408 必考细节：初始散列地址 0~{hashSim.p - 1} 各查到空槽所需次数为 [{hashSim.failProbesByAddr.join(', ')}]，总和除以 <b>p = {hashSim.failDenominator}</b>（绝不是表长 m = {hashSim.m}）！
          </div>
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3">
          <div className="grid grid-cols-2 gap-1.5">
            <button onClick={() => update({ midMode: 'floor' })} className={`py-1.5 rounded border font-medium ${s.midMode === 'floor' ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600'}`}>向下取整 ⌊(l+h)/2⌋</button>
            <button onClick={() => update({ midMode: 'ceil' })} className={`py-1.5 rounded border font-medium ${s.midMode === 'ceil' ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600'}`}>向上取整 ⌈(l+h)/2⌉</button>
          </div>
          <label className="block space-y-1">
            <span className="text-[10px] text-slate-500">点击选择查找目标</span>
            <div className="flex flex-wrap gap-1">
              {bstArr.map((v) => (
                <button key={v} onClick={() => update({ searchTarget: v })} className={`px-2 py-0.5 rounded font-mono text-[10.5px] border ${s.searchTarget === v ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}>
                  {v}
                </button>
              ))}
            </div>
          </label>
          <div className="font-mono text-[11px] bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 space-y-0.5">
            <div>ASL_成功 = {bst.sumSuccess}/{bst.arr.length} = <b className="text-emerald-700">{bst.aslSuccess.toFixed(2)}</b></div>
            <div>ASL_失败 = {bst.sumFail}/{bst.failCount} = <b className="text-rose-700">{bst.aslFail.toFixed(2)}</b></div>
          </div>
        </div>
      )}
    </div>
  );
};
