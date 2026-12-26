import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { calcNetworkDelays } from '../../../utils/cnSim';

export const Cn1ArchLab: React.FC = () => {
  const s = useAppStore((st) => st.cnArchState);
  const update = useAppStore((st) => st.updateCnArch);
  const delays = useMemo(() => calcNetworkDelays(s.packetBytes, s.rateMbps, s.distanceKm), [s.packetBytes, s.rateMbps, s.distanceKm]);

  return (
    <div className="space-y-3 text-xs">
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
        <div className="flex justify-between items-center">
          <span className="font-bold text-slate-900 dark:text-sky-300">五层封装 / 解封装步进</span>
          <span className="font-mono text-blue-700 dark:text-sky-300">{s.encapStep + 1} / 9</span>
        </div>
        <input type="range" min={0} max={8} value={s.encapStep} onChange={(e) => update({ encapStep: Number(e.target.value) })} className="w-full" />
        <div className="flex gap-2">
          <button onClick={() => update({ encapStep: Math.max(0, s.encapStep - 1) })} className="px-2.5 py-1 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700">上一步</button>
          <button onClick={() => update({ encapStep: (s.encapStep + 1) % 9 })} className="flex-1 py-1 rounded bg-blue-600 text-white font-medium">推进下一层</button>
        </div>
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <button onClick={() => update({ switchMode: 'packet' })} className={`py-1 rounded border text-[11px] font-medium ${s.switchMode === 'packet' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>分组交换 (并行)</button>
          <button onClick={() => update({ switchMode: 'circuit' })} className={`py-1 rounded border text-[11px] font-medium ${s.switchMode === 'circuit' ? 'bg-amber-600 border-amber-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>电路交换 (独占)</button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
        <div className="font-bold text-slate-900 dark:text-emerald-300">时延与时延带宽积计算器</div>
        <label className="block space-y-1">
          <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>分组大小 L</span><span className="font-mono font-semibold text-blue-700 dark:text-sky-300">{s.packetBytes} B</span></div>
          <input type="range" min={64} max={4000} step={64} value={s.packetBytes} onChange={(e) => update({ packetBytes: Number(e.target.value) })} className="w-full" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>链路带宽 R</span><span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">{s.rateMbps} Mb/s</span></div>
          <input type="range" min={10} max={1000} step={10} value={s.rateMbps} onChange={(e) => update({ rateMbps: Number(e.target.value) })} className="w-full" />
        </label>
        <label className="block space-y-1">
          <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>信道距离 d (光纤 2×10⁸m/s)</span><span className="font-mono font-semibold text-amber-700 dark:text-amber-300">{s.distanceKm} km</span></div>
          <input type="range" min={10} max={2000} step={10} value={s.distanceKm} onChange={(e) => update({ distanceKm: Number(e.target.value) })} className="w-full" />
        </label>
      </div>

      <div className="grid grid-cols-3 gap-2 font-mono text-center">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2 shadow-sm">
          <div className="text-[9px] text-slate-500">发送时延</div>
          <div className="text-xs font-bold text-blue-700 dark:text-sky-300 mt-0.5">{delays.txDelayMs.toFixed(3)} ms</div>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2 shadow-sm">
          <div className="text-[9px] text-slate-500">传播时延</div>
          <div className="text-xs font-bold text-amber-700 dark:text-amber-300 mt-0.5">{delays.propDelayMs.toFixed(2)} ms</div>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2 shadow-sm">
          <div className="text-[9px] text-slate-500">时延带宽积</div>
          <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">{(delays.bdpBits / 1000).toFixed(0)} kb</div>
        </div>
      </div>
    </div>
  );
};
