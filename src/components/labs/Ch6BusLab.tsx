import React from 'react';
import { BusArbMode, useAppStore } from '../../store/useAppStore';

export const Ch6BusLab: React.FC = () => {
  const bus = useAppStore((s) => s.busState);
  const updateBus = useAppStore((s) => s.updateBus);

  const busFreqMHz = bus.busClockMHz / bus.cyclesPerTransfer;
  const widthBytes = bus.busWidthBits / 8;
  const rawBW = widthBytes * busFreqMHz;
  const effFactor = bus.burst ? 4 / 5 : 1 / 2;
  const effBW = rawBW * effFactor;

  const toggleReq = (idx: number) => {
    const next = [...bus.requests] as [boolean, boolean, boolean, boolean];
    next[idx] = !next[idx];
    updateBus({ requests: next });
  };

  return (
    <div className="space-y-3 text-xs">
      <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
        <div className="font-bold text-slate-900 dark:text-cyan-300">集中式总线仲裁方式</div>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'chain', label: '链式查询' },
            { id: 'counter', label: '计数器查询' },
            { id: 'independent', label: '独立请求' },
          ].map((m) => (
            <button key={m.id} onClick={() => updateBus({ arbMode: m.id as BusArbMode })} className={`py-1.5 rounded-md border text-[11px] font-medium transition ${bus.arbMode === m.id ? 'bg-blue-600 border-blue-600 text-white dark:bg-cyan-500/20 dark:border-cyan-400 dark:text-cyan-200' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
              {m.label}
            </button>
          ))}
        </div>

        <div className="pt-1">
          <div className="text-slate-600 dark:text-slate-400 mb-1.5">勾选发起总线请求 (BR) 的设备：</div>
          <div className="grid grid-cols-4 gap-1.5">
            {bus.requests.map((on, i) => (
              <button key={i} onClick={() => toggleReq(i)} className={`py-1.5 rounded-md border font-mono font-semibold transition ${on ? 'bg-rose-50 dark:bg-rose-500/20 border-rose-400 text-rose-700 dark:text-rose-200' : 'bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-500'}`}>
                D{i} {on ? 'REQ' : 'IDLE'}
              </button>
            ))}
          </div>
        </div>

        <button onClick={() => updateBus({ step: bus.step + 1 })} className="w-full py-1.5 rounded-md bg-emerald-600 dark:bg-emerald-500/20 border border-emerald-600 dark:border-emerald-400/50 text-white dark:text-emerald-200 font-medium">
          下一仲裁周期（切换公平轮询）
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
        <div className="font-bold text-slate-900 dark:text-sky-300">总线带宽计算器</div>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => updateBus({ timingMode: bus.timingMode === 'sync' ? 'async' : 'sync' })} className="py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium">
            {bus.timingMode === 'sync' ? '同步定时' : '异步握手'}
          </button>
          <button onClick={() => updateBus({ burst: !bus.burst })} className={`py-1.5 rounded-md border font-medium ${bus.burst ? 'bg-emerald-600 border-emerald-600 text-white dark:bg-emerald-500/20 dark:border-emerald-400 dark:text-emerald-200' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
            {bus.burst ? '突发 Burst 开' : '突发关闭'}
          </button>
        </div>
        <label className="block space-y-1">
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span>总线时钟频率</span>
            <span className="font-mono font-semibold text-blue-700 dark:text-sky-300">{bus.busClockMHz} MHz</span>
          </div>
          <input type="range" min={33} max={400} value={bus.busClockMHz} onChange={(e) => updateBus({ busClockMHz: Number(e.target.value) })} className="w-full" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <select value={bus.busWidthBits} onChange={(e) => updateBus({ busWidthBits: Number(e.target.value) })} className="rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 text-slate-800 dark:text-slate-200">
            <option value={16}>16 位 (2B)</option>
            <option value={32}>32 位 (4B)</option>
            <option value={64}>64 位 (8B)</option>
            <option value={128}>128 位 (16B)</option>
          </select>
          <select value={bus.cyclesPerTransfer} onChange={(e) => updateBus({ cyclesPerTransfer: Number(e.target.value) })} className="rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 text-slate-800 dark:text-slate-200">
            <option value={1}>1 拍/次传输</option>
            <option value={2}>2 拍/次传输</option>
            <option value={4}>4 拍/次传输</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-center">
          <div className="rounded-lg bg-white dark:bg-slate-950 p-2 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="text-[10px] text-slate-500 dark:text-slate-400">理论峰值带宽</div>
            <div className="text-sm font-bold text-blue-700 dark:text-cyan-300">{rawBW.toFixed(0)} MB/s</div>
          </div>
          <div className="rounded-lg bg-white dark:bg-slate-950 p-2 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="text-[10px] text-slate-500 dark:text-slate-400">复用有效带宽 ({bus.burst ? '×4/5' : '×1/2'})</div>
            <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{effBW.toFixed(0)} MB/s</div>
          </div>
        </div>
      </div>
    </div>
  );
};
