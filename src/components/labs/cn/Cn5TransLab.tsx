import React, { useMemo } from 'react';
import { useAppStore } from '../../../store/useAppStore';
import { simulateTcpReno } from '../../../utils/cnSim';

export const Cn5TransLab: React.FC = () => {
  const tr = useAppStore((s) => s.cnTransState);
  const update = useAppStore((s) => s.updateCnTrans);
  const toggleLoss = useAppStore((s) => s.toggleCnTcpLoss);

  const pts = useMemo(() => simulateTcpReno(tr.initSsthresh, tr.rwnd, tr.lossEvents, 16), [tr.initSsthresh, tr.rwnd, tr.lossEvents]);
  const curPt = pts[Math.min(Math.max(0, tr.activeRtt - 1), pts.length - 1)];

  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700/60">
        <button onClick={() => update({ mode: 'congestion' })} className={`py-1.5 rounded-md font-medium ${tr.mode === 'congestion' ? 'bg-white dark:bg-rose-500/20 text-rose-700 dark:text-rose-200 shadow-sm border border-slate-200 dark:border-rose-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          Reno 拥塞控制
        </button>
        <button onClick={() => update({ mode: 'handshake' })} className={`py-1.5 rounded-md font-medium ${tr.mode === 'handshake' ? 'bg-white dark:bg-blue-500/20 text-blue-700 dark:text-sky-200 shadow-sm border border-slate-200 dark:border-sky-400/40' : 'text-slate-600 dark:text-slate-400'}`}>
          三次握手 / 四次挥手
        </button>
      </div>

      {tr.mode === 'congestion' ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>初始慢开始阈值 ssthresh</span><span className="font-mono font-bold text-amber-700 dark:text-amber-300">{tr.initSsthresh} MSS</span></div>
              <input type="range" min={4} max={16} value={tr.initSsthresh} onChange={(e) => update({ initSsthresh: Number(e.target.value) })} className="w-full" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>接收窗口 rwnd</span><span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">{tr.rwnd} MSS</span></div>
              <input type="range" min={4} max={20} value={tr.rwnd} onChange={(e) => update({ rwnd: Number(e.target.value) })} className="w-full" />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-600 dark:text-slate-300"><span>查看轮次 RTT</span><span className="font-mono font-bold text-blue-700 dark:text-sky-300">RTT {tr.activeRtt}</span></div>
              <input type="range" min={1} max={16} value={tr.activeRtt} onChange={(e) => update({ activeRtt: Number(e.target.value) })} className="w-full" />
            </label>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              <button onClick={() => toggleLoss(tr.activeRtt)} className="px-2.5 py-1 rounded-md bg-rose-600 text-white font-medium">
                在 RTT {tr.activeRtt} 切换 3-ACK / RTO / 正常
              </button>
              <button onClick={() => update({ lossEvents: [] })} className="px-2 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                清空丢包
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 font-mono text-center">
            <div className="rounded-lg bg-white dark:bg-slate-900 p-2 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[9px] text-slate-500">拥塞窗口 cwnd</div>
              <div className="text-sm font-bold text-blue-700 dark:text-sky-300">{curPt.cwnd}</div>
            </div>
            <div className="rounded-lg bg-white dark:bg-slate-900 p-2 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[9px] text-slate-500">阈值 ssthresh</div>
              <div className="text-sm font-bold text-amber-700 dark:text-amber-300">{curPt.ssthresh}</div>
            </div>
            <div className="rounded-lg bg-white dark:bg-slate-900 p-2 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="text-[9px] text-slate-500">实际发送窗口</div>
              <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{curPt.effectiveWin}</div>
            </div>
          </div>

          <div className="rounded-lg bg-blue-50/80 dark:bg-slate-950/70 border border-blue-200 dark:border-slate-700 p-2.5 text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">
            <strong>RTT {curPt.rtt} ({curPt.phase})：</strong>
            {curPt.event ?? '正常收到 ACK，按当前阶段规则增长 cwnd。点击 3D 中任意一根柱子可直接注入 3-ACK 或超时 RTO！'}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/80 dark:bg-slate-900/70 p-3 space-y-2.5">
            <div className="grid grid-cols-2 gap-1.5">
              <button onClick={() => update({ handshakePhase: 'connect', handshakeStep: 0 })} className={`py-1.5 rounded-md border font-semibold ${tr.handshakePhase === 'connect' ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                三次握手建连
              </button>
              <button onClick={() => update({ handshakePhase: 'close', handshakeStep: 0 })} className={`py-1.5 rounded-md border font-semibold ${tr.handshakePhase === 'close' ? 'bg-rose-600 border-rose-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                四次挥手断连
              </button>
            </div>
            <label className="block space-y-1">
              <span className="text-slate-600 dark:text-slate-400">客户端初始序号 ISN (x)</span>
              <input type="number" value={tr.initSeq} onChange={(e) => update({ initSeq: Number(e.target.value) })} className="w-full rounded-md bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 px-2 py-1 font-mono text-blue-700 dark:text-sky-300" />
            </label>
            <div className="flex items-center gap-2">
              <button onClick={() => update({ handshakeStep: Math.max(0, tr.handshakeStep - 1) })} className="px-2.5 py-1 rounded bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700">上一步</button>
              <button onClick={() => update({ handshakeStep: (tr.handshakeStep + 1) % (tr.handshakePhase === 'connect' ? 3 : 4) })} className="flex-1 py-1 rounded bg-blue-600 text-white font-medium">下一报文</button>
            </div>
          </div>
          <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-2.5 text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
            ★ 408 序号口诀：<strong>SYN 和 FIN 各占 1 序号；纯 ACK 不占序号！</strong>建连后第一段应用数据的 seq 仍是 {tr.initSeq + 1}！
          </div>
        </div>
      )}
    </div>
  );
};
