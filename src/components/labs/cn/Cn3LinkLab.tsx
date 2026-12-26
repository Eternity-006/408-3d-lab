import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { SlidingProtocol, analyzeSlidingWindow, calcCsmaCd } from '../../../utils/cnSim';

export const Cn3LinkLab: React.FC = () => {
  const link = useAppStore((s) => s.cnLinkState);
  const update = useAppStore((s) => s.updateCnLink);

  const check = useMemo(
    () => analyzeSlidingWindow(link.protocol, link.seqBits, link.winTx, link.winRx, link.droppedFrame),
    [link.protocol, link.seqBits, link.winTx, link.winRx, link.droppedFrame],
  );
  const csma = useMemo(() => calcCsmaCd(link.csmaCableM, link.csmaRateMbps), [link.csmaCableM, link.csmaRateMbps]);

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        {[
          { id: 'sliding', label: '滑动窗口' },
          { id: 'csmacd', label: 'CSMA/CD' },
          { id: 'switch', label: '冲突/广播域' },
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => update({ mode: m.id as typeof link.mode })}
            className={`py-1.5 rounded-md font-medium ${link.mode === m.id ? 'bg-white dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 shadow-sm border border-slate-200 dark:border-amber-400/40' : 'text-slate-600 dark:text-slate-400'}`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {link.mode === 'sliding' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { id: 'sw', label: '停等 SW' },
                { id: 'gbn', label: 'GBN 回退N' },
                { id: 'sr', label: 'SR 选择重传' },
              ] as { id: SlidingProtocol; label: string }[]).map((p) => (
                <button
                  key={p.id}
                  onClick={() =>
                    update({
                      protocol: p.id,
                      winTx: p.id === 'sw' ? 1 : p.id === 'gbn' ? 4 : 4,
                      winRx: p.id === 'sr' ? 4 : 1,
                      droppedFrame: p.id === 'sw' ? 0 : 1,
                    })
                  }
                  className={`py-1.5 rounded-md border text-[11px] font-medium ${link.protocol === p.id ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <div className="flex justify-between text-slate-600 dark:text-slate-400"><span>序号位数 n</span><span className="font-mono font-bold">{link.seqBits}b (2ⁿ={1 << link.seqBits})</span></div>
                <input type="range" min={2} max={4} value={link.seqBits} onChange={(e) => update({ seqBits: Number(e.target.value) })} className="w-full" />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between text-slate-600 dark:text-slate-400"><span>发送窗口 W_T</span><span className="font-mono font-bold text-blue-700 dark:text-sky-300">{link.winTx}</span></div>
                <input type="range" min={1} max={8} value={link.winTx} onChange={(e) => update({ winTx: Number(e.target.value) })} className="w-full" />
              </label>
            </div>

            <div className="flex flex-wrap gap-1 items-center">
              <span className="text-[10px] text-slate-500">模拟丢帧:</span>
              <button onClick={() => update({ droppedFrame: null })} className={`px-2 py-0.5 rounded border text-[10px] ${link.droppedFrame === null ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'}`}>无丢帧</button>
              {Array.from({ length: Math.min(4, link.winTx) }).map((_, i) => (
                <button key={i} onClick={() => update({ droppedFrame: i })} className={`px-2 py-0.5 rounded border text-[10px] font-mono ${link.droppedFrame === i ? 'bg-rose-600 border-rose-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'}`}>
                  丢 F{i}
                </button>
              ))}
            </div>
          </div>

          <div className={`rounded-xl border p-2.5 leading-relaxed ${check.valid ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-100' : 'bg-rose-50 dark:bg-rose-500/10 border-rose-300 dark:border-rose-500/30 text-rose-900 dark:text-rose-200'}`}>
            <div className="font-bold">{check.valid ? '✓ 满足 408 窗口合法铁律' : '✗ 窗口越界！会产生新旧帧号混淆！'}</div>
            <div className="text-[11px] mt-1">{check.ruleText}</div>
            <div className="text-[11px] mt-1 pt-1 border-t border-current/15">{check.summary}</div>
          </div>
        </div>
      )}

      {link.mode === 'csmacd' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
            <label className="flex items-center justify-between text-slate-700 dark:text-slate-200">
              <span className="font-semibold">模拟双端同时发帧冲突</span>
              <input type="checkbox" checked={link.csmaCollide} onChange={(e) => update({ csmaCollide: e.target.checked })} />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>电缆距离 d</span><span className="font-mono font-bold text-amber-700 dark:text-amber-300">{link.csmaCableM} m</span></div>
              <input type="range" min={50} max={2500} step={10} value={link.csmaCableM} onChange={(e) => update({ csmaCableM: Number(e.target.value) })} className="w-full" />
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[10, 100].map((r) => (
                <button key={r} onClick={() => update({ csmaRateMbps: r })} className={`py-1.5 rounded-md border font-mono font-semibold ${link.csmaRateMbps === r ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                  {r} Mbps 以太网
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono text-center">
            <div className="rounded-lg bg-white dark:bg-slate-950 p-2 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[10px] text-slate-500">争用期 2τ</div>
              <div className="text-sm font-bold text-amber-700 dark:text-amber-300">{csma.contentionUs.toFixed(2)} μs</div>
            </div>
            <div className="rounded-lg bg-white dark:bg-slate-950 p-2 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[10px] text-slate-500">理论最短帧 L_min</div>
              <div className="text-sm font-bold text-blue-700 dark:text-sky-300">{csma.minFrameBytes.toFixed(1)} B</div>
            </div>
          </div>
        </div>
      )}

      {link.mode === 'switch' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2 text-slate-700 dark:text-slate-200 leading-relaxed">
          <div className="font-bold text-purple-800 dark:text-purple-300">冲突域 vs 广播域秒杀口诀</div>
          <div>• <strong>集线器 (Hub)</strong>：物理层，既不隔冲突域，也不隔广播域（图中右侧整体算 1 个冲突域）。</div>
          <div>• <strong>交换机 (Switch)</strong>：链路层，每个端口隔离冲突域，但不隔广播域（图中左侧 3 个冲突域）。</div>
          <div>• <strong>路由器 (Router)</strong>：网络层，每个接口同时隔离冲突域和广播域（左右分成 2 个广播域）！</div>
        </div>
      )}
    </div>
  );
};
