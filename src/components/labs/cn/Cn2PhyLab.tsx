import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { LineEncoding, calcChannelCapacity } from '../../../utils/cnSim';

export const Cn2PhyLab: React.FC = () => {
  const phy = useAppStore((s) => s.cnPhyState);
  const update = useAppStore((s) => s.updateCnPhy);
  const cap = useMemo(() => calcChannelCapacity(phy.bandwidthHz, phy.levelsV, phy.snrDb), [phy.bandwidthHz, phy.levelsV, phy.snrDb]);

  return (
    <div className="space-y-3 text-xs">
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
        <div className="font-bold text-slate-900 dark:text-emerald-300">基带编码 3D 实时示波</div>
        <div className="grid grid-cols-3 gap-1">
          {[
            { id: 'nrz', label: 'NRZ 不归零' },
            { id: 'manchester', label: '曼彻斯特' },
            { id: 'diff_manchester', label: '差分曼彻' },
          ].map((e) => (
            <button
              key={e.id}
              onClick={() => update({ encoding: e.id as LineEncoding })}
              className={`py-1.5 rounded-md border text-[11px] font-medium ${
                phy.encoding === e.id
                  ? 'bg-emerald-600 border-emerald-600 text-white dark:bg-emerald-500/20 dark:border-emerald-400 dark:text-emerald-200'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              {e.label}
            </button>
          ))}
        </div>
        <label className="block space-y-1">
          <span className="text-slate-600 dark:text-slate-400">输入比特序列（最多 10 位）</span>
          <input
            type="text"
            maxLength={10}
            value={phy.bits}
            onChange={(e) => update({ bits: e.target.value.replace(/[^01]/g, '') })}
            className="w-full rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-mono text-blue-700 dark:text-sky-300 tracking-widest"
          />
        </label>
        <div className="flex gap-1.5">
          {['10110010', '00001111', '11010100'].map((ex) => (
            <button key={ex} onClick={() => update({ bits: ex })} className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px] text-slate-600 dark:text-slate-300">
              {ex}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
        <div className="font-bold text-slate-900 dark:text-sky-300">奈奎斯特 & 香农双极限计算器</div>
        <label className="block space-y-1">
          <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>信道带宽 W</span><span className="font-mono font-semibold text-blue-700 dark:text-sky-300">{phy.bandwidthHz} Hz</span></div>
          <input type="range" min={1000} max={20000} step={500} value={phy.bandwidthHz} onChange={(e) => update({ bandwidthHz: Number(e.target.value) })} className="w-full" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-slate-600 dark:text-slate-400">电平数 V</span>
            <select value={phy.levelsV} onChange={(e) => update({ levelsV: Number(e.target.value) })} className="w-full rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 text-slate-800 dark:text-slate-200">
              {[2, 4, 8, 16, 32, 64].map((v) => <option key={v} value={v}>{v} 电平 ({Math.log2(v)} bit/码元)</option>)}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-slate-600 dark:text-slate-400">信噪比 (dB)</span>
            <select value={phy.snrDb} onChange={(e) => update({ snrDb: Number(e.target.value) })} className="w-full rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 text-slate-800 dark:text-slate-200">
              {[10, 20, 30, 40].map((db) => <option key={db} value={db}>{db} dB (S/N={Math.pow(10, db / 10)})</option>)}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-center">
          <div className={`rounded-lg p-2 border ${cap.bottleneck === 'nyquist' ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-400' : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800'}`}>
            <div className="text-[10px] text-slate-500">奈奎斯特 2W·log₂V</div>
            <div className="text-sm font-bold text-blue-700 dark:text-sky-300">{(cap.nyquistBps / 1000).toFixed(1)} kb/s</div>
          </div>
          <div className={`rounded-lg p-2 border ${cap.bottleneck === 'shannon' ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-400' : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800'}`}>
            <div className="text-[10px] text-slate-500">香农 W·log₂(1+S/N)</div>
            <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{(cap.shannonBps / 1000).toFixed(1)} kb/s</div>
          </div>
        </div>
        <div className="rounded-lg bg-blue-50 dark:bg-sky-500/10 border border-blue-200 dark:border-sky-500/30 p-2 text-blue-900 dark:text-sky-200 font-semibold text-center">
          最终信道极限 = min(奈奎斯特, 香农) = {(cap.effectiveLimitBps / 1000).toFixed(1)} kb/s
        </div>
      </div>
    </div>
  );
};
