import React, { useMemo } from 'react';
import { DmaMode, IoMode, useAppStore } from '../../store/useAppStore';
import { SOURCE_COLORS, SOURCE_NAMES, simulateNestedInterrupts } from '../../utils/interruptSim';

export const Ch7IoLab: React.FC = () => {
  const io = useAppStore((s) => s.ioState);
  const updateIo = useAppStore((s) => s.updateIo);
  const toggleMaskBit = useAppStore((s) => s.toggleMaskBit);

  const intSim = useMemo(() => simulateNestedInterrupts(io.interruptEvents, io.maskMatrix), [io.interruptEvents, io.maskMatrix]);
  const curTick = intSim.ticks[Math.min(io.simTick, intSim.ticks.length - 1)];

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        {[
          { id: 'polling', label: '程序查询' },
          { id: 'interrupt', label: '多重中断' },
          { id: 'dma', label: 'DMA 直传' },
        ].map((t) => (
          <button key={t.id} onClick={() => updateIo({ mode: t.id as IoMode })} className={`py-1.5 rounded-md font-medium transition ${io.mode === t.id ? 'bg-white dark:bg-purple-500/20 text-purple-700 dark:text-purple-200 shadow-sm border border-slate-200 dark:border-purple-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {io.mode === 'polling' && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/80 dark:bg-rose-950/20 p-3 space-y-2 text-rose-900 dark:text-rose-100 leading-relaxed">
          <div className="font-bold text-rose-700 dark:text-rose-300">CPU 忙等困境</div>
          <p>在程序查询方式下，CPU 必须不断读取外设状态寄存器询问是否就绪，与外设完全串行。对于毫秒级的磁盘/键盘操作，CPU 利用率往往不足 1%。</p>
        </div>
      )}

      {io.mode === 'dma' && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/20 p-3 space-y-2.5">
          <div className="font-bold text-emerald-800 dark:text-emerald-300">DMA 三种主存访问策略（408 标准）</div>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'cycle_steal', label: '周期挪用' },
              { id: 'halt', label: '停止 CPU' },
              { id: 'interleave', label: '交替访存' },
            ].map((d) => (
              <button key={d.id} onClick={() => updateIo({ dmaMode: d.id as DmaMode })} className={`py-1.5 rounded-md border text-[11px] font-medium transition ${io.dmaMode === d.id ? 'bg-emerald-600 border-emerald-600 text-white dark:bg-emerald-500/25 dark:border-emerald-400 dark:text-emerald-100' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                {d.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
            {io.dmaMode === 'cycle_steal' && <><strong>周期挪用（最常考）：</strong>仅在数据准备好时向 CPU 借 1 个<strong>存取周期</strong>（非指令周期末尾），且无需保存通用寄存器现场，整块结束才发中断。</>}
            {io.dmaMode === 'halt' && <><strong>停止 CPU 访问主存：</strong>DMA 控制器成组独占总线直到整批数据传送完成，适合极高速块设备，期间 CPU 无法访存但可执行片内指令。</>}
            {io.dmaMode === 'interleave' && <><strong>DMA 与 CPU 交替访存：</strong>将每个 CPU 工作周期划为两个时段（分时复用），CPU 与 DMA 各自固定访存，<strong>无需总线请求/授权过程</strong>，硬件成本较高。</>}
          </p>
        </div>
      )}

      {io.mode === 'interrupt' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2">
            <div className="font-bold text-amber-800 dark:text-amber-300">4×4 中断屏蔽字矩阵 (1=屏蔽, 0=允许抢占)</div>
            <table className="w-full text-center font-mono text-[11px] border-collapse">
              <thead>
                <tr className="text-slate-500 dark:text-slate-400">
                  <th className="py-1 text-left">正在处理</th>
                  {SOURCE_NAMES.map((n, i) => (
                    <th key={n} style={{ color: SOURCE_COLORS[i] }}>{n}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {io.maskMatrix.map((row, ri) => (
                  <tr key={ri} className="border-t border-slate-200 dark:border-slate-800">
                    <td className="py-1 text-left font-bold" style={{ color: SOURCE_COLORS[ri] }}>{SOURCE_NAMES[ri]}</td>
                    {row.map((masked, ci) => (
                      <td key={ci} className="py-1">
                        <button
                          onClick={() => toggleMaskBit(ri, ci)}
                          disabled={ri === ci}
                          className={`w-7 h-6 rounded font-bold transition ${masked ? 'bg-rose-50 dark:bg-rose-500/25 border border-rose-300 dark:border-rose-500/50 text-rose-700 dark:text-rose-200' : 'bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-400/50 text-emerald-700 dark:text-emerald-200'} ${ri === ci ? 'opacity-60 cursor-not-allowed' : 'hover:scale-105'}`}
                        >
                          {masked ? '1' : '0'}
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">硬件固定排队：L1 &gt; L2 &gt; L3 &gt; L4。点击矩阵格改写嵌套抢占顺序！</div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-white dark:bg-slate-950/80 p-3 space-y-2 shadow-sm">
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-800 dark:text-slate-300 font-bold">中断嵌套执行时间轴</span>
              <span className="font-mono text-blue-700 dark:text-sky-300 font-semibold">T={io.simTick}</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {intSim.ticks.map((tk) => (
                <button
                  key={tk.tick}
                  onClick={() => updateIo({ simTick: tk.tick })}
                  className={`w-7 h-7 rounded text-[10px] font-mono font-bold border transition ${io.simTick === tk.tick ? 'ring-2 ring-blue-500 dark:ring-white scale-105' : 'opacity-90'}`}
                  style={{
                    backgroundColor: tk.active !== null ? `${SOURCE_COLORS[tk.active]}22` : '#f1f5f9',
                    borderColor: tk.active !== null ? SOURCE_COLORS[tk.active] : '#cbd5e1',
                    color: tk.active !== null ? SOURCE_COLORS[tk.active] : '#64748b',
                  }}
                >
                  {tk.active !== null ? SOURCE_NAMES[tk.active] : 'M'}
                </button>
              ))}
            </div>
            <div className="text-[11px] text-slate-700 dark:text-slate-200 pt-1">{curTick?.eventNote}</div>
            <div className="text-[10px] text-amber-700 dark:text-amber-300 font-mono font-semibold">
              实际响应/切换顺序：{intSim.executionOrder.join(' → ')}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
