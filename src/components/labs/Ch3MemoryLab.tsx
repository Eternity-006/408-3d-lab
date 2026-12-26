import React, { useMemo } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { simulateCache } from '../../utils/cacheSim';

export const Ch3MemoryLab: React.FC = () => {
  const m = useAppStore((s) => s.memoryState);
  const updateMemory = useAppStore((s) => s.updateMemory);

  const sim = useMemo(
    () =>
      simulateCache(
        {
          mapping: m.mapping,
          replacePolicy: m.replacePolicy,
          writePolicy: m.writePolicy,
          totalLines: m.totalLines,
          blockBytes: m.blockBytes,
          memAddrBits: m.memAddrBits,
        },
        m.traceInput,
      ),
    [m.mapping, m.replacePolicy, m.writePolicy, m.totalLines, m.blockBytes, m.memAddrBits, m.traceInput],
  );

  const stepIdx = Math.min(m.stepIndex, sim.steps.length - 1);
  const current = sim.steps[stepIdx];

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        {[
          { id: 'cache', label: 'Cache 映射' },
          { id: 'tlb', label: 'TLB+页表' },
          { id: 'interleave', label: '多体交叉' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => updateMemory({ mode: t.id as typeof m.mode })}
            className={`py-1.5 rounded-md font-medium transition ${
              m.mode === t.id
                ? 'bg-white dark:bg-purple-500/20 text-purple-700 dark:text-purple-200 shadow-sm border border-slate-200 dark:border-purple-400/40'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {m.mode === 'cache' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-400">映射方式</span>
                <select value={m.mapping} onChange={(e) => updateMemory({ mapping: e.target.value as typeof m.mapping, stepIndex: 0 })} className="w-full rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 text-slate-800 dark:text-slate-200">
                  <option value="direct">直接映射 (1路)</option>
                  <option value="set2">2 路组相联</option>
                  <option value="set4">4 路组相联</option>
                  <option value="full">全相联映射</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-400">替换策略</span>
                <select value={m.replacePolicy} onChange={(e) => updateMemory({ replacePolicy: e.target.value as typeof m.replacePolicy, stepIndex: 0 })} className="w-full rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 text-slate-800 dark:text-slate-200">
                  <option value="lru">LRU 最近最少使用</option>
                  <option value="fifo">FIFO 先进先出</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-400">写策略</span>
                <select value={m.writePolicy} onChange={(e) => updateMemory({ writePolicy: e.target.value as typeof m.writePolicy, stepIndex: 0 })} className="w-full rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 text-slate-800 dark:text-slate-200">
                  <option value="wb">写回 (含 Dirty 位)</option>
                  <option value="wt">写直达 (非写分配)</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-400">块大小 / 行数</span>
                <select
                  value={`${m.blockBytes}-${m.totalLines}`}
                  onChange={(e) => {
                    const [bb, tl] = e.target.value.split('-').map(Number);
                    updateMemory({ blockBytes: bb, totalLines: tl, stepIndex: 0 });
                  }}
                  className="w-full rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 text-slate-800 dark:text-slate-200"
                >
                  <option value="16-8">16B · 8 行</option>
                  <option value="32-8">32B · 8 行</option>
                  <option value="64-8">64B · 8 行</option>
                  <option value="32-16">32B · 16 行</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1 pt-1">
              <span className="text-slate-600 dark:text-slate-400">访存主存块号序列（加 w: 表示写操作）</span>
              <input type="text" value={m.traceInput} onChange={(e) => updateMemory({ traceInput: e.target.value, stepIndex: 0 })} className="w-full rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 font-mono text-blue-700 dark:text-sky-300" placeholder="0, w:1, 4, 8, 0, 12" />
            </label>

            <div className="flex flex-wrap gap-1 pt-0.5">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 mr-1 self-center">真题预设:</span>
              <button onClick={() => updateMemory({ mapping: 'set4', replacePolicy: 'lru', writePolicy: 'wb', totalLines: 16, blockBytes: 32, memAddrBits: 32, traceInput: 'w:0, w:0, w:0, w:0, w:0, w:0, w:0, w:0, w:1, w:1, w:1, w:1, w:1, w:1, w:1, w:1', stepIndex: 7 })} className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 text-emerald-700 dark:text-emerald-300 text-[10px]">
                2023行优先(87.5%)
              </button>
              <button onClick={() => updateMemory({ mapping: 'set4', replacePolicy: 'lru', writePolicy: 'wb', totalLines: 16, blockBytes: 32, memAddrBits: 32, traceInput: 'w:0, w:8, w:16, w:24, w:32, w:40, w:48, w:56', stepIndex: 4 })} className="px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/35 text-rose-700 dark:text-rose-300 text-[10px]">
                2023列优先(0%)
              </button>
              <button onClick={() => updateMemory({ mapping: 'set4', replacePolicy: 'lru', writePolicy: 'wt', totalLines: 8, blockBytes: 64, memAddrBits: 32, traceInput: '0, 0, w:5, 1, 1, w:0, 2, 3', stepIndex: 2 })} className="px-2 py-0.5 rounded bg-blue-50 dark:bg-sky-500/15 border border-blue-200 dark:border-sky-500/35 text-blue-700 dark:text-sky-300 text-[10px]">
                2020写直达
              </button>
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <button onClick={() => updateMemory({ stepIndex: Math.max(0, stepIdx - 1) })} className="px-2.5 py-1 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200">上一步</button>
              <button onClick={() => updateMemory({ stepIndex: Math.min(sim.steps.length - 1, stepIdx + 1) })} className="px-2.5 py-1 rounded bg-purple-600 dark:bg-purple-500/20 border border-purple-600 dark:border-purple-400/50 text-white dark:text-purple-200">下一步访存</button>
              <span className="ml-auto font-mono text-slate-500 dark:text-slate-400">{stepIdx + 1}/{sim.steps.length}</span>
            </div>
          </div>

          <div className="rounded-xl border border-purple-200 dark:border-purple-500/30 bg-purple-50/70 dark:bg-purple-950/20 p-2.5 space-y-1">
            <div className="font-bold text-purple-800 dark:text-purple-300">★ Cache 总位数明细（408 必考防坑）</div>
            <div className="font-mono text-[10px] text-slate-800 dark:text-slate-200 break-all">{sim.breakdown.formulaStr}</div>
            <div className="flex justify-between text-[10px] text-slate-600 dark:text-slate-400 pt-1">
              <span>Tag={sim.breakdown.tagBits}b · 组号={sim.breakdown.indexBits}b · 偏移={sim.breakdown.offsetBits}b</span>
              <span className="text-emerald-700 dark:text-emerald-300 font-bold">命中率 {(sim.hitRate * 100).toFixed(1)}%</span>
            </div>
          </div>

          <div className={`rounded-lg border p-2.5 ${current.hit ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-200' : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-900 dark:text-rose-200'}`}>
            <span className="font-mono font-bold mr-1">[{current.rawInput}]</span>
            {current.note}
          </div>

          <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
            {sim.steps.map((s) => (
              <div key={s.step} onClick={() => updateMemory({ stepIndex: s.step })} className={`flex items-center justify-between px-2 py-1 rounded cursor-pointer font-mono text-[10px] border ${s.step === stepIdx ? 'bg-purple-50 dark:bg-slate-800 border-purple-400 text-slate-900 dark:text-white' : 'bg-white dark:bg-slate-900/50 border-slate-200/80 dark:border-transparent text-slate-500 dark:text-slate-400'}`}>
                <span>#{s.step + 1} 块{s.blockId}({s.isWrite ? '写' : '读'})</span>
                <span className={s.hit ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-rose-600 dark:text-rose-400 font-bold'}>{s.hit ? 'HIT' : 'MISS'}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {m.mode === 'tlb' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2 text-slate-700 dark:text-slate-200">
            <div className="font-bold text-purple-800 dark:text-purple-300">切换命中组合（408 必考辨析）</div>
            <label className="flex items-center justify-between">
              <span>TLB 快表命中</span>
              <input type="checkbox" checked={m.tlbHit} onChange={(e) => updateMemory({ tlbHit: e.target.checked, pageHit: e.target.checked ? true : m.pageHit, tlbStage: 4 })} />
            </label>
            <label className="flex items-center justify-between">
              <span>页表命中（未缺页）</span>
              <input type="checkbox" disabled={m.tlbHit} checked={m.tlbHit ? true : m.pageHit} onChange={(e) => updateMemory({ pageHit: e.target.checked, cacheHit: e.target.checked ? m.cacheHit : false, tlbStage: 4 })} />
            </label>
            <label className="flex items-center justify-between">
              <span>Cache 命中</span>
              <input type="checkbox" disabled={!m.tlbHit && !m.pageHit} checked={m.tlbHit || m.pageHit ? m.cacheHit : false} onChange={(e) => updateMemory({ cacheHit: e.target.checked, tlbStage: 4 })} />
            </label>
            <div className="flex gap-1.5 pt-2">
              <button onClick={() => updateMemory({ tlbStage: 0 })} className="px-2.5 py-1 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700">重置</button>
              <button onClick={() => updateMemory({ tlbStage: (m.tlbStage + 1) % 5 })} className="flex-1 py-1 rounded bg-purple-600 dark:bg-purple-500/20 border border-purple-600 dark:border-purple-400/40 text-white dark:text-purple-200 font-medium">
                单步推进 ({m.tlbStage + 1}/5)
              </button>
            </div>
          </div>
          <div className="rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-2.5 text-amber-900 dark:text-amber-200 leading-relaxed">
            ⚠️ 408 铁律：<strong>TLB 命中 ⇒ 页表必命中</strong>；<strong>缺页 ⇒ TLB 必缺且 Cache 必缺</strong>。但 TLB 命中时完全可能发生 Cache 缺失！
          </div>
        </div>
      )}

      {m.mode === 'interleave' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => updateMemory({ interleaveMode: 'low' })} className={`py-2 rounded-lg border font-semibold ${m.interleaveMode === 'low' ? 'bg-emerald-600 border-emerald-600 text-white dark:bg-emerald-500/20 dark:border-emerald-400 dark:text-emerald-200' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
              低位交叉（并行）
            </button>
            <button onClick={() => updateMemory({ interleaveMode: 'high' })} className={`py-2 rounded-lg border font-semibold ${m.interleaveMode === 'high' ? 'bg-rose-600 border-rose-600 text-white dark:bg-rose-500/20 dark:border-rose-400 dark:text-rose-200' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
              高位交叉（顺序）
            </button>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-1.5 text-slate-700 dark:text-slate-300 leading-relaxed">
            <div><strong className="text-emerald-700 dark:text-emerald-300">低位交叉：</strong>相邻地址分到不同体 M0→M1→M2→M3，形成无停顿流水读取波浪。</div>
            <div><strong className="text-rose-700 dark:text-rose-300">高位交叉：</strong>连续地址挤在同一体中，只能等存取周期 T 结束后再读下一个字。</div>
            <div className="font-mono text-[11px] text-blue-700 dark:text-sky-300 pt-1">
              连续读 8 字（T=40ns, r=10ns）：低位交叉 110ns vs 高位交叉 320ns
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
