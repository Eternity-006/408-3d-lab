import React from 'react';
import { useAppStore } from '../../store/useAppStore';

export const Ch1PerfLab: React.FC = () => {
  const perf = useAppStore((s) => s.perfState);
  const updatePerf = useAppStore((s) => s.updatePerf);
  const exploded = useAppStore((s) => s.explodedView);
  const setExploded = useAppStore((s) => s.setExplodedView);

  const execTimeMs = ((perf.instructionCountM * 1e6 * perf.cpi) / (perf.clockGHz * 1e9)) * 1000;
  const mips = (perf.clockGHz * 1000) / perf.cpi;
  const ipc = 1 / perf.cpi;

  const parts = [
    { id: 'cpu', label: 'CPU 控制器' },
    { id: 'alu', label: 'ALU 运算器' },
    { id: 'cache', label: 'Cache 快存' },
    { id: 'ram', label: '主存 DRAM' },
    { id: 'io', label: 'I/O & DMA' },
  ];

  return (
    <div className="space-y-4 text-xs">
      <div className="rounded-xl border border-slate-200 dark:border-sky-500/20 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-900 dark:text-sky-300">CPU 性能指标实时联动</span>
          <button
            onClick={() => setExploded(!exploded)}
            className="px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 hover:bg-amber-100 transition font-medium"
          >
            {exploded ? '还原 3D 主板' : '爆炸拆解视图'}
          </button>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span>主频 f (GHz)</span>
            <span className="font-mono font-semibold text-blue-700 dark:text-sky-300">{perf.clockGHz.toFixed(1)} GHz</span>
          </div>
          <input type="range" min={0.5} max={5.5} step={0.1} value={perf.clockGHz} onChange={(e) => updatePerf({ clockGHz: Number(e.target.value) })} className="w-full" />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span>平均 CPI（每条指令时钟周期）</span>
            <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">{perf.cpi.toFixed(2)}</span>
          </div>
          <input type="range" min={0.5} max={4.0} step={0.05} value={perf.cpi} onChange={(e) => updatePerf({ cpi: Number(e.target.value) })} className="w-full" />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span>程序总指令数 IC (百万条)</span>
            <span className="font-mono font-semibold text-amber-700 dark:text-amber-300">{perf.instructionCountM} M</span>
          </div>
          <input type="range" min={100} max={2000} step={50} value={perf.instructionCountM} onChange={(e) => updatePerf({ instructionCountM: Number(e.target.value) })} className="w-full" />
        </label>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/60 p-2.5 text-center shadow-sm">
          <div className="text-[10px] text-slate-500 dark:text-slate-400">执行时间 T</div>
          <div className="font-mono text-sm font-bold text-amber-700 dark:text-amber-300 mt-0.5">{execTimeMs.toFixed(1)} ms</div>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/60 p-2.5 text-center shadow-sm">
          <div className="text-[10px] text-slate-500 dark:text-slate-400">吞吐率 MIPS</div>
          <div className="font-mono text-sm font-bold text-blue-700 dark:text-sky-300 mt-0.5">{mips.toFixed(0)}</div>
        </div>
        <div className="rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/60 p-2.5 text-center shadow-sm">
          <div className="text-[10px] text-slate-500 dark:text-slate-400">IPC (1/CPI)</div>
          <div className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">{ipc.toFixed(2)}</div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-700/50 bg-slate-50/70 dark:bg-slate-900/60 p-3 space-y-2">
        <div className="text-slate-800 dark:text-slate-300 font-semibold">3D 部件高亮定位</div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => updatePerf({ highlightedPart: null })}
            className={`px-2 py-1 rounded-md border text-[11px] transition ${
              perf.highlightedPart === null
                ? 'bg-blue-600 border-blue-600 text-white dark:bg-sky-500/20 dark:border-sky-400 dark:text-sky-200'
                : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
            }`}
          >
            全部
          </button>
          {parts.map((p) => (
            <button
              key={p.id}
              onClick={() => updatePerf({ highlightedPart: p.id })}
              className={`px-2 py-1 rounded-md border text-[11px] transition ${
                perf.highlightedPart === p.id
                  ? 'bg-blue-600 border-blue-600 text-white dark:bg-sky-500/20 dark:border-sky-400 dark:text-sky-200'
                  : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-400'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
          提示：点击 3D 主板上的任意芯片（CPU、ALU、Cache、DRAM、DMA、磁盘）可直接跳转至对应章节实验台。
        </p>
      </div>
    </div>
  );
};
